# Como usar o pente-fino

## 1. Instalar

### Claude Code (recomendado para quem tem o código local)
```bash
# no projeto (vale só para ele)
mkdir -p .claude/skills && cp -r caminho/para/pente-fino-vibecoder-auditoria/skill/pente-fino .claude/skills/

# ou para todos os projetos
mkdir -p ~/.claude/skills && cp -r caminho/para/pente-fino-vibecoder-auditoria/skill/pente-fino ~/.claude/skills/
```
A skill é ativada sozinha quando você fala de auditoria, segurança, performance, LGPD, lançamento… ou quando você pede diretamente.

### claude.ai
Compacte a pasta `skill/pente-fino` (o `.zip` precisa ter a pasta com o `SKILL.md` dentro) e envie na área de **Skills** das configurações.

### Outras IAs (Cursor, Codex, Windsurf, Copilot…)
Copie o conteúdo de `skill/pente-fino/SKILL.md` para as regras do projeto (`AGENTS.md`, `.cursor/rules/pente-fino.md`…). A IA passa a seguir o método.

## 2. Antes de pedir: combine a segurança do teste

Diga à IA, logo no primeiro pedido: **o escopo** (quais sistemas e contas são teus), **o ambiente** (de preferência local ou staging para os testes ativos) e **o que é proibido em produção** (carga, força bruta, scan ativo, pagamento real, apagar dado). A skill pergunta se você não disser. Detalhes no [§0 do método](01-metodo.md).

## 3. Pedir a auditoria

Prompts que funcionam:
- **Completo, antes do lançamento:** "Terminei o sistema. Roda o pente-fino completo: perfil do software, ferramentas automáticas (SonarQube incluso), o catálogo inteiro e os ataques do bloco A, e me dá o veredito GO/NO-GO com o relatório."
- **Só um bloco:** "Roda só os blocos A e D do pente-fino: tenho pagamento no app."
- **Por cenário:** "Roda o pacote de pagamentos do pente-fino" (ver [`pacotes/`](pacotes/)).
- **Provar um conserto:** "Prova o conserto do E54 (rate limit) nos dois sentidos e me diz se fecha."
- **Revisar uma migration:** "Revisa essa migration pelo rito do pente-fino antes de eu aplicar."

## 4. O que esperar (as fases)

| Fase | O que acontece | Você precisa |
|---|---|---|
| 0 | A IA levanta a stack, as superfícies e o **perfil** (`[PAG]`, `[IA]`, `[UP]`…) e monta a matriz do que se aplica | Confirmar o perfil |
| 1 | Ferramentas: SonarQube, `audit`, gitleaks, advisors do banco, Lighthouse (3×), headers, axe | Docker para o Sonar; dar acesso ao que ela vai medir |
| 2 | Catálogo inteiro, **só medindo** (o retrato) | — |
| 3 | Os ataques do bloco A, de verdade | Uma conta de teste; o teu "pode" |
| 4 | Cada falha vira um item com severidade e condição de fechamento | Um lugar para as issues (GitHub Issues, Linear, Notion…) |
| 5 | Um prompt único de conserto por lote | Mandar para quem codifica |
| 6 | Re-medição em produção depois do deploy | Fazer o deploy |
| 7 | Relatório + veredito GO/NO-GO | Ler e decidir |

## 5. Regras que a IA vai seguir (e cobrar de você)

- Ela **não** faz push, deploy, deleção nem mudança de configuração de segurança sem o teu "sim" explícito.
- Ela **nunca** pede nem manuseia o valor de um segredo. Se um segredo aparecer no chat, num print ou num log, ele está queimado: rotacione.
- Migration passa por revisão antes de aplicar, e a ressalva de revisão **trava** a aplicação.

## 6. Depois do lançamento

O pente-fino não é uma vez só. Reaproveite o catálogo como vigia:
- os pontos automatizáveis viram verificações num job semanal (CI agendado) que avisa quando uma defesa regride;
- os manuais (contratos, dark patterns, promessas da landing, registro de tratamento) ganham revisão trimestral com data.
