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
