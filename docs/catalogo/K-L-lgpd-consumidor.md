# K · LGPD e Marco Civil `[BR]` · L · Consumidor, CDC e confiança

> ⚖️ **Isto não é aconselhamento jurídico.** Cada ponto aqui é um **sinal para revisar**, não uma conclusão automática de conformidade. É o checklist técnico do que um software brasileiro precisa ter, com a referência legal para você conferir com um advogado ou contador. Prazos de retenção, em especial, variam por setor.

## K · LGPD e Marco Civil

### K116 · Política de Privacidade publicada, datada e verdadeira
**Como provar:** a página abre **no domínio público** (cuidado com modo "em breve" que redireciona tudo para a home), tem data, e cada afirmação bate com o que o sistema faz de verdade.

### K117 · Base legal por tratamento (LGPD art. 7º; art. 11 para dado sensível)
**Como consertar:** para cada dado, escolha uma base: contrato, obrigação legal, legítimo interesse, consentimento… Biometria de verificação de identidade costuma usar "prevenção à fraude em identificação e cadastro" (art. 11, II, g).

### K118 · Finalidade documentada (registro das operações, art. 37)
**Como consertar:** uma tabela dado → finalidade → base legal → retenção → quem acessa → operador. Modelo pronto em `templates/registro-de-tratamento.md`. Monte **a partir do catálogo do banco**, não de memória.

### K119 · Minimização
**Como provar:** revise cada formulário campo a campo: precisa mesmo? (ex.: guardar só os 4 últimos dígitos da conta bancária.)

### K120 · Direitos dos titulares (art. 18)
**Como provar:** existe fluxo **real** para acessar, corrigir, portar (baixar os próprios dados), excluir/anonimizar e revogar consentimento.
**Atenção:** excluir não pode apagar o que a lei manda guardar (financeiro, fiscal): o padrão é **anonimizar** o pessoal e manter o transacional.

### K121 · Prazo de retenção e expurgo automático
**Como provar:** cada tabela tem um prazo escrito e um job que apaga o que venceu; o que foi enviado a um fornecedor (ex.: documentos de verificação de identidade) também é apagado lá depois de consumido.

### K122 · Contratos com os operadores (DPA) e transferência internacional (art. 33)
**Como provar:** para cada fornecedor que toca dado pessoal, saiba **onde** está o DPA. Em muitos planos self-serve ele vem embutido nos termos; **em alguns planos gratuitos não vem** (e o plano gratuito pode proibir uso comercial: leia os termos). Fornecedor de IA: confira se treina com os seus dados.

### K123 · Encarregado (DPO) e canal publicado
**Como provar:** a política diz quem é o encarregado e traz um **contato direto que funciona no site público** (LGPD art. 41). Um link para "a página de suporte" não basta se essa página não abrir no domínio público.

### K124 · Marco Civil art. 15: registro de acesso por 6 meses `[PJ]`
**O que a lei pede:** o provedor de aplicação constituído como pessoa jurídica guarda **IP + data/hora** de acesso por **6 meses**, sob sigilo.
**Como provar:** existe uma tabela fechada recebendo uma linha a cada login; o expurgo está provado (linha de 7 meses sai, de 5 fica). **Não assuma que o provedor de auth guarda:** o log de auditoria dele pode estar vazio. Receita no `docs/03` §5.6.

### K125 · Cookies e banner `[MKT]`
**Como provar:** recusar é tão fácil quanto aceitar; nada de analytics/pixel antes do consentimento.

### K126 · Inventário de terceiros `[MKT]`
**Como provar:** a lista de cada script de terceiro, o que ele coleta e se carrega antes do consentimento.

### K127 · Criptografia de dados sensíveis
**Como provar:** TLS em trânsito, disco criptografado no provedor, credencial com hash, token de terceiro cifrado na aplicação. A melhor cripto para dado proibido é **não ter o dado** (ex.: número de cartão).

### K128 · Auditoria de conformidade periódica
**Como consertar:** revisão datada (LGPD, CDC, Marco Civil) a cada trimestre ou a cada mudança grande.

## L · Consumidor, CDC e confiança `[B2C]` (vale quase sempre também para B2B)

| # | Ponto | Como provar |
|---|---|---|
| L129 | Termos de Uso publicados, datados e com aceite registrado | Página abre no domínio público; o aceite guarda data, versão e IP |
| L130 | Identificação do fornecedor (Decreto 7.962/13) | Razão social, CNPJ, cidade e contato no rodapé e nos Termos |
| L131 | Reembolso e cancelamento claros; arrependimento de 7 dias (CDC art. 49) | Fluxo real, com formulário que pergunta o motivo |
| L132 | Cancelar assinatura tão fácil quanto contratar `[REC]` | Mesmo número de cliques |
| L133 | Cobrança transparente e aviso antes de cobrar `[REC]` | Preço e taxas antes de pagar; e-mail antes da renovação e do fim do trial |
| L134 | Sem dark patterns | Recusa visível, sem checkbox pré-marcado, sem urgência falsa |
| L135 | Interface sem nada enganoso ou inútil | Revisão de tela por tela |
| L136 | Não prometer o que não entrega | Cada afirmação da landing conferida contra o produto (ou marcada "em breve") |
| L137 | Avaliações e depoimentos reais | Fonte de cada depoimento |
| L138 | Deixar claro onde usa IA `[IA]` | O usuário sabe quando fala com IA e o que acontece com os dados |
| L139 | Link para sair da lista de e-mails `[MKT]` | Em toda comunicação de marketing |
| L140 | Canal de contato funcionando | Mande um e-mail de teste e veja chegar |

## K · Pesquisa por tecnologia da stack (acrescentado na 1.5)

### K265 · Política de segurança cibernética escrita `[PAG]` `[BR]`
**O que checar:** existe uma política aprovada pela direção com objetivos, controles, classificação de dados, critérios de incidente relevante e registro de incidentes. Para instituição de pagamento autorizada pelo BCB é obrigatória (Res. BCB 85/2021, art. 3º); para as demais é a referência de mercado.
**Como provar:** o documento com data e versão + o registro de incidentes com causa e impacto.
**Fonte:** [norma] Resolução BCB nº 85/2021 (fonte oficial): https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20BCB&numero=85
**Escopo:** obrigatória para instituição de pagamento **autorizada** pelo BCB. Para quem não é regulado, é referência de boa prática — não a apresente como obrigação legal.
