# E · Bordas (API, webhooks, CORS, rate limit, headers) · F · Segredos e dependências · G · Infra, TLS, DNS, e-mail

## E · Bordas

### E46 · Webhook de entrada assinado e idempotente
**O risco:** qualquer um posta no teu webhook.
**Como provar:** sem assinatura → 401; assinatura errada → 401; mesmo `event_id` 2 vezes → processado 1 vez; sem o secret configurado → 500 e nada processado (fail-closed).
**Como consertar:** HMAC sobre os **bytes crus** (antes de qualquer parse), janela de tempo de ±300 s, comparação em tempo constante, `unique` no `event_id`.

### E47 · Webhook de saída seguro
**Como provar:** assinatura `t=…,v1=…` presente; retry com backoff; destino em rede privada recusado (A17).
**Como consertar:** padrão Stripe de assinatura, fila com retry, duas cercas de SSRF, sem seguir redirect.

### E48 · API com chave e escopos
**Como provar:** chave sem o escopo → 403 dizendo qual falta; chave inexistente e chave revogada → o **mesmo** 401; revogação vale na hora.
**Como consertar:** escopos por chave, sem cache de chave revogada.

### E49 · Erros estáveis e sem vazamento
**Como provar:** force erros (campo inválido, recurso inexistente, provedor fora): nenhuma resposta tem stack trace, SQL ou mensagem crua do provedor.
**Como consertar:** `code` estável (para o cliente fazer switch) + mensagem humana; detalhe só no log interno.

### E50 · Validação de inputs
**Como provar:** payload inválido → 422 apontando o campo; **nunca** 500.
**Como consertar:** schema na borda (zod/valibot) + `CHECK` no banco.

### E51 · Sanitização
**Como provar:** veja A11; procure `dangerouslySetInnerHTML`/`innerHTML` com dado de usuário.
**Como consertar:** escape por padrão; DOMPurify onde precisar de HTML.

### E52 · CORS
**O risco:** `Access-Control-Allow-Origin: *` com autenticação por cookie deixa outro site agir em nome do usuário.
**Como provar:** veja como a auth trafega. Se for 100% header (Bearer), `*` é aceitável **e documentado**; se for cookie, a origem tem que ser restrita.
**Como consertar:** decisão escrita no código + guarda no CI contra `credentials: 'include'`/`Set-Cookie` aparecendo depois.

### E53 · Rate limit em camadas
**Como provar:** estoure de propósito: na API por chave, na borda por IP e no auth. Tem que vir 429 com `Retry-After`.
**Como consertar:** as três camadas, cada uma com o limite do seu caso.

### E54 · ⚠️ O rate limit da borda NÃO conta arquivo estático
**O risco:** regra "100 requisições em 10 s por IP" aplicada a **tudo** bloqueia o visitante normal de uma página com muitas imagens (caso real: erro 1015 em quem só rolava a landing; as imagens bloqueadas apareciam como o texto `alt`).
**Como provar:** **prova dupla**: rolar a página inteira várias vezes e dar F5 sem nenhum 429; rajada numa rota dinâmica → 429.
**Como consertar:** a expressão da regra exclui `/assets/`, imagens, fontes e bundles (exemplo em `docs/03` §5.5).

### E55 · Headers de segurança
**Como provar:** `curl -sI https://teudominio` mostra HSTS, `X-Content-Type-Options: nosniff`, `frame-ancestors`/`X-Frame-Options`, `Referrer-Policy`, CSP (ao menos report-only) e `Permissions-Policy`.
**Como consertar:** configure na borda ou na hospedagem. HSTS **sem preload** até o domínio estar maduro (o preload é difícil de desfazer).

### E56 · Timeout em toda chamada externa
**O risco:** o provedor engasga, a requisição espera para sempre e derruba o sistema inteiro.
**Como provar:** `grep` por `fetch(` sem `AbortSignal.timeout`/wrapper.
**Como consertar:** um wrapper único com timeout + guarda no CI contra `fetch` cru.

### E185 · Source maps fora de produção
**O risco:** com o `.map` publicado, qualquer um abre o DevTools e lê o código-fonte original, com comentários, nomes e a lógica de autorização do front.
**Como provar:** `curl` no `.js` de produção → nenhum `sourceMappingURL`; `curl` em `<arquivo>.js.map` → 404. No CI, depois do build: zero arquivos `.map` na pasta publicada.
**Como consertar:** `build.sourcemap: false` (Vite), `productionBrowserSourceMaps: false` (Next). Se precisar de map para rastrear erro, gere `hidden` e envie-o ao serviço de erros, sem publicar.

## F · Segredos, dependências e cadeia de suprimento

### F57 · Segredos só em env/secret store
**Como provar:** `gitleaks` + `grep` por fallback (`process.env.X || "valor"`).
**Como consertar:** env obrigatória; sem fallback hardcoded (fallback de segredo é achado alto).

### F58 · Escopo mínimo por credencial
**Como consertar:** um token por projeto/zona/permissão, com expiração e IP fixo quando der.

### F59 · Rotação provada
**Como provar:** depois de gerar a nova e atualizar os consumidores, a **velha devolve 401**. Sem essa prova, a rotação não aconteceu.

### F60 · Secret scanner no CI com teste de sabotagem
**Como provar:** plante um segredo falso num branch → o CI falha. Se não falhar, o scanner é decoração.

### F61 · Dependências atualizadas e auditadas
**Como provar:** `pnpm audit --prod --audit-level=high` = zero, com step **fail-closed** no CI; Dependabot/Renovate abrindo PR.
**Como consertar:** separe produção de ferramenta de teste ao triar (vulnerabilidade em dependência de teste não vai para o bundle).

### F62 · Dependência sem uso removida
**Como provar:** `npx knip` ou `npx depcheck`.

### F63 · Imports de edge pinados
**Como provar:** `deno.lock` (ou equivalente) commitado; nenhum import por `@latest`.

### F64 · Licenças compatíveis
**Como provar:** `npx license-checker --summary`; fontes e imagens com licença de uso comercial guardada.

### F184 · Contas dos provedores com 2FA, tokens revisados
**O risco:** quem toma a conta do provedor (git, hospedagem, banco, DNS/CDN, e-mail, pagamento) não precisa de nenhuma falha no teu app: troca o DNS, lê o banco, publica outro código.
**Como provar:** a tela de segurança de cada conta, datada, mostrando 2FA ativo (de preferência exigido na organização). Na lista de tokens de API: escopo mínimo e "último uso" recente; token parado há mais de 90 dias ou com permissões demais é achado.
**Como consertar:** 2FA por aplicativo ou chave física em todas; códigos de recuperação guardados fora do e-mail; tokens velhos revogados, os vivos com escopo por zona/projeto (F58) e expiração.

### F186 · Prefixo público nunca em segredo
**O risco:** `VITE_`, `NEXT_PUBLIC_`, `EXPO_PUBLIC_`, `PUBLIC_` e `REACT_APP_` existem para mandar a variável ao **navegador**. Uma IA que "resolve" um erro de variável indefinida acrescentando o prefixo publica o segredo.
**Como provar:** liste toda variável com prefixo público no código e nos `.env*`. Cada uma é URL, chave publicável ou chave pública; nome com SECRET, SERVICE, PRIVATE, TOKEN ou PASSWORD reprova. Confira também o bundle (A3).
**Como consertar:** segredo só no ambiente do servidor (Vercel/Netlify sem o prefixo, secrets das funções). Um teste com a allowlist das variáveis públicas falha quando aparece uma nova.

## G · Infra, TLS, DNS, e-mail

### G65 · HTTPS/TLS em tudo
**Como provar:** TLS ≥ 1.2, modo Full (strict) no proxy, redirect para HTTPS sempre, HSTS no header.

### G66 · CAA e DNSSEC
**Como provar:** `dig CAA teudominio`; `dig DS teudominio` (ou o painel do registrador).
**Por quê:** o CAA limita quem pode emitir certificado para o teu domínio; o DNSSEC impede falsificar a resposta do DNS.

### G67 · E-mail autenticado
**Como provar:** SPF, DKIM e DMARC publicados; DMARC em progressão `none` → `quarantine` → `reject`, depois de semanas de relatórios limpos.

### G68 · Preview/staging separado e fora da busca
**Como provar:** o domínio de preview responde `X-Robots-Tag: noindex` e não usa dado real; o domínio de produção não tem esse header.

### G69 · Proteção de borda
**Como consertar:** WAF ligado, bloqueio geográfico do admin quando fizer sentido, saber onde fica o "modo sob ataque" **antes** de precisar.

### G70 · Recursos de "otimização" da CDN conferidos um a um
**O risco:** "ligar tudo" injeta script (100–300 ms do anti-bot), quebra JS (rocket loader) ou bloqueia integrações (anti-bot barrando o POST server-side de um parceiro).
**Como provar:** para cada recurso ligado, medir no **navegador real** (Network/Performance) com e sem.

### G182 · A borda não é contornável
**O risco:** o WAF, o rate limit e as regras da CDN protegem `meusite.com`, mas `meusite.vercel.app` (ou `*.pages.dev`, ou o IP da origem) responde igual, sem nenhuma delas.
**Como provar:** `curl -I` no domínio do provedor → redirect para o domínio protegido (ou 403), não 200. E escreva o que **não** passa pela borda por desenho (ex.: a API do Supabase, chamada direto pelo navegador): para esses, a proteção é a do próprio serviço (rate limit do Auth, RLS, limites do plano).
**Como consertar:** redirect do domínio do provedor por host (`vercel.json` com `has: host`), ou regra do firewall do provedor; origem própria aceitando só os IPs da CDN (ou Authenticated Origin Pulls).

### G183 · Cache não serve resposta privada
**O risco:** uma regra "cache everything" ou um `Cache-Control: public` numa rota autenticada entrega o extrato de um cliente para o próximo que pedir a mesma URL.
**Como provar:** nas rotas autenticadas e nas que devolvem dado financeiro, o cabeçalho de cache da CDN diz `BYPASS`/`DYNAMIC` (`cf-cache-status`, `x-vercel-cache`) e a resposta traz `Cache-Control: private, no-store`. Duas contas de teste pedindo a mesma URL recebem corpos diferentes.
**Como consertar:** `no-store` na resposta; regra de cache só para caminhos estáticos versionados (`/assets/*`).

## E, F e G · Pesquisa acadêmica 2020–2026 (acrescentados na 1.4)

### E221 · Modo debug, stack trace e erro de SQL nunca em produção
**O que checar:** produção com `NODE_ENV=production`, sem flag de debug; resposta de erro sem stack trace, SQL, caminho de arquivo nem nome de tabela; a página de erro do framework não aparece.
**Como provar:** forçar um 500 (JSON inválido, ID malformado) → só o código estável e a mensagem humana do E49.
**Fonte:** Lahouifi et al. (2025), https://link.springer.com/chapter/10.1007/978-3-031-99997-0_12

### E222 · Nada sensível servido pelo domínio
**O que checar:** nenhum destes responde 200 em produção: `/.git/`, `/.env`, `*.zip`, `*.sql`, `*.bak`, `/backup`, `/swagger`, `/graphiql`, `/api-docs`, `/server-status`, `/phpinfo`, `/storybook`. ⚠️ Num SPA, o fallback devolve 200 com o index.html para qualquer caminho: confira o conteúdo, não só o status.
**Como provar:** wordlist curta (ffuf/dirsearch) contra produção → só 404/403 (ou o HTML do app, nunca o arquivo).
**Fonte:** Auwal (2025). https://www.ajist.co/index.php/ajist/article/view/4332

### E223 · GraphQL com limites `[API]`
**O que checar:** introspection desligada em produção; limite de profundidade e de custo; batching e aliases com teto.
**Como provar:** query aninhada 15 níveis e batch de 100 operações → recusados.
**Fonte:** McFadden et al., *Wendigo* (2024). https://ieeexplore.ieee.org/abstract/document/10579536/

### E224 · Subresource Integrity em script de terceiro
**O que checar:** todo `<script>`/`<link>` de CDN de terceiro com `integrity` + `crossorigin`, ou o arquivo hospedado por você (I90).
**Como provar:** listar as tags externas do HTML → todas com `integrity`, ou nenhuma externa.
**Fonte:** Chapuis et al. (WWW 2020). https://dl.acm.org/doi/abs/10.1145/3366423.3380092

### E225 · Retry com backoff e jitter, e circuit breaker
**O que checar:** chamada a provedor externo repete só o idempotente, com backoff exponencial e jitter; depois de N falhas o circuito abre e a app degrada com aviso, em vez de empilhar requisições. O E56 cobre só o timeout.
**Como provar:** derrubar o provedor em staging (mock 503) → sem loop de retry, sem conexões presas.
**Fonte:** Sedghpour et al. (2023). https://ieeexplore.ieee.org/abstract/document/10305819/

### F226 · Pacote sugerido pela IA existe e é o certo (slopsquatting)
**O que checar:** todo pacote que a IA mandou instalar foi conferido: nome exato, repositório oficial, idade, mantenedor, downloads. ≈20% das referências de pacote em código gerado apontam para pacote inexistente, e o nome inventado vira alvo de quem o registra depois.
**Como provar:** no PR da dependência, o link do repositório e a data de criação do pacote.
**Fonte:** Spracklen et al. (apud Bhatt, 2026); Neupane et al., *Beyond Typosquatting* (USENIX Sec 2023).

### F227 · Lockfile, `npm ci` e scripts de instalação sob controle
**O que checar:** lockfile commitado; build com `npm ci`/`pnpm install --frozen-lockfile`; `postinstall` de dependência desligado (`ignore-scripts=true` no `.npmrc`) ou numa allowlist justificada.
**Como provar:** o CI falha com lockfile divergente; o `.npmrc` conferido.
**Fonte:** Duan et al. (NDSS 2021), https://arxiv.org/abs/2002.01139; caso s1ngularity/Nx (2025): postinstall malicioso roubou mais de 1.000 tokens.

### F228 · GitHub Actions endurecido
**O que checar:** `permissions: contents: read` por padrão (escrita só no job que precisa); action de terceiro fixada por SHA; nenhum `pull_request_target` rodando código do PR; título de PR e nome de branch nunca interpolados em `run:`.
**Como provar:** `zizmor` no repositório → zero achados high.
**Fonte:** Koishybayev et al. (USENIX Sec 2022): 99,8% dos workflows com escrita sem precisar. https://www.usenix.org/conference/usenixsecurity22/presentation/koishybayev

### F229 · Agente de código sem a chave de produção
**O que checar:** Claude Code, Cursor e afins trabalham com credencial de dev/staging, sem escrita em produção; "pular permissões" desligado em repositório compartilhado; hooks e configs de agente (`.cursor`, `.claude`, MCP) de repositório de terceiro são lidos ANTES de abrir o projeto com agente.
**Como provar:** o env do agente aponta para staging; comando destrutivo (`DROP`, `DELETE` sem WHERE) exige aprovação.
**Fonte:** Bhatt (2026): casos Replit e PocketOS; CVEs de configs de agente executadas antes da confirmação de confiança.

### F230 · Segredo colado em chat de IA é segredo vazado
**O que checar:** chave, token ou senha que passou por conversa com IA, ticket ou chat da equipe é tratado como exposto e rotacionado.
**Como provar:** registro de rotação com data para cada segredo que já passou por chat.
**Fonte:** Bhatt (2026), caso Moltbook: chaves de terceiros expostas nas mensagens.

### F231 · Container e infraestrutura como código `[SELF]`
**O que checar:** imagem base mínima e atualizada; processo não-root; imagem escaneada (Trivy/Grype); Terraform e manifests K8s com scanner (checkov/tfsec/kube-linter) e limite de recurso.
**Como provar:** `trivy image` sem CRITICAL; `whoami` no container ≠ root.
**Fonte:** Wist et al. (2021), https://link.springer.com/chapter/10.1007/978-3-030-71017-0_22; Rahman et al. (TOSEM 2023).

### G232 · Subdomain takeover
**O que checar:** nenhum registro DNS (CNAME/A) aponta para serviço que você apagou (projeto Vercel/Netlify, bucket, Heroku). Quem recriar o recurso assume o subdomínio e herda cookies do domínio pai.
**Como provar:** listar todos os registros DNS e abrir cada subdomínio → nenhum "project not found", "NoSuchBucket" ou similar.
**Fonte:** Squarcina et al. (USENIX Sec 2021). https://www.usenix.org/conference/usenixsecurity21/presentation/squarcina

### G233 · Painéis de ferramentas de terceiros fechados
**O que checar:** n8n, pgAdmin, Grafana, Metabase, Supabase Studio self-hosted, Portainer e afins fora da internet pública, ou atrás de SSO/VPN, nunca com senha padrão.
**Como provar:** varrer subdomínios e portas abertas → nenhum painel responde sem autenticação forte.
**Túneis de dev:** ngrok, LocalXpose e cloudflared expõem o serviço local na internet com URL pública — comum em tutorial de chatbot e teste de webhook. Um túnel esquecido aberto apontando para um Node-RED ou painel local sem senha é a mesma porta aberta. Pergunte à equipe que túneis usa e quando fecham.
**Fonte:** Ye et al., *Exposed by default* (2024). https://ieeexplore.ieee.org/abstract/document/10758308/

### G234 · Bucket privado por padrão, sem listagem e com URL assinada `[UP]`
**O que checar:** bucket de arquivo de usuário privado e sem listagem; acesso por URL assinada de expiração curta; só o de fato público (avatar) em bucket público separado. O P160 é a cota; este é a visibilidade.
**Como provar:** listagem sem credencial (ou com a chave anon) → vazia ou negada; URL assinada de 1 h morre em 1 h.
**Fonte:** Cable et al., *Stratosphere* (2021). https://dl.acm.org/doi/abs/10.1145/3471621.3473500

### G235 · `security.txt` e canal de divulgação responsável
**O que checar:** `/.well-known/security.txt` com contato e política, e um e-mail de segurança que alguém lê. ⚠️ No SPA, sirva como arquivo estático de verdade (`text/plain`), não o fallback do app.
**Como provar:** `curl` → 200 em `text/plain`; um e-mail de teste é respondido.
**Fonte:** Walshe & Simpson (2022). https://www.sciencedirect.com/science/article/pii/S0167404822003285

## E e F · Pesquisa por tecnologia da stack (acrescentados na 1.5)

### E252 · Cada endpoint aceita só o content-type que usa
**O que checar:** endpoint que recebe JSON recusa `multipart/form-data` e `application/x-www-form-urlencoded` com 415, sem fallback de parser — é o desvio de parsing que engana o WAF (ele lê o corpo de um jeito, o framework de outro).
**Como provar:** reenviar o mesmo payload como multipart e como urlencoded → 415 nos dois.
**Fonte:** [artigo] Akhavani et al., *WAFFLED* (ACSAC 2025; preprint arXiv:2503.10846): 1.207 desvios confirmados em 5 WAFs, e mais de 90% dos sites aceitavam os dois formatos sem distinção. https://arxiv.org/abs/2503.10846

### E253 · Header de identidade vindo do cliente é descartado no proxy
**O que checar:** o proxy/Worker na frente da origem **sobrescreve** (não repassa) os headers em que a origem confia: `X-Forwarded-For`, `X-Real-IP`, `X-User-*`, `X-Tenant`, `X-Internal-*`, `CF-Connecting-IP` vindos do cliente; e remove headers internos da resposta.
**Como provar:** mandar `X-User-Id: admin` e `X-Forwarded-For: 127.0.0.1` → o log da origem mostra o IP real e nenhum header forjado.
**Fonte:** [doc oficial] Cloudflare Workers, security headers: https://developers.cloudflare.com/workers/examples/security-headers/ (o mesmo mecanismo do A190, aplicado a identidade).

### E254 · Rota que desliga a autenticação da plataforma tem autenticação própria
**O que checar:** toda função com o auth da plataforma desligado (ex.: `verify_jwt = false`) verifica sozinha assinatura, segredo ou JWT **antes** de qualquer efeito; a lista dessas rotas é revisada a cada release.
**Como provar:** grep da lista (`verify_jwt = false`) e, para cada uma, uma chamada sem a credencial própria → **nenhum efeito**. A resposta certa varia por protocolo (401, 403, ou 2xx que descarta, como alguns webhooks exigem): o que se prova é que nada mudou no sistema.
**Fonte:** [doc oficial] Supabase, *Securing Edge Functions*: https://supabase.com/docs/guides/functions/auth

### F249 · Segredo do cofre não vira texto legível no caminho
**O que checar:** segredo lido do cofre para chamar HTTP de dentro do banco não fica legível em `net.http_request_queue.headers`, no comando de `cron.job`, em `cron.job_run_details` nem no log de statements — e os roles da API **não leem** essas tabelas.
**Como provar:** `has_table_privilege('authenticated','net.http_request_queue','select')` → false; `select command from cron.job` → nenhum token em claro.
**Fonte:** [doc oficial] Supabase KB (o valor decifrado vai para a coluna `headers` da fila do pg_net): https://supabase.com/kb/troubleshooting/database-roles-can-read-request-headers-queued-by-pg_net

### F255 · Runtime com permissão fina `[SELF]`
**O que checar:** onde você controla as flags do Deno (ou Node com `--permission`): sem `-A`/`--allow-all`, `--allow-run`, `--allow-ffi`; `--allow-read`/`--allow-write` restritos a caminhos, sem symlink para fora. Em edge gerenciada, isso é do provedor.
**Como provar:** o comando de start não tem `-A`; `find <pasta-permitida> -type l` não aponta para fora.
**Fonte:** [artigo] AlHamdan & Staicu, *Welcome to Jurassic Park: Security Risks in Deno* (NDSS 2025): https://www.ndss-symposium.org/wp-content/uploads/2025-284-paper.pdf

### F256 · Quarentena de dependência nova (cooldown)
**O que checar:** o gerenciador não instala versão publicada há menos de 1 dia (`minimumReleaseAge` no pnpm, `min-release-age` no npm); exceções listadas e justificadas. Os grandes ataques de 2025 (debug/chalk, Shai-Hulud) foram removidos do registro em horas.
**Como provar:** `pnpm-workspace.yaml` com `minimumReleaseAge`; instalar uma versão publicada hoje → bloqueado.
**Fonte:** [doc oficial] pnpm, *Mitigating supply chain attacks*: https://pnpm.io/supply-chain-security
**Diferença do F227:** o F227 é lockfile e scripts; este é a janela de quarentena.
