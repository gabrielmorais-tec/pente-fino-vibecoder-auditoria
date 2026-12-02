# Padrões técnicos de referência

> Parte do [Pente-fino Vibecoder](../README.md). Texto-fonte: [`skill/pente-fino/SKILL.md`](../skill/pente-fino/SKILL.md).

## 5. Padrões técnicos de referência (o "como")

### 5.1 Postgres/Supabase — autorização
```sql
-- quem executa cada função (tire o filtro prosecdef para ver as INVOKER também)
select p.proname, p.prosecdef,
       has_function_privilege('anon', p.oid, 'execute') as anon,
       has_function_privilege('authenticated', p.oid, 'execute') as auth,
       p.proconfig  -- search_path fixo aparece aqui
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public';

-- tabelas sem RLS
select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
```
- `revoke all on function f from public, anon;` para tudo que não é superfície pública declarada; a lista de "públicas por design" vira baseline vigiado no CI.
- Prova do deny: sessão do usuário lê 0 linhas e service lê a linha (positivo + negativo).

### 5.2 Webhooks
- Entrada: HMAC sobre os bytes crus, antes de qualquer parse; janela ±300 s com timestamp dentro do material assinado; comparação em tempo constante; grava o evento antes de processar; replay do mesmo `event_id` = no-op; 2xx rápido.
- Saída: `t=<unix>,v1=<hmac>`, nunca segue redirect, SSRF em duas cercas. Prova canônica: cadastrar `https://127.0.0.1.nip.io/x` → `last_error` "rede privada" com zero fetch, enquanto destino legítimo recebe 200 no mesmo minuto.

### 5.3 Autenticação — alerta de troca de senha sem hook nativo
Cron por fingerprint: compara `sha256(hash_da_senha)` com a última impressão conhecida; com marca d'água (só usuários alterados desde a última passada) + varredura completa de hora em hora.

### 5.4 Backup sem depender de máquina pessoal
- CI agendado (ex.: GitHub Actions) rodando `pg_dump -Fc` com o **mesmo major** do servidor.
- Supabase: conexão direta é só IPv6 e os runners não têm IPv6 → usar o **session pooler** (porta 5432), nunca o transaction pooler (6543) para `pg_dump`.
- Criptografar com a chave pública no repo (a privada fica só com o dono); artifact com retenção; sanidade (tamanho mínimo + `pg_restore --list` acha tabela vital); falha do job = alerta.
- Ensaio trimestral: restaurar num Postgres limpo e bater contagens das tabelas vitais com o vivo.

### 5.5 Rate limit de borda (Cloudflare)
```
(not starts_with(http.request.uri.path, "/assets/") and not starts_with(http.request.uri.path, "/brand/")
 and not starts_with(http.request.uri.path, "/landing/") and not starts_with(http.request.uri.path, "/bundle/"))
```
Ajuste os prefixos ao projeto (meça quais pastas a página realmente pede). Prova: página inteira rolada várias vezes sem 429 + rajada em rota dinâmica → 429.

### 5.6 Registro de acesso (Marco Civil art. 15)
Tabela fechada (RLS sem policy, revoke de anon/authenticated) com `user_id`, `ip inet`, `evento`, `ocorrido_em`; sem user-agent (minimização). Fonte no Supabase: `auth.sessions` (`ip`, `created_at`, `refreshed_at`) copiada por cron com marca d'água antes que a sessão suma; expurgo em 6 meses + margem. `auth.audit_log_entries` pode estar vazia — meça antes de confiar.

### 5.7 Rito de migration
- Arquivo sem `begin/commit`; pré-condição que EXIGE o estado esperado (md5 do corpo vivo das funções tocadas); mudança mínima; prova de ida e volta dentro de subtransação revertida (fixtures morrem no rollback); registro na tabela de migrations.
- Aplicar **byte a byte do arquivo** (ex.: `psql -1 -f` num container `postgres:<major>`), nunca colando/retranscrevendo — terminais corrompem UTF-8.
- Commit que espera o apply vai para branch de backup remoto; main só depois do apply.

### 5.8 Performance — onde olhar primeiro
1. `pg_stat_statements` (crons por minuto costumam dominar — resolver com marca d'água).
2. Lighthouse mobile em produção, mediana de 3 → o diagnóstico manda (LCP, TBT, CLS).
3. **Antes de culpar decodificação/blur/imagem, faça o profile**: TBT alto muitas vezes é layout do documento inteiro → `content-visibility`.
4. Página com centenas de requisições: lazy por viewport e passo de quadros (9,6 MB/404 req → 214 KB/16 req em campo).

---
