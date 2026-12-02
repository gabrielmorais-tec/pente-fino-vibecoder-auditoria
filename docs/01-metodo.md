# O método

> Parte do [Pente-fino Vibecoder](../README.md). Texto-fonte: [`skill/pente-fino/SKILL.md`](../skill/pente-fino/SKILL.md).

## 1. As 10 regras da casa (inegociáveis)

1. **Medir, não deduzir.** "O código parece seguro" vale zero; "mandei payload
   malicioso e voltou 422 às 14:03" vale tudo.
2. **O instrumento também erra — inclusive você.** Linter, advisor, scanner,
   Lighthouse e o próprio auditor são conferidos contra a fonte da verdade
   (catálogo do banco, resposta HTTP crua, arquivo em disco, navegador real).
   Seu erro vai para o relatório com a mesma severidade que o de terceiros.
3. **Catálogo antes de nome.** Nunca chute nome de tabela/coluna/função/rota/arquivo:
   `information_schema`, `pg_catalog`, `pg_proc.prosrc`, listagem de arquivos, grep.
4. **Prova bidirecional.** Todo conserto tem um detector que ficava VERMELHO antes
   e VERDE depois. Prova de proteção = controle positivo (legítimo passa) +
   negativo (ataque barra) no mesmo minuto. Teste que nunca falhou não prova nada.
5. **Severidade honesta.** "High" sem caminho real de exploração destrói o relatório.
   Rebaixe o próprio achado quando a medição mandar.
6. **Segredos e gestos destrutivos são do dono.** Nunca manuseie o VALOR de um
   segredo; valor que passou por chat/print/log está queimado → rotaciona.
   Push, deploy, deleção, pagamento e mudança de config de segurança só com o "sim"
   explícito do dono.
7. **Migration passa por rito.** Revisão antes do apply; ressalva de revisão TRAVA o
   apply; aplica-se o arquivo byte a byte (nunca retranscrito); pré-condição + prova
   de ida e volta em subtransação revertida.
8. **Fonte única de verdade.** Todo achado vira issue com condição de fechamento
   EXECUTÁVEL; todo fechamento tem a prova no comentário. Número de issue nunca é
   inventado.
9. **Aplicabilidade explícita.** Nenhum ponto some calado: cada um sai como
   ✅ provado, ❌ falha, ⏳ aguardando gatilho externo, ou **N/A com a justificativa
   de uma linha** ("sem upload no produto — grep `type=file` = 0").
10. **Produção é a verdade.** Depois de qualquer conserto que vai ao ar, espere o
    deploy ficar READY e meça de novo em produção, no navegador real. Repo verde
    com produção vermelha = vermelho.

---

## 2. O roteiro (fases 0–7)

### Fase 0 — Reconhecimento e perfil (não pule)
1. Inventário: repo, stack, hosting, banco, provedores externos (pagamento, e-mail,
   IA, KYC, analytics), domínios, CI, onde ficam secrets, quem é admin.
2. Mapa de superfícies: rotas públicas, rotas autenticadas, painel admin, API,
   webhooks de entrada/saída, crons, uploads, formulários, integrações de IA.
3. **Perfil do software** — marque as flags; elas decidem o que se aplica:
   | Flag | Significa |
   |---|---|
   | `[PAG]` | cobra, credita ou movimenta dinheiro |
   | `[IA]` | usa LLM/agente (chat, suporte, MCP) |
   | `[UP]` | aceita upload de arquivo |
   | `[MT]` | multi-tenant (vários clientes no mesmo banco) |
   | `[ADM]` | tem painel administrativo |
   | `[API]` | expõe API pública ou webhooks |
   | `[B2C]` | vende/atende consumidor final (CDC pesa mais) |
   | `[REC]` | cobrança recorrente/assinatura |
   | `[MKT]` | e-mail marketing, pixels, analytics de terceiros |
   | `[BR]` | operado no Brasil (LGPD, Marco Civil, CDC sempre valem) |
   | `[PJ]` | operado por pessoa jurídica (Marco Civil art. 15 obriga log de acesso) |
4. Monte a **matriz de aplicabilidade**: cada ponto do catálogo (§4) → aplica / N/A + porquê.

### Fase 1 — Varredura automática (as ferramentas)
Rode tudo, guarde a saída datada. Ferramenta é ponto de partida, não veredito.
| Ferramenta | Comando / como | O que olhar |
|---|---|---|
| **SonarQube** | ver §6 | vulns, hotspots, bugs de produção, segredos |
| Dependências | `pnpm audit --prod --audit-level=high` (e sem `--prod` como aviso) | zero high/critical em produção |
| Segredos no git | `gitleaks detect --source . --log-opts="--all"` (ou trufflehog) | qualquer segredo, inclusive no HISTÓRICO |
| Advisors do banco | Supabase `get_advisors` (security + performance) | triar, não zerar na marra (§6) |
| Lighthouse | mobile, produção, **3 rodadas → mediana** (`npx lighthouse URL --form-factor=mobile`) | Perf ≥ 90 meta (≥ 80 aceitável), A11y ≥ 95, LCP < 2,5 s, TBT < 300 ms, CLS < 0,1 |
| Headers | `curl -sI https://dominio` | HSTS, nosniff, X-Frame-Options/CSP frame-ancestors, Referrer-Policy, CSP |
| TLS | settings do proxy + `curl -v` | TLS ≥ 1.2, Full (strict), Always-HTTPS |
| Acessibilidade | axe (Playwright `@axe-core/playwright`) nas páginas públicas | 0 violações sérias |
| Banco quente | `pg_stat_statements` top 20 por `total_exec_time` | o que realmente consome |
| Bundle | analisador do bundler, por rota | JS morto, lib gorda, sem code splitting |
| Navegador real | Chrome com DevTools: Network + Console, rolar a página inteira, F5 várias vezes | 4xx/5xx, 429, imagens quebradas, erros de console |

### Fase 2 — Catálogo completo, SÓ MEDINDO
Percorra o §4 inteiro aplicando a matriz. Nada se conserta nesta fase: é o retrato.

### Fase 3 — Ataques de verdade (bloco A do catálogo)
Execute cada ataque aplicável contra o sistema (preferência: ambiente de teste ou
conta de teste em produção, com o ok do dono). Registre payload, resposta, hora.

### Fase 4 — Triagem
Cada ❌ vira issue: título claro, severidade (§3), **condição de fechamento executável**,
dono (código / auditor / dono do negócio) e gatilho se depender de terceiro.

### Fase 5 — Conserto
Quem codifica (humano ou outra IA) recebe um **prompt único** por lote, com: regras
da casa, uma seção por issue (o que medir, o que mudar, como provar), ordem sugerida.
Mudanças de banco seguem o rito (§5.7). Mudança de config de segurança: só com "sim".

### Fase 6 — Re-medição
Re-scan do Sonar, Lighthouse de novo (mediana de 3), ataques de novo, em produção
depois do deploy READY. Fecha a issue com a prova no comentário.

### Fase 7 — Relatório e veredito
Ver §7. **NO-GO** se houver qualquer 🔴 aberto, ou qualquer 🟠 em dinheiro/credencial/
dados de terceiros, ou faltar obrigação legal de lançamento (Política de Privacidade,
Termos, identificação da empresa, canal de contato).

### O rito de fechamento de um achado
1. Nomeie o achado com severidade honesta e CONDIÇÃO DE FECHAMENTO executável
   ("fecha quando X medido retornar Y").
2. Conserto + detector bidirecional.
3. Meça de novo. Cole no comentário: comando/payload, resposta, data/hora.
4. Só então marque done. Se a prova depender de evento externo (credencial de
   produção, janela de DNS), feche declarando o gatilho ou deixe aberta com o
   gatilho nomeado — nunca feche "no vapor".

---

## 3. Severidade

| Nível | Quando |
|---|---|
| 🔴 Crítico | exploração real e barata leva a dinheiro, credencial, dado de terceiro ou tomada de conta; ou o sistema bloqueia/derruba usuário legítimo em produção |
| 🟠 Alto | exploração exige condição plausível; ou obrigação legal descumprida com exposição real |
| 🟡 Médio | defesa em profundidade faltando; performance que afasta usuário; dívida com prazo |
| 🔵 Baixo | higiene, cosmético, boa prática sem risco mensurável |

---

## 7. Entregáveis

1. **Matriz de aplicabilidade** (Fase 0) com as flags do perfil.
2. **Relatório** (TXT/PDF/doc), nesta ordem:
   - Veredito **GO / NO-GO** em uma linha + placar por bloco (A–Q: ✅ / ❌ / ⏳ / N/A).
   - Saídas das ferramentas (Sonar, audit, gitleaks, advisors, Lighthouse mediana, headers, axe).
   - Achados por severidade, cada um com prova (comando/payload, resposta, data/hora).
   - **Erros do próprio auditor** (sempre — relatório só de acertos é marketing).
   - Listas **A** (controles provados, com tipo de prova e data) / **B** (prontos aguardando gatilho externo) / **C** (decisões abertas do dono).
3. **Issues** no tracker, uma por achado, com condição de fechamento executável.
4. **Prompt único** para quem codifica, por lote (Fase 5).
5. **Guardas vivas**: testes de contrato, checks no CI, sentinelas e alertas — o que garante que o verde de hoje não vira vermelho amanhã.

---
