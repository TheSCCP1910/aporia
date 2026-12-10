#!/usr/bin/env python3
"""Cria no Voicebox o perfil de voz do canal, clonado de vozes/canal/ref.wav.

Uso (com o app Voicebox aberto, ou o servidor dele rodando na porta 17493):
    npm run voicebox-perfil                 # perfil "Doses de Saber", motor chatterbox
    npm run voicebox-perfil -- --nome "Outro" --motor qwen --pasta vozes/outra

vozes/canal/ref.wav é um trecho da narração do canal (voz padrão do Chatterbox) e
ref.txt é exatamente o que se ouve nele. Se o perfil já existe, não faz nada.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.request
import uuid
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def pedir(url: str, metodo: str = "GET", dados: bytes | None = None, tipo: str = "application/json"):
    req = urllib.request.Request(url, data=dados, method=metodo, headers={"Content-Type": tipo})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read())


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--nome", default="Doses de Saber")
    ap.add_argument("--motor", default="chatterbox", help="motor padrão do perfil no Voicebox (chatterbox, qwen, tada…)")
    ap.add_argument("--pasta", default="vozes/canal", help="pasta com ref.wav e ref.txt")
    args = ap.parse_args()

    base = os.environ.get("VOICEBOX_URL", "http://127.0.0.1:17493").rstrip("/")
    pasta = RAIZ / args.pasta
    wav, txt = pasta / "ref.wav", pasta / "ref.txt"
    if not wav.exists() or not txt.exists():
        sys.exit(f"Faltam {wav.relative_to(RAIZ)} e/ou {txt.relative_to(RAIZ)}.")
    try:
        perfis = pedir(f"{base}/profiles")
    except OSError as e:
        sys.exit(f"Não achei o Voicebox em {base} ({e}). Abra o app Voicebox e rode de novo.")
    if any(p["name"].lower() == args.nome.lower() for p in perfis):
        print(f"O perfil '{args.nome}' já existe no Voicebox.")
        return

    corpo = {
        "name": args.nome,
        "description": "Voz do canal, clonada da narração (estúdio Doses de Saber)",
        "language": "pt",
        "voice_type": "cloned",
        "default_engine": args.motor,
    }
    perfil = pedir(f"{base}/profiles", "POST", json.dumps(corpo).encode())

    limite = uuid.uuid4().hex
    partes = [
        f"--{limite}\r\nContent-Disposition: form-data; name=\"reference_text\"\r\n\r\n".encode()
        + txt.read_text(encoding="utf-8").strip().encode()
        + b"\r\n",
        f"--{limite}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"ref.wav\"\r\n"
        "Content-Type: audio/wav\r\n\r\n".encode()
        + wav.read_bytes()
        + b"\r\n",
        f"--{limite}--\r\n".encode(),
    ]
    pedir(f"{base}/profiles/{perfil['id']}/samples", "POST", b"".join(partes), f"multipart/form-data; boundary={limite}")
    print(f"Perfil '{args.nome}' criado no Voicebox (motor {args.motor}). No roteiro: motor: voicebox, voz: {args.nome}")


if __name__ == "__main__":
    main()
