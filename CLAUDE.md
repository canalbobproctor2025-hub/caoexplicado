# Cão Explicado — tudo sobre cachorros

Página no Instagram com 5 Reels por dia, feitos 100% pelo Claude Code em estilo Remotion
(animados, cores vivas e chamativas). Plano completo: `PROXIMOS_PASSOS.md`.

## Postagem na nuvem (skill /instagram-nuvem)
- Robô: `scripts/postar_ig.py` · Agendamento: `scripts/relogio.py` + `.github/workflows/relogio.yml`
  (08:00, 11:30, 14:00, 18:00, 21:00 de Brasília, na hora exata). Repositório **público** (minutos grátis):
  nada secreto pode ser commitado. `postar.yml` é só disparo manual.
- Fila: `postagem/fila/<lote>/NN-nome.mp4` + `.txt` (legenda) + `.png` (capa 1080x1920, opcional).
- `.env` (nunca publicar nem mostrar): `FB_APP_ID`, `FB_APP_SECRET`, `IG_TOKEN`.

### Status (12/12/2026)
- Instagram: **@caoexplicado**
- [x] Pasta criada, modelos copiados, `.gitignore` e `.env`
- [x] Instagram profissional + Página do Facebook (usuário)
- [x] App da Meta: reaproveitado o "Airfryer Todo Dia Publicador" (id 1667018381777844); id e chave no `.env`
- [x] Token da Página (não expira) no `.env`
- [x] Repositório `canalbobproctor2025-hub/caoexplicado` (público desde 14/12/2026) + segredos `IG_USER_ID` e `IG_TOKEN`
- [x] Teste `verificar` / `simular` no GitHub Actions (fila vazia = horários rodam sem postar)
- [x] Identidade: `identidade/foto-perfil.svg/.png` (mascote cachorro com balão "?"), `identidade/bio.txt`
  (PNG gerado com Edge headless; o ffmpeg daqui não lê SVG)
- [x] 1º Reel `lote01/01-nariz-superpoder` na fila da nuvem (sai no horário das 14h de 12/12/2026)

## Produzir um Reel (modelo "Você sabia?", composição `VoceSabia`)
1. JSON em `videos/<nome>.json` (`gancho`, `emoji`, 3 `fatos`, `pergunta`, `narracao` = gancho + 1 por fato + final,
   `musica`, `legenda`). Números da narração por extenso. Conferir fatos de saúde/comportamento.
2. `python scripts/narrar.py videos/<nome>.json` (1 áudio do Dark Planner, voz Alexa; preenche `audio`/`duracoes`).
3. `python scripts/render.py videos/<nome>.json` → `out/<nome>.mp4` (-14 LUFS, ≈4,5 Mbps).
4. Fila: copiar para `postagem/fila/<lote>/NN-<nome>.mp4`, capa com
   `npx remotion still src/index.ts Capa <mesmo>.png --props=videos/<nome>.json`, legenda em `<mesmo>.txt`.
5. `python scripts/postar_ig.py nuvem` → commit + push. Testar: `gh workflow run postar.yml -f acao=simular`.
- Código: `src/VoceSabia.tsx`, `src/Capa.tsx`, `src/tema.ts`. Mascote sem fundo: `public/mascote.svg`.
- Próximos: mais modelos (Raça em 30 s, Mito ou verdade, Top 5, Linguagem canina) e produção em lote.

## Lote com 1 áudio só (padrão para volume)
Roteiros em `videos/<lote>.txt` (formato no topo de `videos/lote02.txt`; bandeiras não aparecem como emoji). Depois:
`python scripts/lote.py roteiros|narrar|cortar|render <lote>` → `python scripts/postar_ig.py nuvem` → commit + push.
`narrar` gasta 1 áudio; `render` é retomável. lote02 = 50 Reels (dez/2026); não repetir esses temas.

## Modelo "História animada" (composição `Historia`) — padrão atual, inspirado nos virais do nicho
Mascote de corpo inteiro encenando o que a narração diz, um tema por vídeo, 30 a 45 s, legenda palavra por palavra.
- Roteiros + cenas em `videos/<lote>.txt` (formato no topo de `videos/lote03.txt`). Depois, com 1 áudio só:
  `python scripts/historias.py roteiros|narrar|cortar|render <lote>` → `python scripts/postar_ig.py nuvem` → commit + push.
  `narrar` gasta 1 áudio; `render` é retomável (pula os prontos).
- Código: `src/Historia.tsx` (vídeo e `CapaHistoria`), `src/Cao.tsx` (poses, humores, raças), `src/Cenario.tsx` (cenários).
- Referências: @contadocaramelo, @segredos_do_bad, @doutor_beagle (tema e gancho; texto e visual sempre próprios).
- lote03 = 50 Reels, 24/12/2026 a 02/01/2027, com temas de Natal e virada presos à data; não repetir esses temas.

Paleta: roxo #8A3FFC→#3A0CA3, amarelo #FFD166/#FFA620, laranja #FF7A1A, rosa #FF4D8D,
azul #2EE6FF/#1F9BFF, verde #3DDC84, contorno #2B1055.

## Narração
Dark Planner ou Darkvi. Cota de 50 áudios/dia compartilhada entre os canais. Nunca gerar áudio de teste.
