# Pacote: SaaS multi-tenant `[MT]`

> Vários clientes no mesmo banco. O pior erro aqui não é invasão: é um cliente ver o dado do outro por engano.

| Risco | Pontos | A evidência que fecha |
|---|---|---|
| Dado de um tenant no outro | A15, A2, C29 | usuário do tenant A, por **todas** as rotas e RPCs, lê/edita/apaga recurso de B → 0 linhas / negado |
| Papel errado dentro do tenant | A8, A20, C32, C33 | membro comum manda `role: "owner"` → ignorado; função checa o papel dentro dela |
| Chave de API de um tenant alcançando outro | E48 | token do tenant A em recurso de B → negado, com o mesmo 401/404 de inexistente |
| Busca, relatório, exportação | A177, K120 | exportação e busca filtram por tenant no servidor; teste com dois tenants |
| Jobs e crons | H82, D170 | job roda com service_role: cada consulta dele filtra por tenant ou é global de propósito, escrito |
| Encerramento de conta | K120, K121 | encerrar o tenant A não apaga nem anonimiza nada do B; o financeiro fica pelo prazo legal |

**Dica:** monte um fixture com dois tenants e dois papéis por tenant, e rode a bateria A×B a cada mudança de policy. É o teste que mais paga.
