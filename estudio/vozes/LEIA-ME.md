# Vozes do canal

**A voz do canal é a voz padrão do Chatterbox Multilingual** (`motor: chatterbox`, `voz: padrao`), escolhida pelo Pedro em 10/12/2026. Ela vem dentro do modelo, então é a mesma em qualquer computador, sem arquivo nesta pasta.

Esta pasta guarda vozes extras:

- **Chatterbox com outra voz** (personagem, convidado): crie `vozes/<nome>/ref.wav` com 10–20 s de fala limpa e use `voz: <nome>` no roteiro. Só use voz de quem autorizou.
- **Qwen3-TTS** (`motor: qwen`, opcional, `requirements-qwen.txt`): cada pasta é uma voz desenhada por texto.
  - `instrucao.txt`: a descrição da voz (idade, timbre, ritmo, atitude).
  - `ref.txt`: o texto de referência.
  - `semente.txt`: número que fixa o sorteio do timbre.
  - `ref.wav`: a voz desenhada, gerada na primeira narração se não existir e depois fixa.
  - `narrador/` é o "narrador A" testado em 10/12/2026 (não escolhido; fica como alternativa).
