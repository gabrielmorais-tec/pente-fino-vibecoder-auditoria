# H · Operação

> Segurança não é só não ser invadido: é voltar ao ar quando algo dá errado e saber que deu errado antes do cliente.

### H71 · CI verde obrigatório na main
**Como provar:** a proteção do branch exige o CI; o CI roda typecheck, lint, testes, audit e secret scan.

### H72 · Deploy reproduzível e rollback ensaiado
**Como provar:** push → build sem passo manual; voltar para o deploy anterior em 1 clique **já foi feito uma vez** fora de crise.

### H73 · Migrations versionadas e revisadas
**Como provar:** toda mudança de banco está num arquivo de migration no repo e registrada na tabela de migrations. "Rollback" = migration corretiva (forward-only).
**Como consertar:** o rito do `docs/03` §5.7: pré-condição, prova de ida e volta, aplicar o arquivo byte a byte.

### H74 · Backup automático fora da máquina pessoal
**O risco:** o "backup diário" roda no PC do dono e para quando o PC está desligado. Ninguém percebe até precisar.
**Como provar:** o job agendado (CI ou serviço gerenciado) gerou artefato criptografado nos últimos dias; uma falha gera alerta; **restauração ensaiada** num banco limpo com as contagens batendo com produção.
**Como consertar:** receita no `docs/03` §5.4.

### H75 · Cópia em segundo lugar
**Como consertar:** regra 3-2-1 mínima: o backup não mora só no lugar que pode morrer junto com o banco.

### H76 · Logs seguros
**Como provar:** amostre os logs: nada de senha, token, número de documento ou corpo inteiro de requisição com dado pessoal.

### H77 · Monitoramento e alertas
**Como provar:** dispare 1 evento real (troca de senha, erro forçado, monitor de uptime caindo) e cronometre o alerta chegando.
**Como consertar:** monitor de uptime externo, sentinela de erro (Sentry ou similar), alertas de segurança por canal independente.

### H78 · Observabilidade de lentidão
**Como provar:** você sabe o p95 e o p99 das rotas principais (logs do gateway, tracing com OpenTelemetry).

### H79 · Runbook de recuperação
**Como consertar:** 1 página por cenário (banco perdido, deploy ruim, credencial vazada, DNS fora), e cada passo executado ao menos uma vez fora de crise.

### H80 · Resposta a incidentes em 5 fases
**Como provar:** existe o plano: detectar → conter → erradicar → recuperar → aprender (modelo em `templates/plano-de-incidentes.md`). Os incidentes ficam registrados, inclusive os não comunicados.

### H81 · Comunicar os afetados `[BR]`
**O que a lei pede:** incidente com risco relevante a titulares deve ser comunicado à **ANPD e aos titulares em 3 dias úteis** (Resolução CD/ANPD nº 15/2024; complemento em 20 dias úteis; registro guardado por 5 anos).
**Como provar:** os modelos de comunicação estão prontos antes do incidente.

### H82 · Crons idempotentes e com marca d'água
**O risco:** um cron por minuto que varre a base inteira vira o maior consumidor do banco.
**Como consertar:** olhar só o que mudou desde a última marca (com folga de alguns minutos), uma passada completa de hora em hora como rede de segurança, e a marca só avança se a passada inteira deu certo.

### H83 · Gates e dependências externas revisados
**O risco:** um fornecedor trocado deixa para trás textos, gates e checagens apontando para o antigo.
**Como consertar:** a cada troca de provedor, um item que cancela os gates antigos por escrito.

## H · Pesquisa acadêmica 2020–2026 (acrescentados na 1.4)

### H236 · Backup que o atacante (ou o agente) não consegue apagar, e restauração ensaiada
**O que checar:** o backup usa credencial separada da produção, de preferência imutável (object lock/retenção); a restauração completa foi feita num banco limpo, com data registrada. O H74/H75 cobrem existir e ter cópia; este cobre sobreviver a uma credencial comprometida.
**Como provar:** com a credencial de produção, tentar apagar o backup → negado; o registro da última restauração tem menos de 90 dias.
**Fonte:** Bhatt (2026), caso PocketOS: uma chamada de API apagou o volume de produção e os backups juntos.

### H237 · Modelo de ameaças de uma página por fluxo crítico
**O que checar:** antes do lançamento, cada fluxo crítico (login, pagamento, upload, agente de IA) tem uma página com STRIDE: quem ataca, o que pode dar errado, qual ponto do catálogo cobre cada risco.
**Como provar:** `threat-model.md` no repositório, com data.
**Fonte:** Mauri & Damiani (2022). https://www.mdpi.com/1424-8220/22/17/6662

## H · Pesquisa por tecnologia da stack (acrescentados na 1.5)

### H268 · Teto de gasto em todo serviço cobrado por uso
**O que checar:** IA, serverless, SMS, e-mail e banco têm limite de gasto **no painel do provedor** (hard cap ou alerta) e chave separada por ambiente. O Q163 limita por usuário; este protege a conta inteira, inclusive contra chave vazada (*denial-of-wallet*).
**Como provar:** print do limite configurado em cada provedor + um alerta de teste disparado.
**Fonte:** [artigo] Kelly et al., *Denial of Wallet* (2021), https://arxiv.org/abs/2104.08031

### H269 · O plano de cada provedor permite uso comercial
**O que checar:** hospedagem, banco, e-mail e IA num plano cujos termos permitem uso comercial e o volume esperado — evita suspensão em produção.
**Como provar:** tabela "provedor → plano → cláusula de uso comercial → link".
**Fonte:** [doc oficial] Vercel, *Fair Use Guidelines* (Hobby é pessoal e não comercial): https://vercel.com/docs/limits/fair-use-guidelines
