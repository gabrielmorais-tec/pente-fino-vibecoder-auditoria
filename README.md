# Pente-fino Vibecoder: auditoria de segurança e performance antes de pôr no ar

**~170 pontos que todo software precisa passar antes de ir para produção, cada um com o jeito de PROVAR, e não só de "achar que está ok".**

Feito para quem constrói com IA (vibe code) e quer lançar sem deixar a porta aberta: chave secreta no front, `/admin` sem proteção, cupom usado 100 vezes, webhook de pagamento falso, foto com GPS do usuário, LGPD sem nem saber por onde começar.

Funciona como **skill** para o Claude (Claude Code e claude.ai) e como **guia** para qualquer outra IA ou para um humano.

---

## O que tem aqui

| | |
|---|---|
| 🧠 **[`skill/pente-fino/SKILL.md`](skill/pente-fino/SKILL.md)** | A skill completa: o método, o catálogo e as lições de campo. É o arquivo que a IA lê. |
| 📋 **[Catálogo detalhado](docs/02-catalogo.md)** | Os ~170 pontos em 17 blocos, cada um com **o risco, como provar e como consertar** |
| 🧭 **[O método](docs/01-metodo.md)** | As 10 regras, as fases 0–7, a escala de severidade e os entregáveis |
| 🔧 **[Padrões técnicos](docs/03-padroes-tecnicos.md)** | SQL de RLS/permissões, webhooks, SSRF, backup, rate limit, rito de migration |
| 🔍 **[SonarQube](docs/04-sonarqube.md)** | Subir de graça, rodar e triar sem "zerar na marra" |
| 🩹 **[Lições de campo](docs/05-licoes-de-campo.md)** | Falhas reais (anonimizadas) que viraram pontos do catálogo |
| 📄 **[Modelos](templates/)** | Relatório, prompt de conserto, plano de incidentes (LGPD/ANPD) e registro de tratamento de dados |

## Os 17 blocos

| | Bloco | Exemplos |
|---|---|---|
| **A** | Ataques | `/admin` pela URL, IDOR, chave no front, preço alterado, webhook falso, cupom ×100, prompt injection, XSS, SSRF |
| **B** | Autenticação | MFA no admin, alerta de troca de senha, expiração de sessão, conta de teste que é admin |
| **C** | Autorização e dados | RLS em toda tabela, `SECURITY DEFINER`, menor privilégio, trilha de auditoria |
| **D** | Dinheiro | Livro-razão imutável, corrida no saque, idempotência, número de cartão nunca guardado |
| **E** | Bordas | Webhook assinado, CORS, rate limit em camadas (sem bloquear imagem!), headers, timeouts |
| **F** | Segredos e dependências | Secret scanner que falha de verdade, rotação provada, `audit` no CI |
| **G** | Infra | TLS, CAA, DNSSEC, SPF/DKIM/DMARC, preview fora do Google |
| **H** | Operação | Backup fora do PC + restauração ensaiada, runbook, plano de incidentes, crons |
| **I / J** | Performance | WebP, lazy load, `content-visibility`, fontes, índices, N+1, keyset, `pg_stat_statements` |
| **K** | LGPD e Marco Civil | Base legal, registro de tratamento, direitos do titular, log de acesso de 6 meses, DPO |
| **L** | Consumidor (CDC) | Termos, CNPJ visível, arrependimento de 7 dias, dark patterns, promessa falsa |
| **M** | Acessibilidade | alt, contraste, teclado, axe |
| **N** | Qualidade | SonarQube, testes de sabotagem, revisão |
| **P** | Upload | SVG com script, zip bomb, imagem gigante, **GPS no EXIF**, storage virando CDN |
| **Q** | Abuso | IA em loop, código de login ×10.000, chat como proxy de IA, trial infinito |
| **O** | Produto | Onboarding, concorrência, canal de aquisição *(recomendação, não bloqueia)* |

## Como usar (resumo; o passo a passo está em [`docs/00-como-usar.md`](docs/00-como-usar.md))

**Claude Code:** copie a pasta `skill/pente-fino` para `.claude/skills/` do teu projeto (ou para `~/.claude/skills/`) e peça:
> "Terminei o sistema. Roda o pente-fino completo antes de eu pôr no ar."

**claude.ai:** compacte a pasta `skill/pente-fino` num `.zip` e envie na área de Skills das configurações.

**Outra IA (Cursor, Codex, Windsurf…):** coloque o `SKILL.md` nas regras do projeto (`AGENTS.md`, `.cursor/rules/`…) e faça o mesmo pedido.

## O que torna isto diferente de "mais um checklist"

1. **Medir, não deduzir.** Cada ponto diz **como provar**: comando, payload, query. "O código parece seguro" não fecha nada.
2. **Prova nos dois sentidos.** Todo conserto vem com um teste que fica **vermelho sem ele** e verde com ele.
3. **Aplicabilidade explícita.** O perfil do software (`[PAG]`, `[IA]`, `[UP]`, `[MT]`…) diz o que se aplica; o que não se aplica sai como N/A **com o motivo**. Nenhum ponto some calado.
4. **Brasil de verdade.** LGPD, Marco Civil, CDC e a Resolução nº 15/2024 da ANPD (3 dias úteis para comunicar incidente), com o modelo pronto.
5. **Veredito GO / NO-GO** no fim, com o relatório e os erros do próprio auditor.

## ⚠️ Avisos

- **Não é aconselhamento jurídico.** Os itens de LGPD, Marco Civil e CDC são um checklist técnico com a referência legal; confirme prazos e enquadramento com um advogado ou contador.
- **Teste só o que é teu.** Os ataques do bloco A são para rodar no teu próprio sistema, de preferência num ambiente de teste. Atacar sistema de terceiros sem autorização é crime (Lei 12.737/2012).
- A stack de referência dos exemplos é Supabase/Postgres + Vercel + Cloudflare, mas os princípios valem para qualquer stack: traduza os comandos.

## Contribuir

Achou um ponto que falta, um comando melhor ou um erro? Veja o [CONTRIBUTING.md](CONTRIBUTING.md). A regra de ouro: **todo ponto novo vem com o "como provar"**.

## Licença

[MIT](LICENSE) © 2026 Gabriel Sebastião Magalhães Ramos Morais ([gabex.dev](https://gabex.dev)). Use, copie, adapte e distribua à vontade, inclusive comercialmente; só mantenha o crédito e o aviso de licença.
