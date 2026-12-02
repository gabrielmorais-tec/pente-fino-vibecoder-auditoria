# Pacote: app com IA `[IA]`

> Chat, suporte com IA, RAG, agentes com ferramentas, servidor MCP.

| Risco | Pontos | A evidência que fecha |
|---|---|---|
| A IA faz o que o usuário não pode | A10, A178, C32 | pedido pela IA de algo negado na tela → o servidor nega; ação com efeito → pede confirmação humana |
| Vazamento entre clientes | A177, A15 | usuário A pergunta sobre documento de B → nada; a query da busca tem o filtro de dono |
| Dado demais para o provedor | A179, K119, K122, K126 | payload registrado em teste sem CPF/cartão/segredo; retenção/treino configurados; provedor no registro de tratamento |
| Conta de IA estourada | Q163, Q165, Q166, E53 | rajada → cota por hora e por dia; entrada gigante → recusada com mensagem; parâmetros do cliente (modelo, temperatura, system prompt) ignorados |
| Injeção indireta | A10 | instrução escondida num documento/página que a IA lê → ignorada; as ferramentas continuam no escopo do usuário |

**Ferramenta:** [Promptfoo](https://github.com/promptfoo/promptfoo) em staging, com os casos acima como suíte fixa, rodada a cada mudança de prompt ou de modelo. Uma rodada verde é evidência repetível, não garantia.
