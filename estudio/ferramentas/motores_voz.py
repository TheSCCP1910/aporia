"""Motores de voz do estúdio. Todos devolvem áudio mono float32 numa taxa fixa (TAXA).

- chatterbox  Chatterbox Multilingual (Resemble AI, licença MIT), local. Voz do canal
              (escolha do Pedro, 10/12/2026). Roda num ambiente Python próprio
              (.venv-chatterbox), porque fixa versões de torch e numpy diferentes.
              Cada áudio leva a marca d'água inaudível Perth da Resemble.
- qwen        Qwen3-TTS (Apache 2.0), local. A voz é "desenhada" uma vez a partir de
              uma descrição em texto e depois clonada em todas as frases.
- kokoro      Kokoro-82M (Apache 2.0), local e rápido. Bom para rascunho.
- voicebox    Voicebox (github.com/jamiepine/voicebox, código MIT), estúdio local que roda
              vários motores (Chatterbox, Qwen3-TTS, TADA, Kokoro…). O narrar.py fala com
              o servidor dele pela API REST (o app aberto no PC, porta 17493). voz = nome do
              perfil no Voicebox, ou "perfil@motor" (ex.: "Doses de Saber@chatterbox").
- elevenlabs  ElevenLabs (pago, a melhor voz pronta). Precisa de ELEVENLABS_API_KEY.
              Para monetizar, o plano gratuito não serve: o Starter já dá direito comercial.
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
TAXA = 24_000


def _reamostrar(audio: np.ndarray, de: int) -> np.ndarray:
    if de == TAXA:
        return audio.astype(np.float32)
    from scipy.signal import resample_poly

    return resample_poly(audio, TAXA, de).astype(np.float32)


class Kokoro:
    nome = "kokoro"

    def __init__(self, voz: str, velocidade: float):
        from kokoro import KPipeline

        self.voz = voz if voz.startswith(("pm_", "pf_")) else "pm_alex"
        self.velocidade = velocidade
        self.pipeline = KPipeline(lang_code="p", repo_id="hexgrad/Kokoro-82M")

    def sintetizar(self, texto: str) -> np.ndarray:
        pedacos = [
            np.asarray(a, dtype=np.float32)
            for _, _, a in self.pipeline(texto, voice=self.voz, speed=self.velocidade, split_pattern=None)
            if a is not None
        ]
        return np.concatenate(pedacos) if pedacos else np.zeros(0, dtype=np.float32)


class Qwen:
    """Voz desenhada + clonada. A pasta vozes/<voz>/ guarda:
    instrucao.txt (descrição da voz), ref.txt (texto de referência) e ref.wav (gerado uma vez)."""

    nome = "qwen"

    def __init__(self, voz: str, velocidade: float, rapido: bool = False):
        import torch
        from qwen_tts import Qwen3TTSModel

        self.torch = torch
        self.pasta = RAIZ / "vozes" / voz
        if not (self.pasta / "instrucao.txt").exists():
            raise SystemExit(f"Voz '{voz}' não existe: crie vozes/{voz}/instrucao.txt e ref.txt (veja vozes/narrador/).")
        gpu = torch.cuda.is_available()
        self.kw = {"device_map": "cuda:0" if gpu else "cpu", "dtype": torch.bfloat16 if gpu else torch.float32}
        self.velocidade = velocidade
        ref_wav = self.pasta / "ref.wav"
        ref_txt = (self.pasta / "ref.txt").read_text(encoding="utf-8").strip()
        if not ref_wav.exists():
            self._desenhar(ref_txt, ref_wav)
        base = "Qwen/Qwen3-TTS-12Hz-0.6B-Base" if rapido else "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
        print(f"Carregando {base} ({'GPU' if gpu else 'CPU'})…")
        self.modelo = Qwen3TTSModel.from_pretrained(base, **self.kw)
        self.prompt = self.modelo.create_voice_clone_prompt(ref_audio=str(ref_wav), ref_text=ref_txt)

    def _desenhar(self, ref_txt: str, destino: Path) -> None:
        import soundfile as sf
        from qwen_tts import Qwen3TTSModel

        instrucao = (self.pasta / "instrucao.txt").read_text(encoding="utf-8").strip()
        semente = int((self.pasta / "semente.txt").read_text().strip()) if (self.pasta / "semente.txt").exists() else 11
        print("Desenhando a voz do narrador (só na primeira vez)…")
        self.torch.manual_seed(semente)
        m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", **self.kw)
        w, sr = m.generate_voice_design(text=ref_txt, language="Portuguese", instruct=instrucao)
        sf.write(destino, w[0], sr)
        del m

    def sintetizar(self, texto: str) -> np.ndarray:
        w, sr = self.modelo.generate_voice_clone(text=texto, language="Portuguese", voice_clone_prompt=self.prompt)
        audio = _reamostrar(np.asarray(w[0], dtype=np.float32), sr)
        if abs(self.velocidade - 1.0) > 0.01:
            # muda o andamento sem mudar o tom (phase vocoder do librosa)
            import librosa

            audio = librosa.effects.time_stretch(audio, rate=self.velocidade).astype(np.float32)
        return audio


class Ouvinte:
    """Confere cada frase gerada com o Whisper (faster-whisper, local): o Chatterbox às vezes
    corta o fim da frase ou inventa um pedaço. Se faltar palavra, gera de novo com outra semente."""

    def __init__(self):
        try:
            from faster_whisper import WhisperModel
        except ImportError:
            print("Aviso: faster-whisper não instalado; a narração não será conferida.")
            self.modelo = None
            return
        print("Carregando o conferente (Whisper small)…")
        self.modelo = WhisperModel("small", device="cpu", compute_type="int8")

    @staticmethod
    def _palavras(texto: str) -> list[str]:
        """Palavras em forma "fonética" simples do pt-BR, para o conferente não acusar
        grafia diferente do mesmo som (céu/seu, Samos/Samus, pro/para o)."""
        import re
        import unicodedata

        t = unicodedata.normalize("NFKD", texto.lower())
        t = "".join(c for c in t if not unicodedata.combining(c))
        t = re.sub(r"\bpara o\b", "pro", t)
        t = re.sub(r"\bpara a\b", "pra", t)
        t = re.sub(r"\bpara\b", "pra", t)
        saida = []
        for w in re.findall(r"[a-z0-9]+", t):
            w = re.sub(r"c(?=[ei])", "s", w)
            w = w.replace("ss", "s").replace("ç", "s")
            w = re.sub(r"(?<=[aeiou])z(?=[aeiou])", "s", w)
            w = re.sub(r"h(?![a-z]*$)", "", w) if not re.search(r"[lnc]h", w) else w
            w = re.sub(r"os$", "us", w)
            w = re.sub(r"o$", "u", w)
            w = re.sub(r"es$", "is", w)
            w = re.sub(r"(?<=.)e$", "i", w)
            saida.append(w)
        return saida

    def erros(self, audio: np.ndarray, esperado: str) -> tuple[int, str, np.ndarray]:
        """Compara o que o Whisper ouviu com o texto. Devolve (erros, transcrição, áudio).
        Erro = palavra faltando, trocada ou sobrando. Se a frase saiu certa e depois o modelo
        "inventou" um pedaço, o áudio volta aparado no fim da última palavra certa."""
        if self.modelo is None:
            return 0, "", audio
        from difflib import SequenceMatcher

        som = _reamostrar_para(audio, TAXA, 16_000)
        partes, _ = self.modelo.transcribe(som, language="pt", beam_size=5, vad_filter=False, word_timestamps=True)
        import re

        brutas: list[list] = []  # [texto, fim]; o Whisper parte "3,7" em "3" + ",7": junta de volta
        for p in partes:
            for w in p.words or []:
                t = w.word.strip()
                if brutas and re.match(r"^[.,]\d", t) and re.search(r"\d$", brutas[-1][0]):
                    brutas[-1] = [brutas[-1][0] + t, w.end]
                else:
                    brutas.append([t, w.end])
        ouvidas = []  # (palavra normalizada, fim em segundos)
        for t, fim in brutas:
            for n in self._palavras(_numeros_por_extenso(t)):
                if len(n) > 1:  # "a", "e", "o" somem na fala corrida; não contam
                    ouvidas.append((n, fim))
        ouvido = " ".join(n for n, _ in ouvidas)
        alvo = [w for w in self._palavras(esperado) if len(w) > 1]

        def igual(x: str, y: str) -> bool:
            return x == y or SequenceMatcher(None, x, y).ratio() >= 0.9

        # alinha em ordem: cada palavra esperada procura a próxima ouvida parecida (janela curta)
        pos, faltando, fim_ultima, ultimo_idx = 0, 0, None, -1
        for w in alvo:
            achou = next((k for k in range(pos, min(pos + 3, len(ouvidas))) if igual(w, ouvidas[k][0])), None)
            if achou is None:
                faltando += 1
                continue
            pos = achou + 1
            fim_ultima, ultimo_idx = ouvidas[achou][1], achou
        trocadas = max(0, (ultimo_idx + 1) - (len(alvo) - faltando))  # palavras estranhas no meio
        sobra_fim = len(ouvidas) - (ultimo_idx + 1)
        if sobra_fim and fim_ultima is not None and faltando == 0 and trocadas == 0:
            corte = min(len(audio), int((fim_ultima + 0.12) * TAXA))
            audio = audio[:corte]  # apara a "invenção" depois da última palavra certa
            sobra_fim = 0
        elif fim_ultima is not None and faltando == 0 and len(audio) / TAXA > fim_ultima + 0.7:
            audio = audio[: int((fim_ultima + 0.3) * TAXA)]  # ruído ou silêncio longo depois da fala
        return faltando + trocadas + sobra_fim, ouvido, audio


def _numeros_por_extenso(texto: str) -> str:
    import re

    from num2words import num2words

    def troca(m):
        n = m.group(0).replace(".", "").replace(",", ".")
        try:
            return num2words(float(n) if "." in n else int(n), lang="pt_BR")
        except (ValueError, NotImplementedError):
            return m.group(0)

    return re.sub(r"\d[\d.]*(?:,\d+)?", troca, texto)


def _reamostrar_para(audio: np.ndarray, de: int, para: int) -> np.ndarray:
    from scipy.signal import resample_poly

    return resample_poly(audio, para, de).astype(np.float32)


def _conferido(motor, texto: str, referencia: str | None) -> np.ndarray:
    """Gera a frase e confere com o Whisper; se faltar ou sobrar palavra, tenta outra semente.
    `texto` é o que o motor lê (pode ter pronúncia guiada, ex.: "nóbri"); `referencia` é a
    frase com a grafia normal, que é o que o Whisper escreve quando a pronúncia está certa."""
    alvo = referencia or texto
    melhor = None
    for n in range(motor.TENTATIVAS):
        bruto = motor._gerar(texto, motor.semente + n)
        erros, ouvido, audio = motor.ouvinte.erros(bruto, alvo)
        if melhor is None or (erros, len(audio)) < (melhor[0], len(melhor[1])):
            melhor = (erros, audio, ouvido)
        if erros == 0:
            break
        print(f"    refazendo ({erros} erro(s)); ouvi: {ouvido}")
    erros, audio, ouvido = melhor
    if erros:
        print(f"    ATENÇÃO: ficou com {erros} erro(s) depois de {motor.TENTATIVAS} tentativas. Ouça esta frase.")
    return audio


class Chatterbox:
    """Voz "padrao" = a voz embutida do modelo (a do canal). Outra voz = vozes/<voz>/ref.wav (clonagem)."""

    nome = "chatterbox"
    # Ajuste aprovado na amostra: mais expressivo que o padrão (0.5) e um pouco mais solto no ritmo.
    EXPRESSAO = 0.6
    CFG = 0.4

    def __init__(self, voz: str, velocidade: float):
        import torch

        try:  # a marca d'água precisa do pkg_resources (setuptools < 81); sem ela, segue sem marca
            import perth

            if perth.PerthImplicitWatermarker is None:
                print("Aviso: marca d'água Perth indisponível (instale setuptools<81 no .venv-chatterbox).")
                perth.PerthImplicitWatermarker = perth.DummyWatermarker
        except ImportError:
            pass
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS

        self.torch = torch
        dispositivo = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Carregando Chatterbox Multilingual ({dispositivo.upper()})…")
        self.modelo = ChatterboxMultilingualTTS.from_pretrained(device=dispositivo)
        self.velocidade = velocidade
        if abs(velocidade - 1.0) > 0.01:
            print("Aviso: mudar a velocidade do Chatterbox estica o áudio e deixa a voz metálica e menos clara."
                  " Prefira velocidade 1.0 e pausas mais curtas no roteiro.")
        ref = RAIZ / "vozes" / voz / "ref.wav"
        self.ref = str(ref) if voz not in ("", "padrao") and ref.exists() else None
        if voz not in ("", "padrao") and not self.ref:
            print(f"Aviso: vozes/{voz}/ref.wav não existe; usando a voz padrão do Chatterbox.")
        self.semente = 7
        self.ouvinte = Ouvinte()

    TENTATIVAS = 4
    ASSINATURA = f"cb-e{EXPRESSAO}-c{CFG}-v2"  # muda o cache se o ajuste da voz mudar

    def _gerar(self, texto: str, semente: int) -> np.ndarray:
        self.torch.manual_seed(semente)  # mesma frase → mesmo áudio (refazer uma frase não muda as outras)
        kw = {"language_id": "pt", "exaggeration": self.EXPRESSAO, "cfg_weight": self.CFG}
        if self.ref:
            kw["audio_prompt_path"] = self.ref
        w = self.modelo.generate(texto, **kw)
        return _reamostrar(w.squeeze(0).cpu().numpy().astype(np.float32), self.modelo.sr)

    def sintetizar(self, texto: str, referencia: str | None = None) -> np.ndarray:
        audio = _conferido(self, texto, referencia)
        if abs(self.velocidade - 1.0) > 0.01:
            import librosa

            audio = librosa.effects.time_stretch(audio, rate=self.velocidade).astype(np.float32)
        return audio


class Voicebox:
    """Narra pelo Voicebox (app ou servidor local). Cada frase vai para POST /generate/stream
    e volta como WAV; o Whisper confere e, se precisar, pede de novo com outra semente."""

    nome = "voicebox"
    TENTATIVAS = 4

    def __init__(self, voz: str, velocidade: float):
        self.url = os.environ.get("VOICEBOX_URL", "http://127.0.0.1:17493").rstrip("/")
        perfil, _, motor = (voz or "Doses de Saber").partition("@")
        self.motor = motor.strip() or None
        try:
            perfis = self._pedir("GET", "/profiles")
        except OSError as e:
            raise SystemExit(
                f"Não achei o Voicebox em {self.url} ({e}). Abra o app Voicebox (ou o servidor) e rode de novo."
            ) from None
        alvo = perfil.strip().lower()
        achado = next((p for p in perfis if p["id"] == perfil.strip() or p["name"].lower() == alvo), None)
        if not achado:
            nomes = ", ".join(p["name"] for p in perfis) or "nenhum"
            raise SystemExit(
                f"O Voicebox não tem o perfil '{perfil}'. Perfis: {nomes}. "
                "Crie com: npm run voicebox-perfil (clona a voz do canal de vozes/canal/)."
            )
        self.perfil = achado["id"]
        self.motor = self.motor or achado.get("default_engine") or "chatterbox"
        self.ASSINATURA = f"vb-{self.perfil[:8]}-{self.motor}"
        if abs(velocidade - 1.0) > 0.01:
            print("Aviso: o Voicebox não muda a velocidade; o ritmo vem das pausas do roteiro.")
        print(f"Voicebox em {self.url} · perfil {achado['name']} · motor {self.motor}")
        self.semente = 7
        self.ouvinte = Ouvinte()

    def _pedir(self, metodo: str, caminho: str, corpo: dict | None = None, tempo: int = 30):
        req = urllib.request.Request(
            self.url + caminho,
            data=json.dumps(corpo).encode() if corpo is not None else None,
            headers={"Content-Type": "application/json", "X-Voicebox-Client-Id": "estudio-doses-de-saber"},
            method=metodo,
        )
        with urllib.request.urlopen(req, timeout=tempo) as r:
            dados = r.read()
        return dados if caminho.startswith("/generate") else json.loads(dados)

    def _gerar(self, texto: str, semente: int) -> np.ndarray:
        import io

        import soundfile as sf

        corpo = {"profile_id": self.perfil, "text": texto, "language": "pt", "engine": self.motor, "seed": semente}
        try:
            dados = self._pedir("POST", "/generate/stream", corpo, tempo=900)
        except urllib.error.HTTPError as e:
            raise SystemExit(f"O Voicebox recusou a frase: {e.code} {e.read().decode(errors='replace')[:300]}") from None
        audio, taxa = sf.read(io.BytesIO(dados), dtype="float32")
        if audio.ndim > 1:
            audio = audio.mean(axis=1)
        return _reamostrar(audio, taxa)

    def sintetizar(self, texto: str, referencia: str | None = None) -> np.ndarray:
        return _conferido(self, texto, referencia)


class ElevenLabs:
    nome = "elevenlabs"

    def __init__(self, voz: str, velocidade: float):
        self.chave = os.environ.get("ELEVENLABS_API_KEY")
        if not self.chave:
            raise SystemExit("Defina ELEVENLABS_API_KEY (Configurações > API Keys no site da ElevenLabs).")
        self.voz = voz  # voice_id da biblioteca da ElevenLabs
        self.velocidade = velocidade
        self.modelo = os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2")
        self.anterior = ""

    def sintetizar(self, texto: str) -> np.ndarray:
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{self.voz}?output_format=pcm_24000"
        corpo = {
            "text": texto,
            "model_id": self.modelo,
            "language_code": "pt",
            "previous_text": self.anterior[-500:],  # mantém a entonação contínua entre frases
            "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "speed": self.velocidade},
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(corpo).encode(),
            headers={"xi-api-key": self.chave, "Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=120) as r:
            pcm = np.frombuffer(r.read(), dtype=np.int16)
        self.anterior += " " + texto
        return (pcm.astype(np.float32) / 32768.0)


def criar_motor(nome: str, voz: str, velocidade: float, rapido: bool = False):
    if nome == "chatterbox":
        return Chatterbox(voz, velocidade)
    if nome == "kokoro":
        return Kokoro(voz, velocidade)
    if nome == "qwen":
        return Qwen(voz, velocidade, rapido)
    if nome == "elevenlabs":
        return ElevenLabs(voz, velocidade)
    if nome == "voicebox":
        return Voicebox(voz, velocidade)
    raise SystemExit(f"Motor de voz desconhecido: {nome} (use chatterbox, voicebox, qwen, kokoro ou elevenlabs)")
