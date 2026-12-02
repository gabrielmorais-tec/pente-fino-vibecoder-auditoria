# Pacote: pagamentos `[PAG]`

> Para gateway, marketplace, carteira ou qualquer app que recebe, guarda ou repassa dinheiro de terceiros. Bloqueia o GO: qualquer 🟠 aberto aqui.

## Os pontos, na ordem do dinheiro

| Etapa | Pontos | A evidência que fecha |
|---|---|---|
| **Entrada do pedido** | A4, A5, A7, A20, D43 | payload adulterado (preço, quantidade, campos extras) → recusado; POST repetido com a mesma Idempotency-Key → um efeito |
| **Estado da transação** | D170, D171 | lista de transições escrita; cada transição proibida, como service_role → recusada; eventos reenviados fora de ordem → mesmo estado final |
| **Confirmação** | A6, D40, D41, E46, Q168 | webhook sem assinatura → 401; assinatura válida com pagamento inexistente no provedor → nada creditado; o mesmo evento 3× → 1 crédito |
| **Razão e saldo** | D37, D38, D39, D45 | UPDATE/DELETE no razão → negado; 10 saques paralelos → só os que cabem; saldo = soma do razão em todas as carteiras |
| **Estorno e contestação** | D172, D170 | estorno > pago → recusado; parciais somando > total → recusado; contestação não regride estado terminal |
| **Provedor** | D174, E56, D173 | timeout simulado após o aceite → uma cobrança só; job diário sistema × provedor com alerta de divergência |
| **Isolamento** | A2, A15, E48 | chave/token do lojista A não lê nem altera transação de B, por todas as rotas da API |
| **Operação humana** | D175, B22, C34 | saque manual e troca de conta bancária com aal2, trilha antes/depois e alerta |
| **Cartão** | D44, D176 | Luhn no corpo cru → 422; varredura no banco = 0; página de escopo PCI validada com o provedor |
| **Teste × real** | D42, B28 | cobrança de teste marcada como paga → a função de crédito recusa |

## Os critérios que fecham (os mais esquecidos)
1. **Reserva atômica antes da chamada externa:** a cobrança/pedido muda de estado no banco (com lock ou transição condicional) **antes** de chamar o provedor; duas chamadas concorrentes → uma cobrança só, inclusive com timeout depois do aceite (D174).
2. **Confirmação confere valor, moeda, referência e loja/conta**, não só o status, em **cada** adapter de provedor (D41).
3. **Estorno parcial soma:** os anteriores + o novo ≤ o pago, sob concorrência, com lock na cobrança (D172).
4. **Cartão nunca atravessa o teu backend:** tokenização ou campo hospedado do provedor; se PAN/CVV chegam ao servidor, procure-os em logs, filas, erros, traces e gravações de requisição (D44, D176).
5. **Webhook por provedor:** uma tabela com o método de autenticação de cada um; sem assinatura → o corpo é só gatilho, com rate limit, e o corpo cru não é guardado (ou é, com expurgo e acesso restrito) (E46, D41).
6. **Erro do provedor não vaza:** a exceção não embute o JSON de resposta do provedor (pode ter dado pessoal); cliente recebe mensagem estável, log recebe campos permitidos + id de correlação (E49).
7. **Seeds e credenciais de demonstração:** o seed recusa rodar em produção, não imprime senha/TOTP e não tem credencial utilizável fora do local (B28, F57).

## A bateria de testes (adaptada do OWASP)
Em **local ou staging**, um teste automatizado por caso. Esperado em todos: recusado ou sem efeito.
- **Carrinho e valor (A4, A5, A20):** quantidade negativa e decimal; parâmetro duplicado (`quantity=5&quantity=4`); `price`/`amount` injetado no corpo; total 0 e 0,01 (existe valor mínimo?); moeda trocada mantendo o número; doação ou campo opcional negativo.
- **Fluxo (A6, Q168):** produto ou frete alterado depois do cupom; item acrescentado depois de iniciado o pagamento; página de sucesso aberta direto e repetida; redirect de retorno adulterado.
- **Concorrência (A7, D38, D40):** a mesma confirmação em paralelo; o mesmo callback em paralelo; débitos simultâneos que gastam o saldo inteiro cada um; o mesmo cupom ou token de uso único em paralelo.
- **Transferência (D39):** de uma conta para ela mesma (cria valor?); lote com total positivo e itens negativos.
- **Confirmação (D41):** consulta ao provedor confere **valor, moeda e o id do teu pedido**, não só o status; evento tardio reconcilia o estado em vez de ser descartado porque o checkout venceu.
- **Cartão de teste (D42):** número de teste do provedor aceito em produção = configuração errada.

## Os alertas que valem a pena (D173, H77)
- Pedido "pago" sem confirmação correspondente do provedor.
- Muitos callbacks para o mesmo pedido.
- Falhas repetidas com os mesmos dados (cara de teste de cartão roubado).
- Log com id do callback, resultado da validação e o pedido; **nunca** o corpo cru, o cabeçalho ou dado de cartão.

Fontes: [OWASP Third Party Payment Gateway Integration Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Payment_Gateway_Integration_Cheat_Sheet.html) · [OWASP WSTG: Test Payment Functionality](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/10-Business_Logic_Testing/10-Test-Payment-Functionality). Testes contra o gateway de terceiros só com autorização escrita dele.

## Armadilhas que já aconteceram
- O gatilho de transição valia só para o usuário logado; o job interno (service_role) podia levar "pago" de volta a "expirado".
- "A renovação fica bloqueada pelo gatilho do banco" — mas quem renovava era o provedor, sem criar linha. Afirmação sobre outro sistema se mede.
- A reconciliação interna (saldo × razão) estava verde e ninguém comparava com o que o provedor liquidou.

## Não é
Conformidade PCI DSS, aprovação do Banco Central nem parecer do adquirente. É a parte técnica que você consegue provar sozinho.
