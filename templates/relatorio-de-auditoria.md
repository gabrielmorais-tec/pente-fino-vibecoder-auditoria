# Modelo: relatório do pente-fino

> Modelo do [Pente-fino Vibecoder](../README.md). Ordem obrigatória das seções: quem lê precisa achar o veredito em 5 segundos e a prova de cada afirmação em 5 minutos.

## Veredito: **GO** / **NO-GO**
*(uma linha com o motivo: ex.: "NO-GO: A6 webhook aceita pagamento sem assinatura (🔴) e K116 sem Política de Privacidade.")*

**Software:** [nome] · **Data:** [dd/mm/aaaa] · **Auditor:** [quem] · **Commit/deploy auditado:** [hash]
**Escopo combinado (§0):** [sistemas, ambientes, o que ficou proibido] · **Isto não é** pentest, certificação nem parecer jurídico.
**Perfil:** `[PAG]` `[IA]` `[UP]` `[MT]` `[ADM]` `[API]` `[B2C]` `[REC]` `[MKT]` `[BR]` `[PJ]` *(marque os que se aplicam)*

## Placar por bloco

| Bloco | ✅ passou | ❌ falhou | ◐ parcial | ⏳ aguardando | ❔ não verificado | N/A |
|---|---|---|---|---|---|---|
| A · Ataques | | | | | | |
| B · Autenticação | | | | | | |
| C · Autorização e dados | | | | | | |
| D · Dinheiro | | | | | | |
| E · Bordas | | | | | | |
| F · Segredos e dependências | | | | | | |
| G · Infra | | | | | | |
| H · Operação | | | | | | |
| I · Performance front | | | | | | |
| J · Performance back | | | | | | |
| K · LGPD/Marco Civil | | | | | | |
| L · Consumidor | | | | | | |
| M · Acessibilidade | | | | | | |
| N · Qualidade | | | | | | |
| P · Upload | | | | | | |
| Q · Abuso | | | | | | |
| O · Produto (não bloqueia) | | | | | | |

## Saída das ferramentas
- SonarQube: [vulnerabilidades / hotspots / bugs de produção]
- `pnpm audit --prod`: [resultado]
- gitleaks (histórico inteiro): [resultado]
- Advisors do banco: [triagem]
- Lighthouse mobile (mediana de 3): Perf [ ] · A11y [ ] · LCP [ ] · TBT [ ] · CLS [ ]
- Headers (`curl -sI`): [lista]
- axe: [violações sérias]

## Achados (do mais grave ao mais leve)

### [🔴/🟠/🟡/🔵] [ID do catálogo] · [título]
- **Evidência:** [comando/payload] → [resposta] às [hh:mm de dd/mm]
- **Ambiente · tipo:** [código / local / staging / produção] · [automática / manual / documental / revisão humana]
- **Limites da prova:** [o que esta evidência não consegue concluir]
- **Risco real:** [o que um atacante faz com isso, ou por que não é explorável]
- **Condição de fechamento:** "fecha quando [medição] retornar [resultado]"
- **Dono:** [código / auditor / dono do negócio] · **Issue:** [link]

## Erros do próprio auditor
*(sempre: um relatório só de acertos é marketing)*
- [o que o auditor afirmou e a medição desmentiu; como foi corrigido]

## Listas A / B / C
- **A · controles provados:** [ponto: tipo de prova, data]
- **B · prontos, aguardando gatilho externo:** [ponto: gatilho]
- **C · decisões abertas do dono:** [decisão: opções e recomendação]
