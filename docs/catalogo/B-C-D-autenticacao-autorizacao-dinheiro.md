# B · Autenticação e sessão · C · Autorização e dados · D · Dinheiro

## B · Autenticação e sessão

### B21 · Senha com hash forte
**O risco:** senha em texto ou com hash fraco (MD5/SHA1 sem salt) vaza inteira num dump.
**Como provar:** o schema não tem coluna de senha própria, e a documentação do provedor de auth, citada no relatório, diz o algoritmo (bcrypt/argon2).
**Limites da prova:** o hash interno do provedor não se vê de fora; o que se prova é que **você** não guarda senha.
**Como consertar:** use o auth do provedor (Supabase, Auth0, Clerk…) em vez de inventar.

### B22 · MFA disponível; admin exige MFA
**O risco:** senha vazada = conta tomada. No admin, isso significa o sistema inteiro.
**Como provar:** ação de admin com sessão só de senha (aal1) → negada; com o segundo fator (aal2) → aceita.
**Como consertar:** a checagem de admin exige o nível de autenticação (ex.: `auth.jwt()->>'aal' = 'aal2'`) **dentro** da função ou da policy.

### B23 · Troca de senha exige a senha atual
**O risco:** sessão sequestrada (computador aberto, token roubado) vira tomada definitiva da conta.
**Como provar:** tente trocar a senha só com a sessão.
**Como consertar:** pedir a senha atual (ou reautenticação) antes da troca.

### B24 · Alerta ao dono em toda troca de senha, e-mail e MFA
**O risco:** o invasor troca a senha e o dono só descobre dias depois.
**Como provar:** troque a senha de uma conta de teste e cronometre o e-mail de aviso.
**Como consertar:** aviso por canal fora da sessão (e-mail), não desligável. Sem hook nativo, use uma varredura por fingerprint (`docs/03-padroes-tecnicos.md` §5.3).

### B25 · Expiração de sessão
**O risco:** token que vale para sempre.
**Como provar:** veja as configurações (access token ~1 h, rotação de refresh token com detecção de reuso ligada).
**Como consertar:** configure e **escreva** a política (quanto dura, quando expira).

### B26 · Limites do provedor de auth configurados
**O risco:** os limites padrão ficam frouxos demais ou apertados demais para o teu caso.
**Como provar:** leia o painel de rate limit do auth (envio de e-mail, verificação, signup, refresh).
**Como consertar:** ajuste ao teu volume. Cuidado com o teto **global** de e-mail (veja Q164).

### B27 · Verificação de e-mail antes de ação sensível
**O risco:** cadastro com e-mail de outra pessoa.
**Como provar:** crie a conta sem confirmar e tente sacar, publicar ou convidar.
**Como consertar:** bloquear ação sensível até a confirmação.

### B28 · Conta de teste nunca é admin em produção
**O risco:** credencial de teste (usada por automação, às vezes vazada no git) com o maior poder do sistema.
**Como provar:** `select count(*) from profiles where role = 'admin'` e confira quem é cada um.
**Como consertar:** testes rodam num banco próprio (stack local); conta de teste em produção, se existir, é usuário comum. Veja a lição de campo do e2e.

### B187 · Token e dado pessoal no armazenamento do navegador
**O risco:** tudo em `localStorage`/`sessionStorage` é legível por qualquer script da página. Um XSS (ou uma extensão maliciosa) leva o token de sessão e o dado pessoal guardado ali.
**Como provar:** DevTools → Application → Local Storage e Session Storage: liste cada chave e o que ela guarda. Nenhuma pode ter CPF, telefone, endereço ou segredo. Se o token de sessão estiver ali, confira os controles que tornam isso aceitável: CSP (E55), expiração curta do JWT e rotação com detecção de reuso do refresh token.
**Como consertar:** em SPA sem backend próprio, token em web storage é o padrão (Supabase, Firebase): prefira `sessionStorage`, deixe "lembrar de mim" opcional e ponha CSP. Com backend próprio, cookie `HttpOnly` (B188). Dado pessoal fica no servidor e é buscado quando precisa.
⚠️ `sessionStorage` reduz a **persistência**, não é defesa contra XSS: enquanto a página está aberta, qualquer script nela lê o token. Documente a escolha como trade-off com controles compensatórios (CSP, JWT curto, rotação com detecção de reuso) — nunca como equivalente ao cookie `HttpOnly`.
**Limites da prova:** a lista de chaves de hoje não impede uma chave nova amanhã; um teste que falha com chave fora da allowlist fecha isso.

### B188 · Cookie de sessão HttpOnly + Secure + SameSite
**Como provar:** DevTools → Application → Cookies: o cookie de sessão tem HttpOnly (o JavaScript não lê), Secure (só HTTPS) e SameSite (A16). `document.cookie` no console não mostra o token.
**Como consertar:** configure os três atributos no servidor que emite o cookie. Se a autenticação for 100% por header (Bearer), o ponto é N/A, e você escreve por quê.

## C · Autorização e dados

### C29 · RLS ligado em toda tabela
**O risco:** tabela nova nasce aberta para a chave pública.
**Como provar:** `select relname from pg_class … where not relrowsecurity` (query em `docs/03`).
**Como consertar:** RLS em toda tabela; sem policy = deny total, **documentado** com `comment on table`.
**Limites da prova:** "RLS ligada" não prova isolamento. Só marque ✅ depois de uma chamada autenticada, com dois usuários de teste, mostrar o acesso permitido aos próprios dados e negado aos do outro (A2, A15).
**Canal lateral:** para dado muito sensível filtrado por chave não única, o TEMPO da consulta vaza se um valor existe e quantas vezes aparece (acerto de 99,77% na mesma zona e 99,63% em zona remota, medido na AWS — Dar et al., SIGMOD 2023, https://www.cs.tau.ac.il/~mad/publications/sigmod2023-rls.pdf); nesse caso, prefira chave única ou isolamento.

### C30 · `SECURITY DEFINER` com `search_path` fixo
**O risco:** função privilegiada que pode ser enganada por um schema malicioso.
**Como provar:** `proconfig` de cada função definer contém `search_path=…`.
**Como consertar:** `set search_path to 'public'` (ou o schema certo) em toda definer.

### C31 · Quem pode EXECUTE em cada função
**O risco:** os advisors costumam olhar só as funções definer; uma função INVOKER executável por `anon` passa batida.
**Como provar:** query de `has_function_privilege` para anon **e** authenticated em todas as funções (`docs/03`).
**Como consertar:** `revoke all … from public, anon` em tudo que não é superfície pública declarada; a lista das públicas vira baseline no CI.

### C32 · Função chamável ≠ autorizada
**O risco:** a função pode ser chamada por qualquer usuário logado e não confere se ele é o dono do recurso.
**Como provar:** leia o corpo (`prosrc`) e chame com o recurso de outra conta.
**Como consertar:** primeira linha da função: confere dono ou admin+MFA.

### C33 · Menor privilégio
**O risco:** admins demais, tokens com escopo total, grants esquecidos.
**Como provar:** conte os admins; liste escopos de tokens e chaves; liste grants por papel.
**Como consertar:** o mínimo de admins (idealmente 1–2 pessoas reais), escopo mínimo por credencial, revogar grants órfãos.

### C34 · Toda ação de admin registrada
**O risco:** admin (ou invasor com a conta dele) muda algo e não sobra rastro.
**Como provar:** pegue 5 ações recentes de admin e confira no log: ator real, alvo, antes e depois.
**Como consertar:** trilha gravada **pela função** que executa a ação, com o `auth.uid()` real.

### C35 · Privacidade por coluna
**O risco:** a RLS libera a linha inteira quando só uma parte deveria ser vista (ex.: e-mail do cliente para outro cliente).
**Como provar:** leia com o papel do usuário e veja quais colunas voltam.
**Como consertar:** grant por coluna ou view mascarada.

### C36 · Trilha de auditoria imutável e sem PII
**O risco:** o invasor apaga o próprio rastro; ou o log vira mais um lugar de vazamento.
**Como provar:** tente UPDATE/DELETE na tabela de log (negado) e amostre 20 linhas procurando dado pessoal.
**Como consertar:** trigger que nega UPDATE/DELETE, ou sem grant; log de IDs e contagens, não de nomes e documentos.

### C180 · Superfície exposta da API inventariada
**O risco:** RLS nas tabelas não cobre o resto do que a chave pública alcança: outros schemas expostos, views sem `security_invoker`, a API GraphQL e funções de extensão. No Supabase, `net.http_post` (pg_net) executável por `anon` vira SSRF e spam a partir do teu banco se o schema `net` for exposto.
**Como provar:** liste os schemas expostos (configuração da API) e peça cada outro com o cabeçalho `Accept-Profile: <schema>` usando a chave pública → recusado. `select has_function_privilege('anon', p.oid, 'EXECUTE') from pg_proc p` nos schemas de extensão → false, ou justificado por escrito. Views: `reloptions` com `security_invoker=true` ou sem grant para `anon`/`authenticated`.
**Como consertar:** exponha só `public` (e o que for necessário); `revoke execute` das funções de extensão para `anon`/`authenticated` depois de medir quem as chama; GraphQL desligado se não for usado.
**Fontes:** [Securing your API](https://supabase.com/docs/guides/api/securing-your-api) · [Database Linter](https://supabase.com/docs/guides/database/database-linter).

### C181 · Claim editável pelo usuário nunca decide permissão
**O risco:** a policy confere `auth.jwt() -> 'user_metadata' ->> 'role'`, e o próprio usuário muda o metadata com `updateUser` e vira admin ou troca de tenant.
**Como provar:** grep em policies e funções por `user_metadata`/`raw_user_meta_data`; onde aparecer, prove que o valor não decide permissão. Como usuário de teste, altere o próprio metadata → nenhuma permissão muda.
**Como consertar:** papel, tenant e plano em `app_metadata` (só o servidor escreve) ou em tabela própria com RLS.

## D · Dinheiro `[PAG]`

### D37 · Livro-razão append-only
**Como provar:** UPDATE e DELETE em `ledger`/`wallet_transactions` → negados.
**Como consertar:** trigger que nega alteração; correção é lançamento novo (estorno), nunca edição.

### D38 · Lock contra corrida em saldo e saque
**O risco:** dois saques simultâneos passam pela checagem de saldo.
**Como provar:** dispare 10 saques paralelos maiores que o saldo/10.
**Como consertar:** `select … for update` na carteira, dentro da transação.

### D39 · CHECKs de sinal e composição
**Como provar:** insira débito positivo, crédito negativo, saque com taxa que não fecha → recusados.
**Como consertar:** `CHECK` no banco, não só validação no código.

### D40 · Idempotência de crédito
**O risco:** o provedor reenvia o webhook e o saldo é creditado duas vezes.
**Como provar:** reenvie o mesmo evento 3 vezes → 1 crédito.
**Como consertar:** `unique` no ID do evento/pagamento do provedor.

### D41 · Webhook é gatilho, não autoridade
**Como provar:** webhook com assinatura válida mas pagamento inexistente (ou em outro status) no provedor → nada creditado.
**Como consertar:** ao receber "pago", consultar o provedor (getPayment) e creditar só o que a consulta confirmar.

### D42 · Cobrança de teste nunca vira dinheiro
**Como provar:** marque uma cobrança de teste como paga → a função de crédito recusa.
**Como consertar:** flag `is_test` recusada **no banco**.

### D43 · Idempotency-Key em POST com efeito financeiro
**Como provar:** repita o POST com a mesma chave → mesma resposta, sem segundo efeito.
**Como consertar:** tabela de idempotência com a resposta original e expiração.

### D44 · Número de cartão (PAN) nunca aceito nem guardado
**O risco:** guardar cartão te coloca no escopo do PCI DSS (auditoria cara) e vira o maior alvo do banco.
**Como provar:** mande um número válido pelo algoritmo de Luhn em qualquer campo de qualquer rota → 422; varra o banco inteiro com Luhn → zero.
**Como consertar:** tokenização no provedor; recusar o padrão no corpo cru antes do parse.

### D45 · Reconciliação interna
**Como provar:** saldo exibido = soma do razão, para todas as carteiras.
**Como consertar:** job diário que compara e alerta divergência.

## D · Dinheiro: ciclo de vida financeiro (acrescentados na 1.1)

> Para gateway, marketplace ou qualquer app que movimenta dinheiro de terceiros. Veja também o [pacote de pagamentos](../pacotes/pagamentos.md).

### D170 · Máquina de estados no banco
**O risco:** um evento atrasado do provedor ("expirou") chega depois do "pago" e a cobrança volta a um estado indevido; ou um job interno, rodando como service_role, pula etapas.
**Como provar:** escreva a lista de transições válidas de cada entidade (cobrança, saque, estorno, contestação). Como **service_role**, tente cada transição proibida (pago → expirado, falho → pago, saque pago → pendente) → recusada.
**Como consertar:** gatilho `before update` que recusa transição fora da lista para **todos os papéis**; estado terminal não muda. Guarda que só vale para o usuário logado não conta.
**Limites da prova:** só cobre as entidades com gatilho; liste as que ficaram sem.

### D171 · Eventos duplicados, atrasados e fora de ordem
**O risco:** a ordem de chegada dos webhooks decide o saldo.
**Como provar:** num ambiente de teste, reenvie os eventos de uma mesma cobrança em ordens trocadas (estorno antes de pago, expirado depois de pago, o mesmo evento 3×). Estado final e razão iguais aos da ordem certa.
**Como consertar:** D170 + idempotência por evento (D40) + consulta ativa ao provedor (D41) na hora de decidir.

### D172 · Estorno e reembolso, total e parcial
**Como provar:** estorne mais que o pago → recusado; dois parciais que somam mais que o total → o segundo recusado; repita a mesma requisição → um efeito só; status, razão e resposta da API concordam.
**Como consertar:** CHECK/lock na soma dos estornos por cobrança; Idempotency-Key (D43). N/A se o produto não estorna (com o grep que mostra).

### D173 · Reconciliação externa
**O risco:** o banco diz uma coisa, o provedor liquidou outra, e ninguém percebe até o contador perguntar.
**Como provar:** um job (ou relatório) compara, por dia, o que o sistema registrou com o que o provedor liquidou (extrato, relatório de liquidação ou saldo do recebedor). Force uma divergência em teste → alerta com dono.
**Como consertar:** job diário + tabela de divergências com quem resolveu e como. D45 é a irmã interna (saldo × razão).

### D174 · Provedor lento, fora ou ambíguo
**O risco:** timeout depois de o provedor ter aceitado; a nova tentativa cria a segunda cobrança ou o segundo saque.
**Como provar:** simule timeout/5xx **após** o aceite (mock no adapter). A nova tentativa usa a mesma Idempotency-Key no provedor e consulta antes de refazer → um efeito só.
**Como consertar:** chave de idempotência determinística (id interno + impressão do pedido); estado "aguardando confirmação" em vez de "falhou" quando a resposta é ambígua; reconciliação (D173) fecha o que sobrar.

### D175 · Ação administrativa de alto impacto `[ADM]`
**Como provar:** saque manual, ajuste de saldo e troca de conta bancária/recebedor exigem aal2, deixam trilha com antes/depois e pedem confirmação explícita. Com mais de um operador: dupla aprovação.
**Como consertar:** com um operador só, dupla aprovação é N/A; compense com alerta ao dono por canal fora da sessão em cada ação.

### D176 · Escopo PCI escrito
**Como provar:** existe uma página dizendo o que passa pelos teus sistemas, o que fica no provedor, o que é tokenizado e qual questionário (SAQ) o provedor indica para o teu caso.
**Como consertar:** escreva-a com o provedor/adquirente. Ferramenta de código não decide escopo nem conformidade PCI.

## B e C · Pesquisa acadêmica 2020–2026 (acrescentados na 1.4)

### B210 · Pre-hijacking de conta
**O que checar:** conta criada com senha só é usável depois de verificar o e-mail; login social com o mesmo e-mail não mescla automaticamente numa conta de senha não verificada; troca de e-mail pendente cai no reset; contas não verificadas expiram em N dias.
**Como provar:** cadastrar com senha o e-mail da vítima, sem verificar; ela entra com Google → o atacante não continua com acesso.
**Fonte:** Sudhodanan & Paverd (USENIX Sec 2022): 35 de 75 serviços vulneráveis. https://www.usenix.org/conference/usenixsecurity22/presentation/sudhodanan

### B211 · Reset, troca de senha e MFA novo derrubam as outras sessões
**O que checar:** as três ações revogam todos os refresh tokens das outras sessões; sessão criada antes de ativar o MFA deixa de valer.
**Como provar:** logar em dois navegadores, resetar a senha no primeiro → o segundo cai na próxima chamada.
**Fonte:** [artigo] Sudhodanan & Paverd (USENIX Sec 2022) e Innocenti et al. (2021), https://link.springer.com/chapter/10.1007/978-3-030-80825-9_1, sustentam o risco no reset; a revogação nas três ações é prática recomendada de gestão de sessão.

### B212 · Link de reset bem feito
**O que checar:** uso único, expiração curta; o token não vaza por `Referer` (página com `Referrer-Policy: no-referrer` e sem script de terceiro) nem por analytics; resposta idêntica para e-mail existente e inexistente.
**Como provar:** usar o link 2× (a 2ª falha); Network aberto na página de reset → o token não sai para outro domínio.
**Fonte:** Innocenti et al., *You've got (a reset) mail* (2021).

### B213 · Senha vazada bloqueada, credential stuffing detectado
**O que checar:** cadastro e troca de senha recusam senha que já apareceu em vazamento (HIBP ou a proteção do provedor); alerta quando muitos logins chegam de muitos IPs para muitas contas.
**Como provar:** cadastrar `Password123!` → recusado.
**Fonte:** Ba et al. (2021), https://ieeexplore.ieee.org/abstract/document/9799087/; Wang & Reiter (USENIX Sec 2020).

### B214 · MFA que não dá para pular
**O que checar:** rota sensível confere NO SERVIDOR que a sessão passou pelo 2º fator (ex.: `aal2`), não só que está logada; "lembrar este dispositivo" tem prazo e revogação; desligar o MFA exige o próprio MFA.
**Como provar:** logar só com a senha numa conta com MFA e chamar direto uma API sensível → recusada.
**Fonte:** [artigo] Ang, Chekole & Zhou, *Unveiling the Covert Vulnerabilities in Multi-Factor Authentication Protocols* (ACM Computing Surveys, 2025; preprint arXiv:2407.20459): protocolos de MFA têm vulnerabilidades sistemáticas além do fator em si.

### B215 · SMS como fator e SMS pumping
**O que checar:** admin não usa SMS como 2º fator (TOTP ou passkey, por causa de SIM swap); envio de SMS com allowlist de país/prefixo e teto de custo diário. Diferente do Q164, que é frequência.
**Como provar:** pedir código para número de país fora do público → recusado.
**Fonte:** [artigo] Lee et al. (SOUPS 2020), https://www.usenix.org/conference/soups2020/presentation/lee, sustenta o risco de SIM swap. A parte de *SMS pumping* (allowlist de país e teto de custo) é prática de indústria, sem fonte acadêmica conferida.

### B216 · JWT verificado direito
**O que checar:** se a app verifica JWT por conta própria, o algoritmo é fixo (nada de `none` nem HS256↔RS256), `exp`, `iss` e `aud` conferidos, segredo HS256 longo e aleatório.
**Como provar:** token com `alg: none`, outro assinado por outra chave e outro expirado → os três recusados.
**Fonte:** Yang et al., *Token Time Bomb* (NDSS 2026): 31 vulnerabilidades em 17 bibliotecas. https://jesse-yang.com/papers/NDSS26-JWT.pdf

### B217 · OAuth e SSO configurados
**O que checar:** `redirect_uri` cadastrada de forma exata (sem curinga), fluxo com `state` e PKCE, nenhum token ou código em página com script de terceiro.
**Como provar:** trocar a `redirect_uri` por subcaminho ou subdomínio → o provedor recusa.
**Fonte:** Sadqi et al. (2020), https://dl.acm.org/doi/abs/10.1145/3386723.3387888; Ghasemisharif et al. (S&P 2022).

### B218 · Recurso do provedor de auth que você não usa está desligado
**O que checar:** cadastro público desligado em app por convite; login anônimo, magic link, OTP e provedores sociais desligados se não fazem parte do produto. Endpoint sem botão na tela continua aberto na API.
**Como provar:** chamar direto o endpoint (ex.: `POST /auth/v1/signup`) num app por convite → recusado.
**Fonte:** Bhatt (2026): endpoints de cadastro e OTP não documentados contornaram o fluxo normal (caso Base44).

### B219 · Aleatoriedade criptográfica em token, código e senha temporária
**O que checar:** nenhum token, convite, OTP ou senha temporária vem de `Math.random()` ou timestamp; use `crypto.randomUUID()`, `crypto.getRandomValues()` ou `gen_random_uuid()`.
**Como provar:** `grep -rn "Math.random" src/` → nada em contexto de segurança.
**Fonte:** Fu et al. (TOSEM 2025), sobre fraquezas recorrentes em código gerado por IA; Bhatt (2026).

### C220 · Feature flag e recurso de plano checados no servidor
**O que checar:** recurso pago, beta ou de outro plano é liberado pelo servidor — esconder o botão não basta; a flag vem de fonte que o cliente não edita.
**Como provar:** chamar a API do recurso pro com conta free → recusado.
**Fonte:** Al Omari & Alshanty (2026). https://www.etasr.com/index.php/ETASR/article/view/15014

## B, C e D · Pesquisa por tecnologia da stack (acrescentados na 1.5)

### B257 · Link com token fora do rastreio de clique e dos scanners de e-mail
**O que checar:** e-mails com token (reset, magic link, convite, confirmação) saem **sem click tracking** do provedor de e-mail — o rastreio reescreve o link e faz o token passar pelo domínio de rastreio. O token só é consumido depois de ação explícita na página (POST, ou token no fragmento `#`): scanners corporativos "clicam" antes da pessoa.
**Como provar:** enviar um reset para você mesmo → o `href` do HTML aponta direto para o teu domínio; um GET no link não consome o token.
**Fonte:** [relato de indústria] discussão de usuário na comunidade do Supabase, #41618 (magic links consumidos por scanners; a solução proposta é o token no fragmento, atrás de um clique): https://github.com/orgs/supabase/discussions/41618 · [doc oficial] Piano/Mandrill (links de reset passando pela URL de rastreio): https://docs.piano.io/en/subscriptions/how-to-disable-mandrill-tracking-on-password-reset-emails
**Diferença do B212:** o B212 é uso único, prazo e Referer; este é o caminho até a página.

### B258 · Recuperação de MFA que não rebaixa a segurança
**O que checar:** perder o MFA não se resolve só com acesso ao e-mail; o suporte segue roteiro escrito e igual ao documentado; códigos de recuperação gerados na ativação, mostrados uma vez, de uso único; admin não aprova o reset da própria conta; nada de "desligar o MFA sozinho depois de N dias".
**Como provar:** simular a perda numa conta de teste pelo fluxo público → só os códigos de recuperação ou o roteiro forte devolvem o acesso.
**Fonte:** [artigo] Amft et al. (preprint; Klivan et al. na versão da CCS '23), *"We've Disabled MFA for You"*: de 1.303 sites avaliados, nas contas que os autores conseguiram recuperar, o acesso ao e-mail bastou em 26 casos (70,27%), e 12,68% dos sites devolveram o acesso mesmo dizendo que não o fariam. https://arxiv.org/abs/2306.09708

### B259 · Código TOTP de uso único dentro da janela
**O que checar:** o mesmo código não é aceito duas vezes, nem dentro dos 30 s; tolerância de relógio ≤ ±1 passo; o segredo TOTP fica cifrado no servidor. Vale também quando o MFA é do provedor: o teste prova o comportamento.
**Como provar:** usar o mesmo código em duas tentativas seguidas → a segunda falha.
**Fonte:** [artigo] *Time Is on My Side: Forward-Replay Attacks to TOTP* (SocialSec 2023).

### B260 · Servidor OAuth próprio endurecido `[API]` `[IA]`
**O que checar:** quando **você** é o authorization server (ex.: conectores MCP): PKCE obrigatório e só `S256` (recusa sem `code_challenge` e com `plain`); registro dinâmico de cliente (DCR) sem `redirect_uri` arbitrário de registrante anônimo; a tela de consentimento mostra o `redirect_uri` exato; código de autorização de uso único e curto; `state` opaco; token com audiência e recurso (RFC 8707).
**Como provar:** 4 requisições — sem `code_challenge`, com `plain`, DCR com `redirect_uri` de atacante, o mesmo código trocado 2× → todas recusadas.
**Fonte:** [artigo] *A First Measurement Study on Authentication Security in Real-World Remote MCP Servers* (2026): 40,6% dos servidores expõem ferramentas sem autenticação e 96,6% dos testados com DCR tinham falhas. https://arxiv.org/abs/2605.22333 · [norma] RFC 9700, OAuth 2.0 Security BCP: https://datatracker.ietf.org/doc/rfc9700/
**Diferença do B217:** o B217 é a app como **cliente**; este é a app como **servidor**.

### B261 · Resultado de KYC só vale vindo do servidor
**O que checar:** a aprovação de identidade muda o estado da conta só por webhook assinado ou consulta servidor-a-servidor, nunca pelo retorno do navegador; o fornecedor declara detecção de *injection attack* (câmera virtual, deepfake em tempo real), não só liveness.
**Como provar:** forçar no navegador o redirect de "aprovado" sem concluir o KYC → a conta continua pendente; registro da resposta do fornecedor sobre detecção de injeção.
**Fonte:** [relatório] WEF, *Unmasking Cybercrime* (2026); MITRE ATLAS (face swap injetado em KYC móvel).

### C246 · Data API com teto de linhas e sem mapa público `[API]`
**O que checar:** teto de linhas por resposta (`max_rows`); agregações desligadas se não usadas; a especificação OpenAPI automática não visível com a chave pública; erro ao cliente em modo mínimo; o exposto vive num schema próprio.
**Como provar:** `GET /rest/v1/<tabela>` sem `limit` → no máximo N linhas; `GET /rest/v1/` com `Accept: application/openapi+json` e a chave pública → não lista as tabelas.
**Fonte:** [doc oficial] Configuração do PostgREST: https://docs.postgrest.org/en/stable/references/configuration.html · Supabase Security Retro 2025: https://supabase.com/blog/supabase-security-2025-retro

### C247 · UPDATE e DELETE sem filtro barrados na API
**O que checar:** a API automática recusa `PATCH` e `DELETE` sem filtro (extensão `safeupdate`, ou `Prefer: max-affected` com teto) — com grant de DELETE, uma requisição sem filtro apaga tudo que a RLS permitir.
**Como provar:** `DELETE /rest/v1/<tabela>` sem query string, por quem pode apagar as próprias linhas → erro, em vez de apagar todas.
**Fonte:** [doc oficial] *Hardening PostgREST*: https://postgrest.org/en/v10/admin.html

### C248 · Funções de rede do banco fora do alcance da chave pública (SSRF via RPC)
**O que checar:** `anon` e `authenticated` sem `EXECUTE` em `net.http_get`, `net.http_post`, `http(...)` nem em função sua que recebe URL e as chama. ⚠️ Upgrade de major pode **reconceder** o EXECUTE: re-meça depois de todo upgrade (e ponha na vigia).
**Como provar:** `select has_function_privilege('anon','net.http_post(text,jsonb,jsonb,integer)','execute')` → false; chamar via `/rpc/` uma função que busca URL com `http://169.254.169.254/` → recusado.
**Fonte:** [doc oficial] Supabase KB (revoke de `pg_net` desfeito em upgrade): https://supabase.com/kb/troubleshooting/revoking-access-to-pg_net-objects-has-no-effect · [relato] SSRF via extensão `http` por RPC: https://github.com/orgs/supabase/discussions/38690
**Nota:** amarre a prova à versão real do PostgREST/pg_net do projeto (assinaturas de função mudam entre versões); a chamada ativa com URL interna roda só em staging autorizado.

### C250 · Cofre de segredos ilegível pelos roles da API
**O que checar:** nenhum role de API lê `vault.secrets` nem `vault.decrypted_secrets`; segredo só sai por função `SECURITY DEFINER` com EXECUTE restrito ao serviço.
**Como provar:** `select has_table_privilege('authenticated','vault.decrypted_secrets','select')` → false.
**Fonte:** [doc oficial] Supabase Vault: https://supabase.com/docs/guides/database/vault

### D262 · Saque de conta nova com carência, limites e titularidade
**O que checar:** recebedor novo tem carência antes do 1º saque e teto por janela que cresce com o histórico; a conta de destino está no **mesmo CPF/CNPJ** do KYC; trocar a conta de saque exige MFA e reinicia a carência.
**Como provar:** conta recém-aprovada tenta sacar acima do teto no dia 1 → recusado; conta de saque de outro titular → recusada.
**Fonte:** [artigo] Pizzolato et al., *Metodologias de Fraude Aplicadas ao Pix no Brasil* (SBC 2025): https://sol.sbc.org.br/index.php/errc/article/download/39199/38971 · [regulador] FCA, revisões sobre contas laranja.

### D263 · Cartão capturado em iframe do PSP — ou página monitorada
**O que checar:** os campos de cartão rodam num **iframe** servido pelo PSP (escopo SAQ A). Se o SDK monta os campos no **teu** DOM, o escopo é SAQ A-EP: inventário de scripts com justificativa e integridade de cada um (PCI 6.4.3) + detecção de mudança em scripts e headers (11.6.1) — obrigatórios desde 31/03/2025.
**Como provar:** DevTools → Elements: os `<input>` de cartão estão dentro de `<iframe>` de domínio do PSP? Senão, a lista de scripts justificada + o alerta de mudança funcionando.
**Fonte:** [norma] PCI SSC FAQ 1292: https://www.pcisecuritystandards.org/faqs/1292/
**Diferença:** D44 é não tocar no PAN; D176 é o escopo escrito; este é o controle técnico que decide o escopo.

### D264 · QR Pix só dinâmico, gerado no servidor, com o nome do recebedor `[BR]`
**O que checar:** o QR/copia-e-cola vem do servidor (cobrança com txid, valor e expiração), nunca montado ou editável no cliente; a tela mostra o nome do recebedor que aparecerá no banco do pagador.
**Como provar:** alterar o payload do QR no DevTools e pagar em sandbox → a cobrança original não é dada como paga.
**Fonte:** [artigo] Pizzolato et al. (SBC 2025): "QR Code adulterado" entre as 15 metodologias de fraude contra o Pix.
