# Pacote: Supabase

> A stack de referência dos exemplos. O que mais derruba app Supabase feito com IA, em ordem.

| Ordem | O que | Pontos | Como provar |
|---|---|---|---|
| 1 | Chave de serviço fora do front | A3 | `grep -r service_role dist/` = 0 |
| 2 | RLS em toda tabela, e testada com dois usuários | C29, A2, A15 | a query do [§5.1](../03-padroes-tecnicos.md) + o teste A×B por todas as rotas |
| 3 | `SECURITY DEFINER` com `search_path` fixo e EXECUTE revogado de quem não deve | C30, C31, C32 | as queries do §5.1; chamar a RPC como `anon` e `authenticated` |
| 4 | Admin com aal2 dentro da função/policy | B22, A1 | ação admin com sessão aal1 → negada |
| 5 | Storage: bucket privado, policy por pasta do dono, MIME real, cota | A12, P156–P162 | upload em pasta alheia → negado; SVG com script → recusado |
| 6 | Limites do Auth (e-mail, OTP, signup) e SMTP próprio | B26, Q164 | o painel de limites + envio repetido → bloqueado; teto global de e-mail conferido |
| 7 | Edge Functions: JWT, CORS, timeout, segredo só no servidor | E48, E52, E56, F57 | chamada sem token → 401; origem estranha → sem CORS |
| 8 | Backup fora da máquina pessoal + restauração ensaiada | H74, H75, H79 | o arquivo do último backup, a data, e o ensaio de restauração registrado |
| 9 | Registro de acesso de 6 meses (Brasil, PJ) | K124 | `auth.audit_log_entries` pode estar vazio: meça, não assuma |
| 10 | Advisors triados, não zerados na marra | N146 | a triagem com justificativa escrita |
| 11 | Superfície exposta: schemas da API, views, GraphQL, funções de extensão (`net.http_post`) | C180 | `Accept-Profile` em cada schema não exposto → recusado; `has_function_privilege('anon', …)` nas extensões |
| 12 | `user_metadata` nunca decide papel ou tenant | C181 | grep em policies e funções; o usuário muda o próprio metadata → nada muda |
| 13 | 2FA na conta da Supabase (e exigido na organização) | F184 | a tela Account → Security, datada |
| 14 | Onde o `supabase-js` guarda a sessão | B187, E55 | por padrão é `localStorage` (o refresh token sobrevive ao fechar o navegador). Prefira um `storage` próprio com `sessionStorage` e "lembrar de mim" opcional, **e** ponha CSP |
| 15 | Só variáveis públicas com prefixo público | F186 | `VITE_SUPABASE_URL` e a chave publicável, sim; `service_role`, nunca |

**A regra que mais pesa:** "RLS ligada" não é prova. Só marque o isolamento como ✅ depois de uma chamada autenticada, com dois usuários de teste, mostrar o permitido e o negado (C29).

**Fontes oficiais:** [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Database Linter](https://supabase.com/docs/guides/database/database-linter) · [Securing your API](https://supabase.com/docs/guides/api/securing-your-api) · [Edge Functions: secrets](https://supabase.com/docs/guides/functions/secrets) · [CLI](https://supabase.com/docs/reference/cli/introduction) ([supabase/cli](https://github.com/supabase/cli): banco local, migrations e `supabase test db`, que roda pgTAP).

**Ferramenta:** [pgTAP](https://github.com/theory/pgtap) para transformar 2–4 em teste que roda no CI contra um banco local criado do `supabase db dump` (schema) do vivo.
