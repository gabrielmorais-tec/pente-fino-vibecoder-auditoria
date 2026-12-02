# Exemplo: relatório do pente-fino de um app fictício

> ⚠️ **Tudo aqui é inventado**: o app, os números, os horários e os achados. O objetivo é mostrar o que você recebe no fim, preenchendo o [modelo](../templates/relatorio-de-auditoria.md). Nenhum dado real, nenhuma credencial.

## Veredito: **NO-GO**
*NO-GO: D41 o webhook credita pagamento sem consultar o provedor (🔴), e A2 o pedido de outro cliente abre pela API (🟠).*

**Software:** Feirinha (marketplace fictício de produtores locais) · **Data:** 15/01/2027 · **Auditor:** IA com a skill pente-fino 1.1 · **Commit auditado:** `abc1234`
**Escopo combinado (§0):** repositório + staging `staging.feirinha.exemplo` + leitura em produção. Proibido em produção: carga, força bruta, scan ativo, pagamento real. **Isto não é** pentest, certificação nem parecer jurídico.
**Perfil:** `[PAG]` `[UP]` `[MT]` `[ADM]` `[B2C]` `[BR]` `[PJ]`

## Placar por bloco (trecho)

| Bloco | ✅ passou | ❌ falhou | ◐ parcial | ⏳ aguardando | ❔ não verificado | N/A |
|---|---|---|---|---|---|---|
| A · Ataques | 14 | 2 | 1 | 0 | 0 | 6 |
| D · Dinheiro | 9 | 2 | 2 | 1 | 1 | 1 |
| K · LGPD/Marco Civil | 8 | 2 | 1 | 0 | 2 | 0 |

## Saída das ferramentas (trecho)
- `pnpm audit --prod`: 0 high/critical (15/01 09:12).
- gitleaks, histórico inteiro: 1 achado (`.env.example` com chave de teste do provedor, já revogada; confirmado no painel do provedor às 09:40).
- Lighthouse mobile, mediana de 3: Perf 84 · A11y 96 · LCP 2,3 s · TBT 180 ms · CLS 0,02.

## Achados

### 🔴 D41 · Webhook credita sem consultar o provedor
- **Evidência:** em staging, POST no `/webhooks/pagamento` com assinatura válida (segredo de staging) e `payment_id` inexistente no provedor → `200 OK`, carteira do vendedor +R$ 50,00 (consulta `select balance from wallets where id = …` às 10:07 de 15/01).
- **Ambiente · tipo:** staging · manual.
- **Limites da prova:** em produção não foi testado (proibido pelo escopo); o código é o mesmo commit.
- **Risco real:** quem obtiver o segredo do webhook (vazamento de log, ex-funcionário) cria dinheiro do nada.
- **Condição de fechamento:** "fecha quando, em staging, o mesmo POST retornar 200 **sem** crédito, e um pagamento real de teste continuar creditando."
- **Dono:** código · **Issue:** #12

### 🟠 A2 · Pedido de outro cliente abre pela API
- **Evidência:** cliente B, `GET /api/pedidos/8f1…` (pedido do cliente A) → `200` com nome e endereço de A, às 10:31. A tela esconde; a API não.
- **Ambiente · tipo:** staging · manual.
- **Limites da prova:** testados GET e PATCH; DELETE não existe na API.
- **Condição de fechamento:** "fecha quando GET e PATCH do pedido de A, com o token de B, voltarem 404 sem corpo, e o teste A×B estiver no CI."
- **Dono:** código · **Issue:** #13

### ◐ D170 · Máquina de estados
- **Evidência:** o gatilho recusa `pago → pendente` para o usuário logado, mas **aceita** como service_role (teste às 11:02).
- **Ambiente · tipo:** local (banco do dump do schema) · automática (pgTAP).
- **Condição de fechamento:** "fecha quando a mesma transição, como service_role, for recusada."

### ❔ K124 · Registro de acesso de 6 meses
- **Por que não verificado:** o auditor não teve acesso ao painel de logs do provedor de auth; `auth.audit_log_entries` estava vazio no staging, o que não diz nada sobre produção.
- **Próximo passo:** o dono mede em produção (uma query) ou dá o acesso.

## Erros do próprio auditor
- Afirmei às 10:15 que o rate limit da borda estava ligado; li a regra errada (era do domínio de staging). Medido de novo em produção às 10:50: **não** havia regra. Virou o achado E53 (🟡).

## Listas A / B / C
- **A · controles provados:** A1 (manual, staging, 15/01), A3 (automática, build de produção, 15/01), D40 (automática, staging, 15/01)…
- **B · prontos, aguardando gatilho externo:** G67 DMARC em `p=reject` (aguarda 14 dias de relatórios em `p=none`).
- **C · decisões abertas do dono:** prazo de retenção do financeiro (5 anos provisório; confirmar com o contador).
