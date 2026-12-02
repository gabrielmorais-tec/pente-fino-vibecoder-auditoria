# Pacote: Cloudflare (e CDN/borda em geral)

> A borda protege o que passa por ela. Os dois erros mais comuns: achar que ela protege o que não passa, e configurar uma regra tão larga que barra o próprio visitante.

| Ordem | O que | Pontos | Como provar |
|---|---|---|---|
| 1 | 2FA na conta e tokens de API com escopo mínimo, sem token parado | F184, F58 | Perfil → Autenticação (2FA ativo) e Tokens de API ("último uso" recente, permissões por zona) |
| 2 | A borda não é contornável | G182 | `curl -I` no domínio do provedor da origem (`*.vercel.app`, `*.pages.dev`, IP) → redirect ou 403 |
| 3 | O que não passa pela borda está escrito | G182 | a lista: API do banco, webhooks de provedores, serviços chamados direto pelo navegador, cada um com a proteção própria |
| 4 | TLS Full (strict), HTTPS forçado, HSTS, DNSSEC, CAA | G65, G66 | painel SSL/TLS + `dig` |
| 5 | Rate limit por rota, sem pegar arquivo estático | E53, E54 | rajada em rota dinâmica → 429; página inteira rolada várias vezes → nenhum 429 em `/assets/` |
| 6 | WAF e regras por rota sensível (login, criação de pagamento, webhook) | G69 | as regras listadas; webhook de parceiro não barrado pelo anti-bot (G70) |
| 7 | Cache não serve resposta privada | G183 | `cf-cache-status` = DYNAMIC/BYPASS nas rotas autenticadas; duas contas, mesma URL, corpos diferentes |
| 8 | Workers: segredos por ambiente, código no repositório | F57, H72 | o código do Worker versionado com `wrangler` (sem segredo no `wrangler.toml`), deploy reproduzível |
| 9 | Configuração revisável | H72 | exportar as regras (API ou Terraform) para o repositório, para revisar mudança antes de aplicar |
| 10 | Recursos de "otimização" medidos um a um | G70 | navegador real, com e sem cada recurso |

**Fontes:** [cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs) (documentação versionada) · [cloudflare/workers-sdk](https://github.com/cloudflare/workers-sdk) (`wrangler`) · [cloudflare/terraform-provider-cloudflare](https://github.com/cloudflare/terraform-provider-cloudflare) (configuração como código; vale quando há mais de uma pessoa mexendo ou muitas regras).
