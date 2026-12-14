# Inspiração

Duas pausas por dia (8h e 14h, horário de Brasília): um texto curto escrito pelo Claude, inspirado livremente nas ideias de autores que o Adriano acompanha, e um podcast de até 4 min 30 s gerado com a API do Gemini. Página instalável (PWA).

- Página: https://adrianobarrosc.github.io/Inspiracao/
- Atualizada pela tarefa agendada "Pausa de Inspiração" no Claude, que grava `data/hoje.json`, `data/edicoes/AAAA-MM-DD-<turno>.json`, `data/indice.json` e o áudio em `audio/AAAA-MM-DD-<turno>.mp3` (últimos 30 dias).
- O card "Inspiração" do Meu Dashboard lê `data/hoje.json` e mostra o tema novo.
- Imagens de capa (`imagens/manha.webp`, `imagens/tarde.webp`) criadas no Figma: https://www.figma.com/design/zkw9qlHf0HiocbIs8Juikl

## Formato de `data/edicoes/AAAA-MM-DD-<turno>.json`

```json
{
  "id": "AAAA-MM-DD-manha",
  "data": "AAAA-MM-DD",
  "turno": "manha | tarde",
  "data_extenso": "Segunda-feira, 14 de dezembro de 2026",
  "tema": "uma ou duas palavras",
  "titulo": "…",
  "linha_fina": "…",
  "texto": ["parágrafo", "…"],
  "destaque": "uma frase do próprio texto",
  "autores": [{ "nome": "…", "campo": "…", "ideia": "…" }],
  "pratica": ["…"],
  "pergunta": "…",
  "leituras": [{ "autor": "…", "obra": "…" }],
  "imagem": "manha | tarde",
  "audio": "audio/AAAA-MM-DD-<turno>.mp3",
  "audio_duracao": "3:29",
  "gerado_em": "AAAA-MM-DDTHH:MM:SS-03:00"
}
```

`data/indice.json`: lista de `{id, data, turno, tema, titulo, autores}`, mais recente primeiro.
