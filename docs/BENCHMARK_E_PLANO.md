# Skip Smart · engenharia reversa do Duolingo e plano de adequação

Documento de trabalho do projeto. Não é integrado ao `tess.senamfo.com.br`.
Levantamento feito em **31/12/2026**; toda afirmação traz a fonte ao lado.

---

## 1. O que o benchmark realmente tem

O Duolingo não vende conteúdo — vende **frequência**. As mesmas lições existem para todos os
planos; o que muda é o atrito. Essa é a leitura que organiza todo o resto.

### 1.1 Planos (estado em 31/12/2026)

|                         | Grátis                | Super                                | Max                     |
| ----------------------- | --------------------- | ------------------------------------ | ----------------------- |
| Preço (EUA)             | —                     | ~US$ 13–17/mês ou 96–120/ano         | não é mais vendido      |
| Anúncios                | sim                   | não                                  | —                       |
| Energia / vidas         | limitada              | ilimitada                            | —                       |
| Prática (hub)           | sim, desde 18/02/2026 | sim                                  | —                       |
| Explicar minha resposta | sim, desde 01/01/2026 | sim                                  | —                       |
| Reparo de ofensiva      | não                   | 1 por mês                            | —                       |
| Chamada de vídeo        | não                   | rolando para todos até o fim de 2026 | era a marca do Max      |
| Roleplay                | não                   | não confirmado                       | sim, até o encerramento |

**O Max está sendo encerrado.** A carta ao acionista do 3º tri/2026 (03/11/2026) diz que a empresa
para de vender Max novo, migra assinantes individuais para o Super família no mesmo preço e leva a
chamada de vídeo ilimitada para o Super. Consequência para nós: **não construir um tier "Max"** —
ele deixou de existir como produto. O que separa os planos hoje é conforto (energia, anúncio,
limite de erro, tentativas), nunca conteúdo.

Fontes: `duolingo.com/help/13/what-is-duolingo-max`, carta ao acionista Q3/2026 em
`investors.duolingo.com`, `duolingoguides.com/super-duolingo-vs-duolingo-max` (atualizado 2026).

### 1.2 Mecânicas, por camada

| Camada     | Mecânica                | Como funciona                                                                 |
| ---------- | ----------------------- | ----------------------------------------------------------------------------- |
| Sessão     | Lição                   | 10–30 XP, erro consome energia, acerto dá retorno imediato                    |
| Sessão     | Missões diárias         | 3 por dia, renovam em 24 h, cada uma dá 1 ponto e um baú (bronze/prata/ouro)  |
| Dia        | Meta diária             | XP mínimo do dia; é o gatilho do hábito                                       |
| Dia        | Ofensiva (streak)       | dias consecutivos; congelamento protege um dia esquecido                      |
| Semana     | Liga                    | ranking por XP; os melhores sobem, os últimos descem                          |
| Semana     | Missão de amigo         | pareado na terça, 5 dias, ~100 gemas + 30 min de 2× XP                        |
| Semana     | Ofensiva compartilhada  | até 5 amigos; quem tem uma é 22% mais propenso a cumprir o dia                |
| Mês        | Desafio mensal          | badge de perfil por acumular pontos de missão                                 |
| Progressão | Níveis lendários        | refazer o nó concluído sem dica, paga mais XP, nó fica dourado                |
| Prática    | Hub                     | Erros, Palavras, Falar, Ouvir, Histórias, Rádio — livre, sem avançar a trilha |
| Social     | Feed, celebrar, cutucar | reforço social de baixo custo                                                 |
| IA         | Roleplay                | conversa de cenário com personagem + retorno no fim                           |
| IA         | Chamada de vídeo        | Lily, 1–3 min, lembra da conversa anterior; versão guiada com Falstaff        |

Fontes: `blog.duolingo.com/guide-to-duolingo-practice-hub` (18/02/2026),
`duolingoguides.com/what-is-a-quest-in-duolingo` (atualizado nov/2026),
`blog.duolingo.com/friend-streak`, `blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo`.

### 1.3 O que a estrutura revela (a parte de engenharia reversa)

1. **Quatro loops aninhados, um por horizonte.** Sessão (missão), dia (meta + ofensiva), semana
   (liga + missão de amigo), mês (desafio). Cada loop tem **uma** métrica e **um** prêmio. Quando
   um produto de aprendizagem falha, quase sempre é porque só tem o loop da sessão.
2. **A moeda não é recompensa, é agendamento.** Gema não compra conteúdo; compra _permissão para
   continuar hoje_ (energia) ou _perdão por ter faltado_ (congelamento, reparo). O prêmio sempre
   devolve o usuário ao loop do dia.
3. **O plano pago remove atrito, não adiciona aula.** Isso é o que permite vender sem parecer que
   se esconde conteúdo — e é a linha que qualquer produto sério deve copiar.
4. **A explicação é o produto, o acerto é o gatilho.** "Explicar minha resposta" nasceu no tier
   mais caro e virou gratuito para todos: a empresa concluiu que a explicação gera retenção, não
   receita direta. Aqui a explicação é gratuita para todos, por decisão de projeto.
5. **Erro é dado, não punição.** O erro alimenta a fila de revisão. Sem isso, o app mede vaidade,
   não aprendizagem.
6. **Prática livre é separada da trilha.** O hub nunca avança o caminho — evita que o usuário
   "queime" o conteúdo praticando e perca a sensação de progresso linear.

---

## 2. O que foi implementado neste projeto

Todas as rotas existem e o build está verde (versão `0.0.11`).

| Rota                      | O que entrega                                                                                                                                                        | Mecânica do benchmark        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `/`                       | Trilha com 3 trilhas, 6 unidades, 13 lições, nós bloqueado/atual/concluído, cartão "continuar", meta do dia, histórias                                               | path + meta diária + stories |
| `/licao/:id`              | 7 tipos de exercício (escolha, associação, completar, montar frase, sequência, ouvir, falar), retorno com explicação, barra de progresso, energia e ofensiva no topo | lição + explicação + energia |
| `/licao/:id?modo=revisao` | Fila de erros: só os exercícios errados, sai da fila ao acertar                                                                                                      | hub → erros                  |
| `/licao/:id?modo=desafio` | Revisão de desafio com +20 XP e nó dourado                                                                                                                           | níveis lendários             |
| `/praticar`               | Hub: erros, palavras, conversa, desafio, ouvir                                                                                                                       | practice hub                 |
| `/praticar/palavras`      | 3 glossários, 16 termos, marcação de domínio                                                                                                                         | palavras                     |
| `/praticar/conversa`      | 2 roteiros de atendimento, 5 turnos, retorno por turno                                                                                                               | roleplay (sem IA)            |
| `/praticar/ouvir`         | 6 rodadas de escuta com voz do navegador                                                                                                                             | ouvir                        |
| `/liga`                   | Ranking semanal, zona de promoção e rebaixamento                                                                                                                     | leaderboards                 |
| `/loja`                   | 5 poderes + comparativo grátis/Super + alternância de plano                                                                                                          | loja + planos                |
| `/perfil`                 | Semana, resumo do mês, 8 conquistas com níveis, missões diárias e semanais com resgate, histórico                                                                    | conquistas + missões         |
| `/historia/:id`           | 3 casos curtos com pergunta de fechamento                                                                                                                            | stories                      |

**Economia implementada:** XP, gemas, energia (5, +1 a cada 20 min), ofensiva com congelamento,
limite de 5 erros por lição no grátis, impulso de 2× XP por 15 min, meta de 20 XP (50 com o item).

**Persistência:** `localStorage`, com um único redutor. Não há backend — decisão explícita para
esta fase, registrada no plano abaixo.

---

## 3. Identidade visual

O app usa o padrão do Grupo TESS, sem integração com o portal:

- **Cor:** tokens do `tess.json#ui` copiados byte a byte para `src/styles/tess_theme.css` —
  creme `#FBFAF6`, tinta `#111111`, dourado `#D4A52F` sobre claro `#8A6812`, escuro `#202020`.
  Nenhuma cor escrita à mão nas telas; tema claro e escuro completos.
- **Tipografia:** Poppins (interface) e JetBrains Mono (números tabulares), como na norma.
- **Raio:** 8 px, igual ao padrão.
- **Marca:** folha e logotipo oficiais de `tessdigital.com.br`, no cabeçalho e no rodapé.
- **O que saiu do Duolingo:** o verde, o branco chapado, o arredondamento de 16–20 px e o tom
  infantil. O que ficou: o peso tátil do botão (sombra que afunda) — sem ele a mecânica perde
  resposta ao toque.

---

## 4. Plano de adequação

### Decisões que já mudam o escopo

1. **Não existe tier "Max".** A função de conversa por IA entra no plano único, como o Duolingo
   fez — ou não entra.
2. **A explicação é gratuita.** Nunca colocar atrás de plano.
3. **Prática não avança trilha.** O hub é sempre paralelo.

### Fase P0 — confiabilidade do que já existe (1 sprint)

| Item                          | Pronto quando                          | Por quê                                                    |
| ----------------------------- | -------------------------------------- | ---------------------------------------------------------- |
| Persistência server-side      | Estado sobrevive a trocar de navegador | Hoje o progresso é local; em uso real isso perde o usuário |
| Contas e papéis               | Aluno e gestor de trilha               | Sem isso não há relatório de equipe                        |
| Fila de revisão por exercício | Cada erro gera um id estável           | Já funciona, falta o vínculo com o banco                   |

### Fase P1 — os dois loops que faltam (1 sprint)

| Item                     | Pronto quando                          | Referência                      |
| ------------------------ | -------------------------------------- | ------------------------------- |
| Missão semanal em equipe | Um par conclui junto e recebe o prêmio | missão de amigo (terça, 5 dias) |
| Ofensiva compartilhada   | Até 3 colegas mantêm a sequência       | friend streak, até 5            |
| Desafio mensal com badge | Badge no perfil ao bater a meta do mês | monthly challenge               |

### Fase P2 — o que exige conteúdo novo

| Item                                   | Pronto quando                           | Observação                           |
| -------------------------------------- | --------------------------------------- | ------------------------------------ |
| Conversa com retorno automático        | Avaliar a fala do aluno e devolver nota | Sem IA hoje: o roteiro é por escolha |
| Escuta com áudio real                  | Voz gravada, não sintetizada            | A voz do navegador é paliativo       |
| Trilhas por processo (`pc_01`…`pc_13`) | Conteúdo vindo do acervo TESS           | Só quando houver decisão de conteúdo |

### Fase P3 — relatório (o que o benchmark não tem)

O Duolingo mede hábito. Um produto de formação interna precisa medir **capacidade**. Proposta:
por pessoa e por trilha, tempo até dominar, taxa de erro por tipo de exercício e lista de quem
precisa de revisão. Isso não existe no benchmark e é onde este app se diferencia.

---

## 5. O que não foi verificado

- **Chamada de vídeo (Lily/Falstaff):** só descrição de terceiros e página de ajuda; não testei.
- **Preços:** variam por país e por promoção; os valores acima vêm de comparação de terceiros,
  não de tabela oficial.
- **Max família:** a carta diz que continua como está em 2027, mas não há data nem condição.
- **Roleplay no Super:** não confirmado — a página de ajuda trata como recurso do Max, e o Max
  acabou. Tratar como indefinido.
- **Nenhuma métrica do app foi medida em uso real.** Os números do benchmark (22% de aumento com
  ofensiva compartilhada, por exemplo) são relatos da empresa, não medições minhas.
