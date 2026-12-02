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
