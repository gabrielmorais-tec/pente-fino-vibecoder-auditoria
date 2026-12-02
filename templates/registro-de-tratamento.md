# Modelo: registro das operações de tratamento (LGPD art. 37)

> Modelo do [Pente-fino Vibecoder](../README.md). ⚖️ Não é aconselhamento jurídico: valide as bases legais e os prazos com um advogado ou contador.
> **Monte a partir do catálogo do banco, não de memória.** Rode a query abaixo e escreva uma linha por dado pessoal que aparecer.

```sql
-- colunas com cara de dado pessoal (ajuste a expressão ao teu schema)
select table_name, string_agg(column_name, ', ' order by ordinal_position) colunas
from information_schema.columns
where table_schema = 'public'
  and column_name ~* '(email|nome|name|cpf|cnpj|document|phone|telefone|address|endereco|cep|city|birth|nascimento|ip|user_agent|pix|bank|conta|account|photo|image|lat|lng|kyc|mother|mae)'
  and column_name !~* '(_id$|^id$|_at$|status|count)'
group by table_name order by table_name;
```

**Controlador:** [RAZÃO SOCIAL] (CNPJ [00.000.000/0000-00]). **Encarregado:** [nome] ([e-mail]).

## Bases legais (LGPD)
- **Contrato:** execução de contrato com o titular (art. 7º, V).
- **Obrigação legal:** cumprimento de obrigação legal/regulatória (art. 7º, II). Exemplos: Marco Civil art. 15, guarda fiscal.
- **Legítimo interesse:** legítimo interesse (art. 7º, IX), com minimização e transparência.
- **Consentimento:** consentimento (art. 7º, I). Revogável a qualquer momento: use só quando nenhuma outra base couber.
- **Fraude (sensível):** prevenção à fraude em identificação e cadastro (art. 11, II, g). Típica da biometria de verificação de identidade.
- **Exercício de direitos:** exercício regular de direitos (art. 7º, VI).

## 1. [Titular 1: ex.: usuário/cliente que tem conta]

| Dado (tabela.coluna) | Finalidade | Base legal | Retenção | Quem acessa | Operadores |
|---|---|---|---|---|---|
| Nome, e-mail (`profiles`) | Conta e login | Contrato | Enquanto houver conta; anonimiza no encerramento | O próprio; admin | [banco, e-mail] |
| CPF/CNPJ (`…`) | [para quê] | [base] | [prazo] | [quem] | [quem] |
| IP + data/hora de acesso (`…`) | Marco Civil art. 15 | Obrigação legal | 6 meses (+ margem), expurgo automático | Só sob ordem judicial | [banco] |
| Transações (`…`) | Operar e guardar o histórico fiscal | Contrato + Obrigação legal | [ex.: 5 anos, confirmar com o contador] | O próprio; admin | [banco, provedor de pagamento] |
| … | | | | | |

## 2. [Titular 2: ex.: comprador/visitante sem conta]

| Dado | Finalidade | Base legal | Retenção | Quem acessa | Operadores |
|---|---|---|---|---|---|
| … | | | | | |

## 3. Dados técnicos de curta duração

| Dado | Finalidade | Retenção (com o job que apaga) |
|---|---|---|
| Tabela de rate limit | Limitar abuso | [ex.: expurgo horário] |
| … | | |

## 4. Operadores e transferência internacional (art. 33)

| Operador | Papel | Dados | Onde | DPA (onde está; incluso nos termos? qual plano?) |
|---|---|---|---|---|
| [banco/BaaS] | | | [região] | |
| [hospedagem] | | | | ⚠️ confira se o plano gratuito cobre DPA e uso comercial |
| [e-mail] | | | | |
| [IA] | | | | confira se treina com os teus dados |

## 5. Regras de manutenção
- Migration que cria coluna com dado pessoal **atualiza este registro no mesmo commit**.
- Prazo marcado "provisório" vira decisão escrita **e** expurgo automático.
- Revisão trimestral, com a data anotada.
