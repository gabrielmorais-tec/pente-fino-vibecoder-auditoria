# Referências e ferramentas

> Parte do [Pente-fino Vibecoder](../README.md). Este mapa é de **referência e cobertura parcial**: ele ajuda a achar o que falta, mas não transforma o pente-fino numa certificação OWASP nem o contrário.

## 1. Mapa para o OWASP (por bloco, parcial)

| Bloco | OWASP ASVS 5.0 (capítulos) | OWASP API Security Top 10 (2023) |
|---|---|---|
| **A** · Ataques | V1 Encoding and Sanitization, V2 Validation and Business Logic, V3 Web Frontend Security, V5 File Handling, V8 Authorization | API1 BOLA (A2, A15), API3 BOPLA (A20), API5 BFLA (A1), API7 SSRF (A17) |
| **B** · Autenticação e sessão | V6 Authentication, V7 Session Management, V9 Self-contained Tokens, V10 OAuth and OIDC | API2 Broken Authentication |
| **C** · Autorização e dados | V8 Authorization, V14 Data Protection, V16 Security Logging | API1, API5 |
| **D** · Dinheiro | V2 Validation and Business Logic | API6 Unrestricted Access to Sensitive Business Flows |
| **E** · Bordas | V4 API and Web Service, V3 Web Frontend Security, V12 Secure Communication | API4 Unrestricted Resource Consumption, API8 Security Misconfiguration, API10 Unsafe Consumption of APIs |
| **F** · Segredos e dependências | V11 Cryptography, V13 Configuration, V15 Secure Coding and Architecture | API8, API9 Improper Inventory Management |
| **G** · Infra, TLS, DNS | V12 Secure Communication, V13 Configuration | API8 |
| **H** · Operação | V16 Security Logging and Error Handling | API9 |
| **P** · Upload | V5 File Handling | API4 |
| **Q** · Abuso | V2 Validation and Business Logic | API4, API6 |

O que **não** tem par no OWASP e é o diferencial daqui: o bloco K/L (LGPD, Marco Civil, CDC), performance (I/J), acessibilidade (M) e o rito de prova (o modelo de evidência).

Fontes: [OWASP ASVS](https://github.com/OWASP/ASVS) · [índice ASVS 5.0 das Cheat Sheets](https://cheatsheetseries.owasp.org/IndexASVS.html) · [OWASP API Security](https://github.com/OWASP/API-Security) · [OWASP WSTG](https://github.com/OWASP/wstg) (procedimentos de teste) · [OWASP Cheat Sheet Series](https://github.com/OWASP/CheatSheetSeries) (o "como consertar" com mais profundidade).

## 2. Ferramentas abertas que automatizam parte da prova

Nenhuma delas certifica nada. Elas transformam alguns pontos em verificação repetível. **Ativo = só em local ou staging** (ver §0 do [método](01-metodo.md)).

| Ferramenta | Onde roda | Pontos que ajuda a provar | Limite |
|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) | CI, histórico inteiro | A13, F60 | acha o padrão; não prova que a chave morreu (F59) |
| [Semgrep](https://github.com/semgrep/semgrep) | CI | A3, A11, A14, A20, N147 | análise estática: não vê runtime nem config |
| [OSV-Scanner](https://github.com/google/osv-scanner) | CI | F61 | complementa o `audit` do gerenciador, não substitui |
| [Trivy](https://github.com/aquasecurity/trivy) | CI | F61, G (se houver imagem ou IaC) | sem container/IaC, pouco a acrescentar |
| [OWASP ZAP](https://github.com/zaproxy/zaproxy) | baseline **passivo** em produção; ativo só em staging | E55 (headers), A11, A19 | o passivo não ataca; o ativo pode alterar dado |
| [Schemathesis](https://github.com/schemathesis/schemathesis) | local/staging, sobre o OpenAPI | E48–E49, A5, A20 | só o que o contrato descreve |
| [pgTAP](https://github.com/theory/pgtap) | local/CI | C29–C31, D37, D39, D170 | testa o schema que você carregou, não o vivo |
| [Grafana k6](https://github.com/grafana/k6) | local/staging, com cenário e teto | E53, J104–J115, Q163–Q164 | carga em produção sem plano é ataque |
| [Promptfoo](https://github.com/promptfoo/promptfoo) | staging | A10, A177–A179, Q163, Q165–Q166 | uma rodada verde não é garantia; repita a cada mudança de prompt |
| [OpenSSF Scorecard](https://github.com/ossf/scorecard) | CI, no repositório | F61, F63, N148 | avalia práticas do repo, não o app |

Confira a licença de cada projeto antes de copiar trechos; aqui só há links e adaptação de ideias.
