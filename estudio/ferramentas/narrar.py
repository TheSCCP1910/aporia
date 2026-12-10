#!/usr/bin/env python3
"""Gera a narração de um roteiro (Chatterbox, Voicebox, Qwen3-TTS, Kokoro ou ElevenLabs) e a linha do tempo das cenas.

Uso:
    python ferramentas/narrar.py roteiros/<slug>.md [--motor chatterbox|voicebox|qwen|kokoro|elevenlabs] [--voz padrao] [--velocidade 1.0]
    python ferramentas/narrar.py roteiros/<slug>.md --sem-voz   # só apartes/notas/fontes, sem refazer a voz
    python ferramentas/narrar.py roteiros/<slug>.md --refazer "O prêmio"   # regrava só essa frase

Pronúncia guiada: {Cleantes|Cleântes} no texto (ou "pronuncia:" no cabeçalho) faz a voz ler
a segunda forma e a legenda mostrar a primeira.

Cada frase gerada fica em cache/voz/: rodar de novo só grava as frases que mudaram.

Lê o roteiro (formato descrito em roteiros/MODELO.md) e escreve:
    public/videos/<slug>/narracao.wav   áudio completo, 24 kHz mono
    public/videos/<slug>/cenas.json     início, duração e frases de cada cena

O Remotion lê o cenas.json para saber quanto dura cada cena e quando
mostrar cada legenda. Nada de tempo é digitado à mão.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import yaml
from num2words import num2words

sys.path.insert(0, str(Path(__file__).resolve().parent))
from motores_voz import TAXA  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent


def ler_roteiro(caminho: Path) -> dict:
    texto = caminho.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", texto, re.S)
    if not m:
        sys.exit(f"{caminho}: falta o cabeçalho YAML entre linhas '---'.")
    meta = yaml.safe_load(m.group(1)) or {}
    corpo = m.group(2)

    cenas = []
    # Cada cena começa com "## id | Componente" (o componente é opcional).
    blocos = re.split(r"^## +", corpo, flags=re.M)[1:]
    for bloco in blocos:
        cabecalho, _, resto = bloco.partition("\n")
        partes = [p.strip() for p in cabecalho.split("|")]
        cena_id = partes[0]
        componente = partes[1] if len(partes) > 1 and partes[1] else "Cartela"
        if not re.fullmatch(r"[a-z0-9-]+", cena_id):
            sys.exit(f"id de cena inválido: '{cena_id}' (use minúsculas, números e hífen)")
        notas, narracao, apartes = [], [], []
        for linha in resto.splitlines():
            s = linha.strip()
            if not s or s.startswith("<!--"):
                continue
            if s.startswith("!"):
                # Aparte: piada ou nota na tela, não narrada. "! [2] texto" = entra na 2ª frase.
                m = re.match(r"!\s*(?:\[(\d+)\])?\s*(.+)", s)
                apartes.append({"frase": int(m.group(1)) if m.group(1) else None, "texto": m.group(2).strip()})
            elif s.startswith(">"):
                notas.append(s.lstrip("> ").strip())
            else:
                narracao.append(s)
        cenas.append(
            {
                "id": cena_id,
                "componente": componente,
                "texto": " ".join(narracao),
                "notas": notas,
                "apartes": apartes,
            }
        )
    if not cenas:
        sys.exit("O roteiro não tem cenas (## id | Componente).")
    return {"meta": meta, "cenas": cenas}


def frases_de(texto: str) -> list[str]:
    # Corta em fim de frase sem quebrar abreviações comuns e números decimais.
    texto = re.sub(r"\s+", " ", texto).strip()
    if not texto:
        return []
    partes = re.split(r"(?<=[.!?…])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9\"“({])", texto)
    return [p.strip() for p in partes if p.strip()]


# Pronúncia guiada: {escrito|falado}. A legenda mostra "escrito"; a voz lê "falado".
GUIA = re.compile(r"\{([^{}|]+)\|([^{}]+)\}")


def legenda_de(texto: str) -> str:
    return GUIA.sub(r"\1", texto)


def guiar_pronuncia(frase: str, pronuncia: dict | None) -> str:
    """Troca as grafias de leitura: as do texto ({a|b}) e as do cabeçalho (pronuncia: {a: b}).
    Ex.: nobre -> nóbri, para a voz não dizer "nobe"; a legenda continua "nobre"."""
    f = GUIA.sub(r"\2", frase)
    for escrito, falado in (pronuncia or {}).items():
        escrito, falado = str(escrito), str(falado)
        f = re.sub(rf"(?<!\w){re.escape(escrito)}(?!\w)", falado, f)
        if escrito[:1].islower():  # começo de frase: "Spoiler" também vira "Spóiler"
            f = re.sub(rf"(?<!\w){re.escape(escrito[:1].upper() + escrito[1:])}(?!\w)", falado[:1].upper() + falado[1:], f)
    return f


def para_fala(frase: str) -> str:
    """Ajusta o que o TTS lê, sem mudar a legenda."""
    f = frase
    f = re.sub(r"\ba\.C\.", "antes de Cristo", f)
    f = re.sub(r"\bd\.C\.", "depois de Cristo", f)
    f = re.sub(r"\bséc\.", "século", f)
    f = re.sub(r"\bc\. ", "cerca de ", f)
    f = re.sub(r"(\d+)/(\d+)", r"\1 sobre \2", f)
    f = f.replace("≈", "aproximadamente ")
    f = f.replace("%", " por cento")
    # Números por extenso: o fonemizador lê "3,7" como "três, sete".
    f = re.sub(r"(?<=\d)\.(?=\d{3}\b)", "", f)  # 12.742 -> 12742
    f = re.sub(
        r"\d+(?:,\d+)?",
        lambda m: num2words(float(m.group().replace(",", ".")) if "," in m.group() else int(m.group()), lang="pt_BR"),
        f,
    )
    return f


def no_ambiente_do_chatterbox(modulo: str = "chatterbox") -> None:
    """O Chatterbox fixa versões de torch/numpy que brigam com o Kokoro e o Qwen,
    então mora em .venv-chatterbox (junto com o conferente Whisper). Se este Python não tem
    o módulo pedido, roda de novo lá."""
    if importlib.util.find_spec(modulo) is not None:
        return
    for py in (RAIZ / ".venv-chatterbox" / "bin" / "python", RAIZ / ".venv-chatterbox" / "Scripts" / "python.exe"):
        if py.exists():
            sys.exit(subprocess.run([str(py), *sys.argv]).returncode)
    sys.exit("O Chatterbox não está instalado. Rode o instalador de novo (ele cria o .venv-chatterbox).")


def corrigir_espeak_caminho_com_acento() -> None:
    """O espeak-ng (DLL) não abre pastas com acento (ex.: C:\\Users\\Fulano de Bênças).
    Nesse caso copia os dados dele para uma pasta só com ASCII e aponta para lá."""
    import shutil

    try:
        import espeakng_loader
    except ImportError:  # ambiente sem Kokoro (ex.: .venv-chatterbox)
        return

    origem = espeakng_loader.get_data_path()
    if origem.isascii():
        return
    destino = os.environ.get("ESPEAK_DATA_ASCII") or (
        os.path.join(os.environ.get("SystemDrive", "C:") + "\\", "uv", "espeak-ng-data")
        if os.name == "nt"
        else "/tmp/espeak-ng-data"
    )
    if not os.path.exists(os.path.join(destino, "phontab")):
        shutil.copytree(origem, destino, dirs_exist_ok=True)
    espeakng_loader.get_data_path = lambda: destino


def tempos_dos_apartes(apartes: list[dict], frases: list[dict], inicio: float, fim: float) -> list[dict]:
    """Início de cada aparte: o da frase indicada ([n], contando de 1) ou 45% da cena."""
    saida = []
    for a in apartes:
        if a["frase"] and 1 <= a["frase"] <= len(frases):
            t = frases[a["frase"] - 1]["inicio"]
        else:
            if a["frase"]:
                print(f"  aviso: aparte '{a['texto'][:30]}' aponta para a frase {a['frase']}, mas a cena tem {len(frases)}.")
            t = inicio + (fim - inicio) * 0.45
        saida.append({"texto": a["texto"], "inicio": round(t, 3)})
    return saida


def atualizar_sem_voz(roteiro: dict, slug: str) -> None:
    """Atualiza apartes, notas, título e fontes no cenas.json sem gerar a voz de novo."""
    meta = roteiro["meta"]
    arq = RAIZ / "public" / "videos" / slug / "cenas.json"
    if not arq.exists():
        sys.exit("Ainda não há narração deste vídeo: rode sem --sem-voz primeiro.")
    dados = json.loads(arq.read_text(encoding="utf-8"))
    if [c["id"] for c in roteiro["cenas"]] != [c["id"] for c in dados["cenas"]]:
        sys.exit("As cenas mudaram (ids ou ordem): narre de novo, sem --sem-voz.")
    for nova, velha in zip(roteiro["cenas"], dados["cenas"]):
        if [f["texto"] for f in velha["frases"]] != [legenda_de(f) for f in frases_de(nova["texto"])]:
            sys.exit(f"A fala da cena '{nova['id']}' mudou: narre de novo, sem --sem-voz.")
        velha["notas"] = nova["notas"]
        velha["apartes"] = tempos_dos_apartes(nova["apartes"], velha["frases"], velha["inicio"], velha["inicio"] + velha["duracao"])
    dados["titulo"] = meta.get("titulo", slug)
    dados["subtitulo"] = meta.get("subtitulo", "")
    dados["fontes"] = meta.get("fontes", []) or []
    dados["volume_musica"] = float(meta.get("volume_musica", dados.get("volume_musica", 0.12)))
    arq.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK: apartes, notas e fontes atualizados em {arq.relative_to(RAIZ)} (voz mantida).")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roteiro", type=Path)
    ap.add_argument("--motor", choices=["chatterbox", "voicebox", "qwen", "kokoro", "elevenlabs"], help="motor de voz (padrão: o do roteiro, ou chatterbox)")
    ap.add_argument("--voz", help="chatterbox: padrao ou pasta em vozes/; voicebox: perfil ou perfil@motor; qwen: pasta em vozes/; kokoro: pm_alex, pf_dora; elevenlabs: voice_id")
    ap.add_argument("--velocidade", type=float)
    ap.add_argument("--pausa", type=float, help="silêncio entre cenas, em segundos")
    ap.add_argument("--rapido", action="store_true", help="qwen: modelo menor (0.6B), mais rápido e um pouco pior")
    ap.add_argument("--sem-voz", action="store_true", help="só atualiza apartes, notas e fontes (a fala precisa ser a mesma)")
    ap.add_argument("--refazer", action="append", default=[], metavar="TRECHO",
                    help="grava de novo as frases que contêm este trecho (as outras vêm do cache)")
    args = ap.parse_args()

    roteiro = ler_roteiro(args.roteiro)
    meta = roteiro["meta"]
    slug = meta.get("slug") or args.roteiro.stem
    if args.sem_voz:
        atualizar_sem_voz(roteiro, slug)
        return
    motor_nome = args.motor or meta.get("motor", "chatterbox")
    voz = args.voz or meta.get("voz") or {"chatterbox": "padrao", "voicebox": "Doses de Saber", "qwen": "narrador", "kokoro": "pm_alex"}.get(motor_nome, "")
    if motor_nome == "voicebox" and (voz in ("", "padrao") or voz.startswith(("pm_", "pf_"))):
        voz = "Doses de Saber"
    if motor_nome == "qwen" and voz.startswith(("pm_", "pf_")):
        voz = "narrador"
    if motor_nome == "chatterbox":
        if voz.startswith(("pm_", "pf_")):
            voz = "padrao"
        no_ambiente_do_chatterbox()
    if motor_nome == "voicebox":
        no_ambiente_do_chatterbox("faster_whisper")  # o conferente Whisper mora lá
    velocidade = args.velocidade or float(meta.get("velocidade", 1.0))
    pausa = args.pausa if args.pausa is not None else float(meta.get("pausa", 0.6))
    pausa_frase = float(meta.get("pausa_frase", 0.25))

    corrigir_espeak_caminho_com_acento()
    from motores_voz import criar_motor  # import tardio: o --help funciona sem os modelos

    motor = criar_motor(motor_nome, voz, velocidade, rapido=args.rapido)
    print(f"Motor: {motor_nome} · voz: {voz} · velocidade {velocidade}")

    # Cache por frase: rodar de novo só gera as frases que mudaram (ou as pedidas em --refazer).
    import hashlib

    cache = RAIZ / "cache" / "voz"
    cache.mkdir(parents=True, exist_ok=True)
    ajuste = getattr(motor, "ASSINATURA", "")

    pronuncia = meta.get("pronuncia") or {}
    confere = hasattr(motor, "ouvinte")

    def sintetizar(frase: str) -> np.ndarray:
        falado = para_fala(guiar_pronuncia(frase, pronuncia))
        referencia = para_fala(legenda_de(frase))
        chave = hashlib.sha1(f"{motor_nome}|{voz}|{velocidade}|{ajuste}|{falado}".encode()).hexdigest()[:16]
        arq = cache / f"{chave}.wav"
        refazer = any(r.lower() in legenda_de(frase).lower() for r in args.refazer)
        if arq.exists() and not refazer:
            audio, _ = sf.read(arq, dtype="float32")
            return audio
        semente_antes = getattr(motor, "semente", None)
        if refazer and semente_antes is not None:
            motor.semente = semente_antes + 100  # outras sementes: refazer não pode dar o mesmo áudio
        audio = motor.sintetizar(falado, referencia) if confere else motor.sintetizar(falado)
        if semente_antes is not None:
            motor.semente = semente_antes
        # apara silêncio nas pontas: o ritmo fica por conta das pausas do roteiro
        nivel = np.abs(audio)
        ativo = np.where(nivel > 0.01)[0]
        if len(ativo):
            audio = audio[max(0, ativo[0] - int(0.03 * TAXA)) : ativo[-1] + int(0.08 * TAXA)]
        sf.write(arq, audio, TAXA, subtype="FLOAT")
        return audio

    faixa: list[np.ndarray] = []
    t = 0.0
    cenas_saida = []
    for i, cena in enumerate(roteiro["cenas"]):
        inicio = t
        frases_saida = []
        for frase in frases_de(cena["texto"]):
            audio = sintetizar(frase)
            dur = len(audio) / TAXA
            frases_saida.append({"texto": legenda_de(frase), "inicio": round(t, 3), "fim": round(t + dur, 3)})
            faixa.append(audio)
            faixa.append(np.zeros(int(pausa_frase * TAXA), dtype=np.float32))
            t += dur + pausa_frase
            print(f"  [{cena['id']}] {dur:5.2f}s  {legenda_de(frase)[:70]}")
        # Cena sem narração (ex.: cartela de fontes) dura o que o roteiro pedir: o mínimo geral
        # (duracao_minima_cena) ou o da própria cena (duracao_cena: {fontes: 9}).
        minimo = float((meta.get("duracao_cena") or {}).get(cena["id"], meta.get("duracao_minima_cena", 2.5)))
        if t - inicio < minimo:
            extra = minimo - (t - inicio)
            faixa.append(np.zeros(int(extra * TAXA), dtype=np.float32))
            t += extra
        if i < len(roteiro["cenas"]) - 1:
            faixa.append(np.zeros(int(pausa * TAXA), dtype=np.float32))
            t += pausa
        apartes_saida = tempos_dos_apartes(cena["apartes"], frases_saida, inicio, t)
        cenas_saida.append(
            {
                "id": cena["id"],
                "componente": cena["componente"],
                "inicio": round(inicio, 3),
                "duracao": round(t - inicio, 3),
                "texto": legenda_de(cena["texto"]),
                "notas": cena["notas"],
                "frases": frases_saida,
                "apartes": apartes_saida,
            }
        )

    final = float(meta.get("respiro_final", 1.0))
    faixa.append(np.zeros(int(final * TAXA), dtype=np.float32))
    t += final

    destino = RAIZ / "public" / "videos" / slug
    destino.mkdir(parents=True, exist_ok=True)
    sf.write(destino / "narracao.wav", np.concatenate(faixa), TAXA, subtype="PCM_16")

    anterior = destino / "cenas.json"
    trilha = json.loads(anterior.read_text(encoding="utf-8")).get("trilha") if anterior.exists() else None
    musica = next((f"videos/{slug}/{p.name}" for p in sorted(destino.glob("musica.*"))), None)
    dados = {
        "slug": slug,
        "titulo": meta.get("titulo", slug),
        "subtitulo": meta.get("subtitulo", ""),
        "motor": motor_nome,
        "voz": voz,
        "velocidade": velocidade,
        "duracao": round(t, 3),
        "audio": f"videos/{slug}/narracao.wav",
        "musica": musica,
        "volume_musica": float(meta.get("volume_musica", 0.12)),
        "fontes": meta.get("fontes", []) or [],
        "cenas": cenas_saida,
    }
    if trilha:
        dados["trilha"] = trilha
    (destino / "cenas.json").write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    if trilha:  # a duração mudou: recompõe a trilha com os mesmos parâmetros
        subprocess.run([sys.executable, str(RAIZ / "ferramentas" / "trilha.py"), slug], check=False)
    print(f"\nOK: {t:.1f}s de vídeo → {destino.relative_to(RAIZ)}/narracao.wav + cenas.json")
    if not musica:
        print(f"(sem trilha: rode  npm run trilha -- {slug}  ou coloque public/videos/{slug}/musica.mp3)")


if __name__ == "__main__":
    main()
