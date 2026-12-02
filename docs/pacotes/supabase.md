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

**Ferramenta:** [pgTAP](https://github.com/theory/pgtap) para transformar 2–4 em teste que roda no CI contra um banco local criado do `supabase db dump` (schema) do vivo.
