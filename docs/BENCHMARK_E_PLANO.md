# Duolingo Smart · engenharia reversa do Duolingo e plano de adequação

Documento de trabalho do projeto. Produto independente: **não** é integrado ao `tess.senamfo.com.br`.
Levantamento em **31/12/2026**; cada afirmação traz a fonte ao lado.

---

## 1. O que o benchmark realmente tem

O Duolingo não vende conteúdo — vende **frequência**. As mesmas lições existem para todos os
planos; o que muda é o atrito. Essa é a leitura que organiza o resto.

### 1.1 Planos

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

**O Max foi encerrado.** A carta ao acionista do 3º tri/2026 (03/11/2026) diz que a empresa para de
vender Max novo, migra assinantes individuais para o Super família no mesmo preço e leva a chamada
de vídeo ilimitada para o Super.

**Decisão do produto:** o Duolingo Smart implementa **o pacote do plano mais completo** (o que o
Super e o antigo Max somavam), com um único plano pago. Não se constrói tier "Max" — ele deixou de
existir como produto.

Fontes: `duolingo.com/help/13/what-is-duolingo-max`, carta ao acionista Q3/2026 em
`investors.duolingo.com`, `duolingoguides.com/super-duolingo-vs-duolingo-max`.

### 1.2 Mecânicas, por camada

| Camada     | Mecânica                | Como funciona                                                          |
| ---------- | ----------------------- | ---------------------------------------------------------------------- |
| Sessão     | Lição                   | 10–30 XP; erro consome energia; acerto dá retorno imediato             |
| Sessão     | Missões diárias         | 3 por dia, renovam em 24 h, cada uma dá 1 ponto e um baú               |
| Dia        | Meta diária             | XP mínimo do dia; é o gatilho do hábito                                |
| Dia        | Ofensiva (streak)       | dias consecutivos; congelamento protege um dia esquecido               |
| Semana     | Liga                    | ranking por XP; os melhores sobem, os últimos descem                   |
| Semana     | Missão com amigo        | pareada, 5 dias, prêmio dividido                                       |
| Semana     | Ofensiva compartilhada  | até 5 amigos; quem tem uma é 22% mais propenso a cumprir o dia         |
| Mês        | Desafio mensal          | selo de perfil por acumular pontos de missão                           |
| Progressão | Níveis lendários        | refazer o nó concluído sem dica; paga mais XP; nó fica dourado         |
| Prática    | Hub                     | Erros, Palavras, Falar, Ouvir, Histórias, Rádio — sem avançar a trilha |
| Social     | Feed, celebrar, cutucar | reforço social de baixo custo                                          |
| IA         | Roleplay                | conversa de cenário com personagem + retorno no fim                    |
| IA         | Chamada de vídeo        | Lily, 1–3 min, lembra da conversa anterior                             |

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
3. **O plano pago remove atrito, não adiciona aula.** É o que permite cobrar sem parecer que se
   esconde conteúdo — e a linha que qualquer produto sério deve copiar.
4. **A explicação é o produto, o acerto é o gatilho.** "Explicar minha resposta" nasceu no tier mais
   caro e virou gratuito para todos: a empresa concluiu que a explicação gera retenção, não receita
   direta. Aqui é gratuita para todos, por decisão de projeto.
5. **Erro é dado, não punição.** O erro alimenta a fila de revisão. Sem isso, o app mede vaidade.
6. **Prática livre é separada da trilha.** O hub nunca avança o caminho — evita "queimar" o conteúdo
   e perder a sensação de progresso linear.

---

## 2. O que foi implementado

Versão `0.0.16`, build verde e **publicada** em `duolingo.senamfo.com.br`. Curso de **inglês para
falantes de português**.

| Rota                      | O que entrega                                                                                                                                    | Mecânica do benchmark        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| `/`                       | Trilha com 3 trilhas, 6 unidades, 14 lições; nós bloqueado/atual/concluído; cartão "continuar"; meta do dia; atalho de missões; histórias        | path + meta + stories        |
| `/licao/:id`              | 7 tipos de exercício (escolha, associação, completar, montar frase, sequência, ouvir, falar), retorno com explicação, energia e ofensiva no topo | lição + explicação + energia |
| `/licao/:id?modo=revisao` | Fila de erros: só os exercícios errados, sai da fila ao acertar                                                                                  | hub → erros                  |
| `/licao/:id?modo=desafio` | Revisão de desafio com +20 XP e nó dourado                                                                                                       | níveis lendários             |
| `/praticar`               | Hub com 8 modos: erros, desafio, falar, chamada, ouvir, rádio, palavras, com amigo                                                               | practice hub                 |
| `/praticar/palavras`      | 3 glossários, 18 palavras, marcação de domínio                                                                                                   | palavras                     |
| `/praticar/conversa`      | 3 roteiros, 9 turnos, retorno por turno                                                                                                          | roleplay                     |
| `/praticar/ouvir`         | 6 rodadas de escuta; voz do navegador em inglês                                                                                                  | ouvir                        |
| `/praticar/radio`         | 14 faixas em sequência, com tradução e escolha de faixa                                                                                          | rádio                        |
| `/praticar/chamada`       | Chamada com Lily: 4 turnos, áudio, mudo/encerrar, retorno final                                                                                  | chamada de vídeo             |
| `/praticar/amigo`         | Missão com amigo e ofensiva compartilhada, dia por dia                                                                                           | friend quest + friend streak |
| `/missoes`                | Baús das diárias (bronze/prata/ouro), semanais, missão com amigo e selo do mês                                                                   | daily quests + baús          |
| `/liga`                   | Ranking semanal com rivais que avançam ao longo da semana, zona de promoção e rebaixamento                                                       | leaderboards                 |
| `/loja`                   | 6 poderes + comparativo grátis/completo + alternância de plano                                                                                   | loja + planos                |
| `/perfil`                 | Desafio do mês, missão com amigo, semana, resumo mensal, 8 conquistas, histórico                                                                 | conquistas + desafio mensal  |
| `/ajustes`                | Nome, meta, som, tema, exportar/importar backup e reiniciar                                                                                      | —                            |
| `/historia/:id`           | 3 histórias em inglês com pergunta de fechamento                                                                                                 | stories                      |

**Economia implementada:** XP, gemas, energia (5, +1 a cada 20 min), ofensiva com congelamento,
limite de 5 erros por lição no grátis, impulso de 2× XP por 15 min, coruja noturna, meta de 20 XP
(50 com o item), missão com amigo, desafio mensal com selo.

**Anúncio do plano grátis:** a cada duas lições concluídas aparece um intervalo simulado de 5
segundos com a opção de assinar. É a mecânica real do benchmark — o plano pago remove o intervalo.

**Persistência:** `localStorage`, com um único redutor e espelho diário de backup. Exportação e
importação em JSON em `/ajustes`. Sem backend — decisão desta fase.

**Selo da plataforma:** o `skip.js` só carrega no Builder e no preview técnico. Em produção
(`duolingo.senamfo.com.br`) o app não carrega o script e nenhum selo aparece — verificado no
snapshot da página publicada, que não traz o botão "Fechar badge".

---

## 3. Identidade visual

Padrão do Grupo TESS aplicado ao produto:

- **Cor:** tokens do `tess.json#ui` copiados byte a byte para `src/styles/tess_theme.css` — creme
  `#FBFAF6`, tinta `#111111`, dourado `#D4A52F` (texto `#8A6812`), escuro `#202020`. Nenhuma cor
  escrita à mão nas telas; tema claro e escuro completos.
- **Tipografia:** Poppins na interface, JetBrains Mono nos números tabulares.
- **Raio:** 8 px.
- **O que saiu do Duolingo:** verde, branco chapado, arredondamento de 16–20 px e o tom infantil.
  **O que ficou:** o peso tátil do botão (sombra que afunda) — sem ele a mecânica perde resposta ao
  toque.

---

## 4. Plano de adequação

### Decisões que já mudam o escopo

1. **Um plano pago só**, com o pacote completo. Não existe "Max".
2. **A explicação é gratuita.** Nunca atrás de plano.
3. **Prática não avança trilha.** O hub é sempre paralelo.
4. **Conteúdo é de idiomas.** Nada de tema contábil.

### P0 — confiabilidade do que existe

| Item                          | Pronto quando                             | Por quê                                        |
| ----------------------------- | ----------------------------------------- | ---------------------------------------------- |
| Persistência server-side      | Progresso sobrevive a trocar de navegador | Hoje é local; em uso real isso perde o usuário |
| Contas e sessão               | Login e progresso por pessoa              | Sem isso não há ranking real                   |
| Banco de exercícios           | Exercício vem de dados, não de constante  | Permite trilha nova sem deploy                 |
| Fila de revisão por exercício | Erro gera id estável entre sessões        | Já funciona, falta o vínculo com o banco       |

### P1 — loops que ainda faltam

| Item                      | Pronto quando                                  | Referência   |
| ------------------------- | ---------------------------------------------- | ------------ |
| Feed social               | Ver progresso de amigos e celebrating/cutucar  | feed         |
| Convite real de amigo     | Convidar por link e o outro aceitar            | friend quest |
| Liga com virada de semana | Segunda-feira muda a liga e registra histórico | leagues      |

### P2 — conteúdo e áudio

| Item                      | Pronto quando                              | Observação                                |
| ------------------------- | ------------------------------------------ | ----------------------------------------- |
| Áudio gravado             | Falas humanas no lugar da voz do navegador | A síntese é paliativo e varia por sistema |
| Correção de pronúncia     | Avaliar a fala do aluno                    | Hoje o exercício de falar é autoavaliação |
| Chamada com retorno de IA | Lily responde ao que foi dito              | Hoje é roteiro por escolha                |
| Mais cursos               | Espanhol e francês                         | A estrutura já suporta                    |

### P3 — o que o benchmark não tem

Relatório de **aprendizagem**, não só de hábito: tempo até dominar cada unidade, taxa de erro por
tipo de exercício, vocabulário retido e lista de revisão recomendada. É onde um "Smart" se
diferencia de um clone.

---

## 5. O que não foi verificado

- **Chamada de vídeo (Lily/Falstaff):** só descrição de terceiros e página de ajuda; não testei.
- **Preços:** variam por país e promoção; os valores vêm de comparação de terceiros.
- **Roleplay no Super:** não confirmado — a página de ajuda trata como recurso do Max, e o Max
  acabou. Tratar como indefinido.
- **Nenhuma métrica do app foi medida em uso real.** Números do benchmark (22% com ofensiva
  compartilhada) são relatos da empresa, não medições minhas.
- **Amigos são de demonstração:** sem backend não há convite real; a regra e o cálculo da missão
  são os do produto.
