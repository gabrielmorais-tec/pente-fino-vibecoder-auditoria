# Modelo: plano de resposta a incidentes de segurança

> Modelo do [Pente-fino Vibecoder](../README.md). Troque tudo que está entre `[colchetes]`. Complementa o teu runbook de recuperação: o runbook diz **como recuperar**; este plano diz **o ciclo inteiro**, **quem decide** e **quem precisa ser avisado, em quanto tempo**.
> ⚖️ Não é aconselhamento jurídico: confira os prazos e o enquadramento com um advogado.
> Regra de leitura: em incidente, siga as fases de cima para baixo e anote a hora de cada passo no registro (§6). Hora anotada vale mais que memória.

## 0. Papéis

| Papel | Quem | O que faz |
|---|---|---|
| **Responsável pelo incidente** | [nome do sócio responsável / encarregado (DPO)] | Decide contenção, comunica ANPD e titulares, assina o postmortem |
| **Auditor** | [quem mede e redige: pessoa ou IA auditora] | Mede, contém o que não for destrutivo, redige as comunicações e o postmortem |
| **Quem codifica** | [dev / IA de código] | Conserto e detector bidirecional, pelo rito de sempre |

Canais de alerta que já existem: [e-mail de alerta de segurança, falhas de CI/backup, notificações da CDN e da hospedagem, monitor de uptime, sentinela].

## 1. Severidade e o que é "incidente comunicável"

| Nível | Exemplos | Comunica ANPD e titulares? |
|---|---|---|
| **S1 — crítico** | Vazamento ou acesso indevido a dado pessoal (CPF, documento, biometria, dados bancários, dados do pagador); credencial de produção exposta e **usada**; dinheiro movimentado indevidamente | **Sim**, se houver risco ou dano relevante (§4) |
| **S2 — alto** | Credencial exposta **sem** uso comprovado; falha que **permitiria** acesso a dado de terceiro, achada antes de ser explorada; indisponibilidade com perda de dado | Avaliar no §4; em regra não, mas **registra** |
| **S3 — médio/baixo** | Indisponibilidade sem perda de dado; bloqueio de visitante legítimo (ex.: o 1015 de 01/12); bug sem exposição | Não; registra |

"Risco ou dano relevante" (Res. CD/ANPD nº 15/2024), na prática: dado **sensível** (biometria), dado financeiro ou de autenticação, dado de **criança**, **grande volume** de titulares, ou dado que permita fraude ou discriminação. Na dúvida, trate como comunicável.

## 2. As cinco fases

### Fase 1 — Detectar (minuto 0)
1. Registre a **hora em que se tomou conhecimento**. É dela que conta o prazo da ANPD.
2. Classifique a severidade preliminar (§1). Pode mudar depois; anote quando mudar.
3. **Não apague nada.** Logs, linhas e e-mails são prova. Copie antes de mexer (`pg_dump` da tabela afetada; print do painel).

Sinais típicos: alerta de troca de senha que o dono não reconhece; pico de 401, 403 ou 429; `audit_logs` com ação admin que ninguém fez; `last_error` estranho em webhook; e-mail de "IA conectada" não reconhecido; e-mail de terceiro relatando vazamento; segredo em repositório, print ou log.

### Fase 2 — Conter (primeira hora)
| Situação | Contenção (detalhes no teu runbook) |
|---|---|
| Credencial vazada | Rotacionar na origem, atualizar o consumidor e **provar a morte da velha (401)** |
| Conta de usuário tomada | Bloquear o perfil (`is_blocked`), revogar sessões, revogar as chaves de API e as conexões OAuth dele |
| Ataque em andamento na borda | Cloudflare "I'm under attack"; regra WAF pontual; apertar o rate limit |
| Edge comprometida ou com bug que vaza | Voltar ao commit bom (runbook) ou desligar a função |
| Movimentação indevida | Pausar os crons de liquidação e saque (pausar os jobs de dinheiro); o livro-razão é imutável, então nada some |
| Integração de IA abusada | Desligar a função de IA (escalar tudo para humano) e revogar as conexões/chaves afetadas |

### Fase 3 — Erradicar
Achar a **causa**, não só o sintoma. Conserto com **detector bidirecional** (o teste fica vermelho antes e verde depois), pelo rito: issue no PM, conserto, prova e, se for migration, revisão dupla.

### Fase 4 — Recuperar
Siga o teu runbook de recuperação. Restaure do backup se houver perda de dado. **Meça em produção** antes de declarar recuperado.

### Fase 5 — Aprender (até 5 dias úteis depois)
Postmortem **sem culpa** no PM, com linha do tempo com horas, causa raiz, o que detectou, o que demorou, o que mudou. Cada aprendizado vira **issue** com condição de fechamento. Se a lição for geral, ela entra em `32-licoes.md` e na skill de auditoria.

## 3. Prazos

| O quê | Prazo | Fonte |
|---|---|---|
| Comunicar a **ANPD** | **3 dias úteis** a partir do conhecimento | Res. CD/ANPD nº 15/2024 |
| Comunicar os **titulares** afetados | **3 dias úteis** (mesmo prazo), em linguagem simples | Res. CD/ANPD nº 15/2024 |
| Complementar a comunicação à ANPD | **20 dias úteis** depois da comunicação inicial, se faltava informação | Res. CD/ANPD nº 15/2024 |
| Guardar o **registro do incidente** (inclusive os não comunicados) | **5 anos** | Res. CD/ANPD nº 15/2024 |

> Agente de tratamento de pequeno porte tem esses prazos **em dobro** (6 e 40 dias úteis) pela própria Res. CD/ANPD nº 15/2024. **Não conte com isso**: trabalhe com os 3 dias úteis. O enquadramento como pequeno porte pode ser questionado, e titular avisado tarde é dano real.

## 4. Modelo: comunicação à ANPD

Enviar pelo canal oficial da ANPD (formulário de comunicação de incidente no site da ANPD).

```
1. Controlador: [RAZÃO SOCIAL], CNPJ [00.000.000/0000-00], [cidade/UF].
   Encarregado: [nome] — [e-mail do encarregado].
2. Data e hora em que o incidente ocorreu (se conhecida) e em que tomamos conhecimento: …
3. Natureza do incidente: [acesso não autorizado / vazamento / perda / alteração] — descrição em 3 a 5 linhas.
4. Categorias de dados afetados: [identificação (nome, e-mail, CPF/CNPJ) / financeiros (dados bancários
   parciais, transações) / dado sensível (biometria do KYC) / autenticação] …
5. Número (ou estimativa) de titulares afetados: … ; categorias de titulares: [lojistas / compradores].
6. Medidas técnicas e de segurança que já protegiam os dados: RLS deny-por-padrão, criptografia em trânsito e
   em repouso, MFA obrigatório para administração, trilha de auditoria imutável, mínimo de dados (ex.: só os 4
   últimos dígitos da conta bancária; número de cartão nunca armazenado).
7. Riscos e consequências possíveis para os titulares: …
8. Medidas adotadas para conter, reverter ou mitigar: … (com data e hora)
9. Se a comunicação não foi feita no prazo: o motivo.
10. Comunicação aos titulares: [feita em DD/MM, por e-mail] / [motivo de não ter sido feita].
```

## 5. Modelo: e-mail ao titular afetado

Enviar pelo teu canal transacional de e-mail, um por titular, sem expor os outros.

```
Assunto: Aviso de segurança sobre a sua conta na [PRODUTO]

Olá, [nome].

Em [data], identificamos [o que aconteceu, em uma frase simples]. Isso envolveu os seguintes dados seus:
[lista curta]. [Não envolveu senha, nem número de cartão.]

O que já fizemos: [contenção, em 1 a 2 frases].
O que recomendamos que você faça: [trocar a senha / ativar a verificação em duas etapas / ficar atento a
mensagens em nome da [PRODUTO] — nós nunca pedimos senha ou código por e-mail ou WhatsApp].

Dúvidas e pedidos sobre seus dados: [e-mail do encarregado] (encarregado pelo tratamento de dados).

Equipe [PRODUTO] — [RAZÃO SOCIAL], CNPJ [00.000.000/0000-00]
```

## 6. Registro de incidentes

Todo incidente (S1, S2 e S3) vira um item no teu gestor de tarefas com o rótulo `incidente`, e é **esse** o registro. Guarde por 5 anos; não apague. Campos obrigatórios no corpo:
- hora do conhecimento;
- severidade e mudanças de severidade, com hora;
- dados e titulares afetados (contagem, nunca a lista nominal);
- contenção com hora;
- comunicou ANPD? titulares? quando, ou por que não;
- link do postmortem.

## 7. Simulado de mesa (fazer 1 vez antes da abertura e depois 1 vez por semestre)

Cenário de referência: **"a chave de serviço do banco apareceu num print do Discord"**.
1. Cronometrar do "minuto 0" até a chave velha devolver 401 (runbook).
2. Decidir a severidade: exposta sem uso comprovado = S2; se o a trilha de auditoria ou os logs do provedor mostrarem uso = S1.
3. Preencher o modelo do §4 como se fosse real.
4. Anotar o tempo total e o que travou. Isso vira issue.

Resultado do simulado: _(preencher na primeira execução)_
