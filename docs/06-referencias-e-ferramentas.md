# Referências e ferramentas

> As fontes dos pontos 190–269 estão citadas **ponto a ponto** no [catálogo detalhado](02-catalogo.md), cada uma marcada por tipo ([artigo], [norma], [doc oficial], [relato de indústria]) e consultada em 02/12/2026. O registro completo — 124 fontes com limitações, correções e as afirmações que ficaram sem fonte — está em [fontes/fontes-190-269.md](fontes/fontes-190-269.md), e o protocolo em [07-metodologia-das-fontes.md](07-metodologia-das-fontes.md). Uma fonte sustenta que o RISCO existe e importa; ela não transforma a recomendação em obrigação universal — o perfil do software e o dono decidem.

> Parte do [Pente-fino Vibecoder](../README.md). Este mapa é de **referência e cobertura parcial**: ele ajuda a achar o que falta, mas não transforma o pente-fino numa certificação OWASP nem o contrário.

## 1. Mapa para o OWASP (por bloco, parcial)

| Bloco | OWASP ASVS 5.0 (capítulos) | OWASP API Security Top 10 (2023) |
|---|---|---|
| **A** · Ataques | V1 Encoding and Sanitization, V2 Validation and Business Logic, V3 Web Frontend Security, V5 File Handling, V8 Authorization | API1 BOLA (A2, A15), API3 BOPLA (A20), API5 BFLA (A1), API7 SSRF (A17) |
| **B** · Autenticação e sessão | V6 Authentication, V7 Session Management, V9 Self-contained Tokens, V10 OAuth and OIDC | API2 Broken Authentication |
| **C** · Autorização e dados | V8 Authorization, V14 Data Protection, V16 Security Logging | API1, API5 |
| **D** · Dinheiro | V2 Validation and Business Logic | API6 Unrestricted Access to Sensitive Business Flows |
| **E** · Bordas | V4 API and Web Service, V3 Web Frontend Security, V12 Secure Communication | API4 Unrestricted Resource Consumption, API8 Security Misconfiguration, API10 Unsafe Consumption of APIs |
| **F** · Segredos e dependências | V11 Cryptography, V13 Configuration, V15 Secure Coding and Architecture | API8, API9 Improper Inventory Management |
| **G** · Infra, TLS, DNS | V12 Secure Communication, V13 Configuration | API8 |
| **H** · Operação | V16 Security Logging and Error Handling | API9 |
| **P** · Upload | V5 File Handling | API4 |
| **Q** · Abuso | V2 Validation and Business Logic | API4, API6 |

O que **não** tem par no OWASP e é o diferencial daqui: o bloco K/L (LGPD, Marco Civil, CDC), performance (I/J), acessibilidade (M) e o rito de prova (o modelo de evidência).

Fontes: [OWASP ASVS](https://github.com/OWASP/ASVS) · [índice ASVS 5.0 das Cheat Sheets](https://cheatsheetseries.owasp.org/IndexASVS.html) · [OWASP API Security](https://github.com/OWASP/API-Security) · [OWASP WSTG](https://github.com/OWASP/wstg) (procedimentos de teste) · [OWASP Cheat Sheet Series](https://github.com/OWASP/CheatSheetSeries) (o "como consertar" com mais profundidade).

## 2. Ferramentas abertas que automatizam parte da prova

Nenhuma delas certifica nada. Elas transformam alguns pontos em verificação repetível. **Ativo = só em local ou staging** (ver §0 do [método](01-metodo.md)).

| Ferramenta | Onde roda | Pontos que ajuda a provar | Limite |
|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) | CI, histórico inteiro | A13, F60 | acha o padrão; não prova que a chave morreu (F59) |
| [Semgrep](https://github.com/semgrep/semgrep) | CI | A3, A11, A14, A20, N147 | análise estática: não vê runtime nem config |
| [OSV-Scanner](https://github.com/google/osv-scanner) | CI | F61 | complementa o `audit` do gerenciador, não substitui |
| [Trivy](https://github.com/aquasecurity/trivy) | CI | F61, G (se houver imagem ou IaC) | sem container/IaC, pouco a acrescentar |
| [OWASP ZAP](https://github.com/zaproxy/zaproxy) | baseline **passivo** em produção; ativo só em staging | E55 (headers), A11, A19 | o passivo não ataca; o ativo pode alterar dado |
| [Schemathesis](https://github.com/schemathesis/schemathesis) | local/staging, sobre o OpenAPI | E48–E49, A5, A20 | só o que o contrato descreve |
| [pgTAP](https://github.com/theory/pgtap) | local/CI | C29–C31, D37, D39, D170 | testa o schema que você carregou, não o vivo |
| [Grafana k6](https://github.com/grafana/k6) | local/staging, com cenário e teto | E53, J104–J115, Q163–Q164 | carga em produção sem plano é ataque |
| [Promptfoo](https://github.com/promptfoo/promptfoo) | staging | A10, A177–A179, Q163, Q165–Q166 | uma rodada verde não é garantia; repita a cada mudança de prompt |
| [OpenSSF Scorecard](https://github.com/ossf/scorecard) | CI, no repositório | F61, F63, N148 | avalia práticas do repo, não o app |

## 3. Fontes oficiais da stack de referência
- **Supabase:** [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Database Linter](https://supabase.com/docs/guides/database/database-linter) · [Securing your API](https://supabase.com/docs/guides/api/securing-your-api) · [Edge Functions: secrets](https://supabase.com/docs/guides/functions/secrets) · [CLI](https://supabase.com/docs/reference/cli/introduction). Repositórios do produto: [supabase/supabase](https://github.com/supabase/supabase), [supabase/cli](https://github.com/supabase/cli), [supabase/auth](https://github.com/supabase/auth), [supabase/postgres](https://github.com/supabase/postgres), [supabase/edge-runtime](https://github.com/supabase/edge-runtime): servem para entender o comportamento da plataforma, não para auditar o teu projeto.
- **Cloudflare:** [cloudflare-docs](https://github.com/cloudflare/cloudflare-docs) · [workers-sdk](https://github.com/cloudflare/workers-sdk) · [terraform-provider-cloudflare](https://github.com/cloudflare/terraform-provider-cloudflare).
- **Pagamentos:** [OWASP Payment Gateway Integration Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Payment_Gateway_Integration_Cheat_Sheet.html) · [WSTG: Test Payment Functionality](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/10-Business_Logic_Testing/10-Test-Payment-Functionality).

Confira a licença de cada projeto antes de copiar trechos; aqui só há links e adaptação de ideias.
