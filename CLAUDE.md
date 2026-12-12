# Cão Explicado — tudo sobre cachorros

Página no Instagram com 5 Reels por dia, feitos 100% pelo Claude Code em estilo Remotion
(animados, cores vivas e chamativas). Plano completo: `PROXIMOS_PASSOS.md`.

## Postagem na nuvem (skill /instagram-nuvem)
- Robô: `scripts/postar_ig.py` · Agendamento: `.github/workflows/postar.yml`
  (08:00, 11:30, 14:00, 18:00, 21:00 de Brasília).
- Fila: `postagem/fila/<lote>/NN-nome.mp4` + `.txt` (legenda) + `.png` (capa 1080x1920, opcional).
- `.env` (nunca publicar nem mostrar): `FB_APP_ID`, `FB_APP_SECRET`, `IG_TOKEN`.

### Status (12/12/2026)
- Instagram: **@caoexplicado**
- [x] Pasta criada, modelos copiados, `.gitignore` e `.env`
- [x] Instagram profissional + Página do Facebook (usuário)
- [x] App da Meta: reaproveitado o "Airfryer Todo Dia Publicador" (id 1667018381777844); id e chave no `.env`
- [x] Token da Página (não expira) no `.env`
- [x] Repositório privado `canalbobproctor2025-hub/caoexplicado` + segredos `IG_USER_ID` e `IG_TOKEN`
- [x] Teste `verificar` / `simular` no GitHub Actions (fila vazia = horários rodam sem postar)
- [x] Identidade: `identidade/foto-perfil.svg/.png` (mascote cachorro com balão "?"), `identidade/bio.txt`
  (PNG gerado com Edge headless; o ffmpeg daqui não lê SVG)
- [ ] Pipeline Remotion gravando na fila + capa própria

Paleta: roxo #8A3FFC→#3A0CA3, amarelo #FFD166/#FFA620, laranja #FF7A1A, rosa #FF4D8D,
azul #2EE6FF/#1F9BFF, verde #3DDC84, contorno #2B1055.

## Narração
Dark Planner ou Darkvi. Cota de 50 áudios/dia compartilhada entre os canais. Nunca gerar áudio de teste.
