# I · Performance no front-end · J · Performance no back-end e no banco

> Regra: **medir, depois otimizar**. Lighthouse mobile em produção, **3 rodadas → mediana**, e o navegador real rolando a página inteira.
> Metas de referência: LCP < 2,5 s · TBT < 300 ms (INP < 200 ms) · CLS < 0,1 · peso inicial < 500 KB · < 50 requisições na carga inicial.
> Caso real de referência: 9,6 MB e 404 requisições na carga inicial viraram 214 KB e 16 requisições (Performance 32 → 85) com os itens I85, I86, I87, I88, I89 e I90.

## I · Front-end

| # | Ponto | Como provar | Como consertar |
|---|---|---|---|
| I84 | Skeleton enquanto carrega | Network em "Slow 4G": nunca uma tela em branco | Placeholder com o tamanho final |
| I85 | Imagens em WebP/AVIF com `width`/`height` | Lighthouse "Serve images in next-gen formats" e CLS | Converter e fixar as dimensões |
| I86 | Lazy load fora da tela | Network: imagem abaixo da dobra não baixa no load | `loading="lazy"`; `fetchpriority="high"` **só** no LCP |
| I87 | Sequências de quadros e animações pesadas | Contagem de requisições ao rolar | Carregar perto do viewport, pular quadros, `onerror` com **1** retentativa e fallback para o quadro mais próximo (nunca em laço) |
| I88 | `content-visibility: auto` em seções longas | Profile do Performance: "Layout" dominando o TBT | `content-visibility: auto` + `contain-intrinsic-size` abaixo da dobra (caso real: TBT de 2.180 → 538 ms) |
| I89 | Fontes self-hosted | Network: nada de `fonts.googleapis` | `woff2`, `font-display: swap`, poucos pesos, preload só da principal |
| I90 | CSS de build, não de CDN | Nada de `cdn.tailwindcss.com` em produção | Tailwind CLI/PostCSS no build |
| I91 | Code splitting por rota | Analisador do bundler: uma rota não carrega o JS das outras | `import()` dinâmico por rota |
| I92 | Scripts de terceiros depois da página | Network: chat/pixel/analytics carregam depois do LCP | `defer`/carregar no `load`/idle; inventariar cada um |
| I93 | Debounce em busca/autocomplete | Network: digitar "teste" não gera 5 requisições | Debounce de ~300 ms |
| I94 | Sem chamadas duplicadas | Network: a mesma URL 2× na mesma tela | Cache de query (React Query/SWR), dedupe |
| I95 | Requisições independentes em paralelo | Waterfall em escada | `Promise.all` |
| I96 | UI otimista onde é reversível | Clique → feedback imediato | Atualizar a tela e reverter se falhar |
| I97 | Streaming na resposta de IA `[IA]` | O texto aparece aos poucos | API de streaming |
| I98 | Virtualizar listas longas | Lista de 1.000 itens travando | react-virtual/react-window |
| I99 | Sem re-render desnecessário | React Profiler | `memo`, estado local, seletores |
| I100 | SSR/SSG nas páginas públicas | "View source" mostra o conteúdo | Pré-renderizar landing, docs e blog |
| I101 | Estático na CDN com cache longo e compressão | `curl -I`: `cache-control: max-age` alto + `content-encoding: br/gzip` | Hash no nome do arquivo + cache imutável |
| I102 | Medir em celular lento e com usuário real | Lighthouse mobile com throttling + RUM | Speed Insights/Web Vitals coletando de usuários reais |
| I103 | Metas atingidas | As metas do topo desta página | — |

**Lições:** o Lighthouse carrega a página uma vez; **role a página inteira** no navegador real e dê F5 várias vezes. **Faça o profile antes de culpar:** o TBT alto muitas vezes é layout do documento inteiro, não a imagem.

## J · Back-end e banco

| # | Ponto | Como provar | Como consertar |
|---|---|---|---|
| J104 | Saber o que consome | `pg_stat_statements`, top 20 por `total_exec_time` | Atacar o topo da lista, não o palpite (crons por minuto costumam dominar) |
| J105 | EXPLAIN antes e depois de cada índice | `EXPLAIN (ANALYZE, BUFFERS)` | Índice só com o plano comprovando o ganho |
| J106 | Índice em FK de join e em filtro/ordenação de listagem | Seq Scan em tabela grande no EXPLAIN | Índice composto, ou parcial quando o filtro é fixo (`where status = 'pending'`) |
| J107 | N+1 | Contagem de queries por requisição no log | join, `in (...)` ou select aninhado |
| J108 | Só as colunas necessárias | `grep "select('*')"` nas listas | Listar as colunas |
| J109 | Paginação keyset | OFFSET grande nas listas que crescem | Cursor (`where created_at < $ultimo order by created_at desc limit 50`) |
| J110 | Pool de conexões | Limite de conexões conhecido | Pooler (PgBouncer/Supavisor) |
| J111 | Mesma região do banco | Latência função → banco | Funções e banco na mesma região |
| J112 | Tarefa lenta em fila | Requisição esperando e-mail ou webhook terminar | Fila com retry e dead-letter |
| J113 | Cache só com invalidação escrita antes | — | Escrever **quando** o cache invalida antes de ligar |
| J114 | Transação de dinheiro curta | Tempo dentro do `for update` | Fazer o mínimo dentro do lock |
| J115 | Escala conhecida | Limites do plano serverless e do banco | Saber onde quebra antes de quebrar |

## I e J · Pesquisa acadêmica 2020–2026 (acrescentados na 1.4)

### I240 · A imagem do LCP carrega primeiro
**O que checar:** o elemento do LCP tem `fetchpriority="high"` ou preload e NUNCA `loading="lazy"`; origens críticas com `preconnect`. O "lazy em tudo" (I86) atrasa justamente o LCP.
**Como provar:** no Lighthouse, a auditoria "LCP image was lazily loaded" não aparece.
**Fonte:** Vepsäläinen et al. (2024). https://arxiv.org/abs/2412.07892

### I241 · Sem vazamento de memória na SPA
**O que checar:** listeners, `setInterval`, observers e assinaturas de realtime limpos quando o componente desmonta.
**Como provar:** navegar 20× entre duas telas com DevTools → Memory → o heap volta ao patamar inicial depois do GC.
**Limites da prova:** é heurística, não prova determinística de ausência de vazamento — registre o método, as repetições e o ambiente; um heap estável hoje não fecha o ponto para sempre.
**Fonte:** Shahoor et al., *LeakPair* (2023). https://ieeexplore.ieee.org/abstract/document/10298488/

### I242 · HTTP/3 ligado na borda
**O que checar:** a CDN serve HTTP/3 (QUIC) — ajuda principalmente em rede móvel instável.
**Como provar:** DevTools → Network → coluna Protocol = `h3` — isso prova que está **ligado**; o ganho de performance se mede com e sem, em rede móvel (I102).
**Fonte:** Trevisan et al. (2021). https://ieeexplore.ieee.org/abstract/document/9501274/

### J243 · Cold start medido e enxuto nas funções serverless
**O que checar:** a primeira chamada de cada função crítica foi medida; imports pesados sob demanda; a função só tem o que usa.
**Como provar:** p95 da primeira chamada após 15 min parada abaixo da meta (ex.: 1 s).
**Fonte:** Golec et al. (CSUR 2024). https://dl.acm.org/doi/abs/10.1145/3700875

### J244 · Timeouts do Postgres e saúde do banco
**O que checar:** `statement_timeout` e `idle_in_transaction_session_timeout` definidos por role (anon e authenticated curtos); bloat e autovacuum das tabelas grandes acompanhados.
**Como provar:** `select pg_sleep(30)` com a role da app → cortado; `pg_stat_user_tables` com autovacuum recente nas tabelas de volume.
**Fonte:** Huang et al. (2023). https://link.springer.com/article/10.1007/s11432-021-3578-6

### J245 · Teste de carga no fluxo crítico antes do lançamento
**O que checar:** o fluxo principal (cadastro → ação principal → pagamento) passou por k6/Artillery com meta de p95 e taxa de erro. O J115 é conhecer o limite do plano; este é medir.
**Como provar:** relatório com a carga esperada ×3, p95 na meta e erro < 1%.
**Fonte:** Battista et al., *E2E-Loader* (2023). https://ieeexplore.ieee.org/abstract/document/10132223/

## I e J · Pesquisa por tecnologia da stack (acrescentados na 1.5)

### I266 · Service worker auditado `[PWA]`
**O que checar:** `importScripts` só de origens fixas aprovadas, nunca montado com query string, `location` ou storage; o arquivo do SW sai com CSP própria (`script-src 'self'`); nada sensível no Cache API (o SW e a página o compartilham); sem `registration.update()` em `install`/`activate`; SW antigo desregistrado; o logout apaga os caches com dado do usuário.
**Como provar:** `curl -I /sw.js` → CSP presente; DevTools → Cache Storage depois do logout → nada do usuário.
**Fonte:** [artigo] Subramani et al., *SoK: Workerounds* (2022): só 0,8% dos SWs medidos tinham `script-src`. https://par.nsf.gov/servlets/purl/10354099

### I267 · Web Push preso à sessão `[PWA]`
**O que checar:** a inscrição de push é por navegador, ligada à sessão; o servidor só envia para sessão válida e apaga a inscrição no logout; o endpoint de inscrição tem proteção CSRF; `postMessage` de push nunca usa `"*"`; o texto da notificação não traz dado sensível (tela bloqueada); a chave privada VAPID só no servidor.
**Como provar:** inscrever, deslogar e disparar um push → nada chega naquele navegador.
**Fonte:** [artigo] Carboneri et al., *When Push Comes to Shove: Empirical Analysis of Web Push Implementations in the Wild* (ACSAC '23): 18.566 sites medidos; push que continua depois do logout, inscrição sem anti-CSRF e *subscription sniffing* via `postMessage`. https://www.cs.uic.edu/~polakis/papers/carboneri-acsac23.pdf

### J251 · Política de RLS que não derruba o banco
**O que checar:** as colunas usadas nas políticas têm índice; função na política chamada como `(select auth.uid())`, avaliada uma vez; a política declara `TO authenticated`; junção por linha reescrita como `in (select …)`.
**Como provar:** `set role authenticated; set request.jwt.claims …; explain analyze select …` → "Rows Removed by Filter" baixo e o tempo na meta.
**Fonte:** [doc oficial] Supabase, *RLS performance*: https://supabase.com/docs/guides/database/postgres/row-level-security-performance
