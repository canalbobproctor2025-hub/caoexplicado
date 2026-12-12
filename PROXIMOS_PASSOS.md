# Cão Explicado — tudo sobre cachorros

Página no Instagram com **5 Reels por dia**, todos os dias, feitos 100% pelo Claude Code
em estilo Remotion (animados, cores vivas e chamativas), com postagem automática.

---

## Fase 1 — Base e identidade (dia 1–2)
- [ ] Criar a conta no Instagram (@caoexplicado ou parecido) e mudar para **conta Profissional (Criador ou Empresa)**
- [ ] Criar uma **Página no Facebook** e vincular ao Instagram (exigido pela API de publicação)
- [ ] Identidade visual: paleta vibrante (ex.: amarelo #FFD60A, laranja #FF6B35, rosa #FF3CAC, azul #2EC4FF, verde #3DDC84 sobre fundo escuro ou roxo #5B2EFF), 1–2 fontes bem grossas e legíveis, um mascote cachorro **original**
- [ ] Foto de perfil, bio, destaques

## Fase 2 — Ambiente técnico (dia 2–3)
- [ ] Instalar Node.js LTS e ffmpeg
- [ ] Criar o projeto Remotion (`npx create-video@latest`) nesta pasta
- [ ] Formato: 1080x1920, 30 fps, 30–60 s por Reel

## Fase 3 — Templates animados no Remotion (semana 1)
Criar 4–5 modelos de vídeo reutilizáveis, que recebem um JSON e renderizam sozinhos:
1. **Você sabia?** — curiosidade rápida, contador e destaque
2. **Raça em 30 s** — ficha da raça (porte, energia, pelo, temperamento) em cards animados
3. **Mito ou verdade** — pergunta, suspense, resposta com carimbo animado
4. **Top 5** — lista com transições e números grandes
5. **Linguagem canina** — o que o cachorro quer dizer com cada gesto

Elementos fixos: legendas grandes palavra por palavra (sincronizadas com SRT), barra de progresso,
gancho nos primeiros 2 s, chamada final ("Segue o Cão Explicado!"), música de fundo sem direitos autorais.

## Fase 4 — Pipeline de conteúdo (semana 1–2)
- [ ] **Banco de temas** (300+ ideias): raças, saúde, alimentação, comportamento, adestramento, curiosidades, filhotes, idosos
- [ ] **Roteiro**: o Claude gera roteiro + JSON do template + legenda do post + hashtags
- [ ] **Narração**: Dark Planner ou Darkvi (5 áudios/dia cabem na cota de 50/dia, que é dividida com os outros canais)
- [ ] **Imagens**: imagens geradas (Darkvi) ou banco de imagens com licença (ex.: API do Pexels), mais ilustrações vetoriais feitas no próprio Remotion
- [ ] **Render** em lote: 1 comando gera os 5 vídeos do dia
- [ ] Revisão de saúde: temas veterinários com aviso "consulte um veterinário" e fatos conferidos

## Fase 5 — Postagem automática (semana 2)
> **Atalho:** já existe a skill `/instagram-nuvem` (a mesma montagem do "Airfryer Todo Dia"):
> postagem pela nuvem com GitHub Actions, 5 horários por dia, capa e legenda, sem depender do PC.
> Usar ela aqui em vez de montar tudo do zero.

- [ ] Criar um app em developers.facebook.com e gerar token de longa duração (Instagram Graph API – Content Publishing)
- [ ] A API exige que o vídeo esteja em uma **URL pública** → hospedar os MP4 (ex.: Cloudflare R2 / S3 / Drive público)
- [ ] Script `postar.js`: envia o Reel com legenda e hashtags
- [ ] Agendamento: 5 horários fixos (ex.: 08h, 11h, 14h, 18h, 21h)
  - Opção A: Agendador de Tarefas do Windows (o PC precisa ficar ligado)
  - Opção B: servidor/nuvem (roda mesmo com o PC desligado)
  - Opção C (mais simples): Meta Business Suite ou Buffer para agendar, com upload em lote

## Fase 6 — Rotina e crescimento
- [ ] Gerar 1 semana de vídeos de uma vez (35 Reels) e revisar antes de agendar
- [ ] Olhar métricas semanais (retenção, compartilhamentos) e dobrar os formatos que funcionam
- [ ] Marcar conteúdo como "feito com IA" quando o Instagram pedir

## Riscos e cuidados
- 5 posts/dia de conteúdo repetitivo pode **reduzir o alcance**; variar formatos e ganchos é essencial. Dá pra começar com 2–3/dia na 1ª semana e subir.
- Não usar trechos de vídeos, músicas ou personagens de terceiros.
- Guardar o token da API em arquivo local e nunca publicá-lo.

---

## Próximo passo imediato
1. Você: criar a conta do Instagram + Página do Facebook e escolher o @.
2. Claude: instalar o Remotion nesta pasta e fazer o **primeiro template ("Você sabia?")** com um vídeo de exemplo.
