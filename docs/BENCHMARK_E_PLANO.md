# Duolingo Smart · engenharia reversa do Duolingo e plano de adequação

Documento de trabalho do projeto. Produto independente: **não** é integrado ao `tess.senamfo.com.br`.
Levantamento em **31/12/2026**; cada afirmação traz a fonte ao lado.

---

## 1. O que o benchmark realmente tem

O Duolingo não vende conteúdo — vende **frequência**. As mesmas lições existem para todos os
planos; o que muda é o atrito. Essa é a leitura que organiza o resto.

### 1.1 Planos

|                         | Grátis                | Super                                | Max                |
| ----------------------- | --------------------- | ------------------------------------ | ------------------ |
| Preço (EUA)             | —                     | ~US$ 13–17/mês ou 96–120/ano         | não é mais vendido |
| Anúncios                | sim                   | não                                  | —                  |
| Energia / vidas         | limitada              | ilimitada                            | —                  |
| Prática (hub)           | sim, desde 18/02/2026 | sim                                  | —                  |
| Explicar minha resposta | sim, desde 01/01/2026 | sim                                  | —                  |
| Reparo de ofensiva      | não                   | 1 por mês                            | —                  |
| Chamada de vídeo        | não                   | rolando para todos até o fim de 2026 | era a marca do Max |

**O Max foi encerrado.** A carta ao acionista do 3º tri/2026 (03/11/2026) diz que a empresa para de
vender Max novo, migra assinantes individuais para o Super família no mesmo preço e leva a chamada
de vídeo ilimitada para o Super.

**Decisão do produto:** o Duolingo Smart implementa **o pacote do plano mais completo**, com um
único plano pago. Não se constrói tier "Max".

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
   continuar hoje_ (energia) ou _perdão por ter faltado_ (congelamento, reparo).
3. **O plano pago remove atrito, não adiciona aula.** É a linha que qualquer produto sério deve
   copiar.
4. **A explicação é o produto, o acerto é o gatilho.** "Explicar minha resposta" nasceu no tier mais
   caro e virou gratuito: a explicação gera retenção, não receita direta.
5. **Erro é dado, não punição.** O erro alimenta a fila de revisão. Sem isso, o app mede vaidade.
6. **Prática livre é separada da trilha.** O hub nunca avança o caminho — evita queimar conteúdo.

---

## 2. O que foi implementado

Curso de **inglês para falantes de português**, com mecânica completa e **backend real**.

| Rota                      | O que entrega                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/`                       | Trilha com 3 trilhas, 6 unidades, 14 lições; cartão "continuar"; meta do dia; atalho de missões; histórias |
| `/licao/:id`              | 7 tipos de exercício, retorno com explicação, energia e ofensiva no topo                                   |
| `/licao/:id?modo=revisao` | Fila de erros: só os erros, sai da fila ao acertar                                                         |
| `/licao/:id?modo=desafio` | Revisão de desafio com +20 XP e nó dourado                                                                 |
| `/praticar`               | Hub com 8 modos                                                                                            |
| `/praticar/palavras`      | 3 glossários, 18 palavras, marcação de domínio                                                             |
| `/praticar/conversa`      | 3 roteiros, 9 turnos, retorno por turno                                                                    |
| `/praticar/ouvir`         | 6 rodadas de escuta; voz do navegador em inglês                                                            |
| `/praticar/radio`         | 14 faixas em sequência                                                                                     |
| `/praticar/chamada`       | Chamada com Lily: 4 turnos, áudio, retorno final                                                           |
| `/praticar/amigo`         | Missão com amigo **real** (convite por código), ofensiva compartilhada                                     |
| `/missoes`                | Baús das diárias (bronze/prata/ouro), semanais, missão com amigo, selo do mês                              |
| `/liga`                   | Ranking **real do servidor** por semana; rivais locais quando não há conta                                 |
| `/loja`                   | 6 poderes + comparativo grátis/completo + alternância de plano                                             |
| `/perfil`                 | Cartão de conta, desafio do mês, semana, resumo mensal, 8 conquistas, histórico                            |
| `/conta`                  | Entrar, criar conta e sair                                                                                 |
| `/ajustes`                | Nome, meta, som, tema, exportar/importar backup e reiniciar                                                |
| `/historia/:id`           | 3 histórias em inglês com pergunta de fechamento                                                           |

### 2.1 Backend (Skip Cloud / PocketBase)

Três coleções, com regra de dono em todas:

| Coleção     | Campos principais                                                                      | Regra                                                           |
| ----------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `progresso` | `user_id`, `estado` (JSON com o estado completo), `versao`, `xp`, `ofensiva`, `origem` | só o dono lê e escreve; único por `user_id`                     |
| `ranking`   | `user_id`, `nome`, `inicial`, `semana`, `xp_semana`, `xp_total`, `ofensiva`, `codigo`  | autenticado lê; só o dono escreve; único por `user_id`+`semana` |
| `amizades`  | `de`, `para`, `status` (`pendente`/`aceita`/`recusada`)                                | só os dois lados veem; criação exige ser o `de`                 |

`users` passou a permitir leitura de `name` e `id` para contas autenticadas (o e-mail continua
privado), porque o convite de amigo precisa mostrar quem convidou.

### 2.2 Como a sincronização funciona

1. **O motor local nunca espera o servidor.** O redutor continua síncrono; a interface responde na
   hora. A camada de sincronização apenas espelha.
2. **Ao entrar:** baixa o progresso do servidor, compara com o local e **mantém o mais avançado**
   (XP + lições + histórico + pontos do mês). O que já estava no navegador é enviado ao servidor na
   primeira entrada — ninguém perde progresso ao criar conta.
3. **Ao jogar:** envia com atraso de 1,6 s, agrupando várias ações num envio só.
4. **Ranking:** publicado junto, mas é acessório — se falhar, não trava o progresso.
5. **Sem conta:** tudo continua funcionando em `localStorage`, como antes.

### 2.3 Economia

XP, gemas, energia (5, +1 a cada 20 min), ofensiva com congelamento, limite de 5 erros por lição no
grátis, impulso de 2× por 15 min, coruja noturna, meta de 20 XP (50 com o item), missão com amigo,
desafio mensal com selo.

**Anúncio do plano grátis:** a cada duas lições, intervalo de 5 s com opção de assinar.

**Selo da plataforma:** o `skip.js` só carrega no Builder e no preview técnico; em produção nenhum
selo aparece.

---

## 3. Identidade visual

- **Cor:** tokens do `tess.json#ui` copiados para `src/styles/tess_theme.css` — creme `#FBFAF6`,
  tinta `#111111`, dourado `#D4A52F` (texto `#8A6812`), escuro `#202020`. Tema claro e escuro
  completos.
- **Tipografia:** Poppins na interface, JetBrains Mono nos números.
- **Raio:** 8 px.
- **O que saiu do Duolingo:** verde, branco chapado, arredondamento de 16–20 px, tom infantil.
  **O que ficou:** o peso tátil do botão.

---

## 4. O que foi verificado no backend, e o que não foi

**Verificado com teste real no preview:**

- conta criada (`teste.sync@exemplo.com`) e registro em `progresso` com 33 campos no JSON
- lição concluída → `xp=25`, `ofensiva=1`, 1 lição e 1 item de histórico **no banco**
- login no mesmo e-mail em outro navegador → estado restaurado com `origem=servidor`
- ranking da semana lido do servidor, com o jogador em 1º
- convite por código (`SBXHQ8`) enviado e aceito entre duas contas; nome real aparecendo na lista

**Não verificado:**

- produção (o backend de produção só recebe as migrações no publish)
- envio de e-mail de verificação e recuperação de senha (templates não configurados)
- comportamento com muitas contas no ranking (só 2 contas de teste)
- exclusão de conta e limpeza dos dados relacionados
- perda de conexão no meio de uma lição (o envio fica pendente, mas não testei a retomada)

---

## 5. Pendências

### P1 — próximo ciclo

| Item                   | Pronto quando                                     |
| ---------------------- | ------------------------------------------------- |
| Recuperação de senha   | E-mail de redefinição configurado e testado       |
| Verificação de e-mail  | Conta nova confirma o e-mail                      |
| Feed social            | Ver progresso de amigos, celebrar e cutucar       |
| Liga com promoção real | Virada de semana muda a liga e registra histórico |
| Exclusão de conta      | Apagar conta e dados, com confirmação             |

### P2 — conteúdo e áudio

Áudio gravado no lugar da voz do navegador; correção de pronúncia real; chamada com retorno de IA;
espanhol e francês.

### P3 — o que o benchmark não tem

Relatório de **aprendizagem**: tempo até dominar cada unidade, erro por tipo de exercício,
vocabulário retido e lista de revisão recomendada.
