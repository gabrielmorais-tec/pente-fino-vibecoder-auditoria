# Metodologia das fontes (pontos 190–269)

> Parte do [Pente-fino Vibecoder](../README.md). Esta página diz **de onde veio** o catálogo expandido nas versões 1.4 e 1.5, e o que cada tipo de fonte sustenta. O CI verde do repositório atesta a consistência de IDs e contagens — **não** atesta validade técnica, jurídica nem revisão por especialistas independentes.

## Como a pesquisa foi feita
- **1.4 (pontos 190–245):** 86 buscas no Google Acadêmico (dez/2026), em inglês e português, restritas a trabalhos de **2020 em diante**: 1.658 resultados, 1.529 títulos únicos. Cada ponto cita a fonte principal com link.
- **1.5 (pontos 246–269):** pesquisa por tecnologia da stack de referência (Supabase/PostgREST, OAuth/MCP, TOTP, PIX, Cloudflare, PWA, pnpm, Deno). O Google Acadêmico limitou por CAPTCHA após 5 buscas; o restante saiu de busca direta nas fontes primárias: conferências (USENIX, CCS, NDSS, ACSAC, SIGMOD, SBC), arXiv, normas (PCI SSC, IETF, BCB, ANPD) e documentação oficial.
- **Verificação editorial antes de publicar:** as fontes mais carregadas de cada leva tiveram a existência conferida (página da conferência, arXiv ou o PDF), e os números citados foram limitados ao que o abstract ou o texto confirma. Ponto sem artigo forte está marcado como prática de pentest ou relato de indústria.

## Tipos de fonte e o que cada um sustenta
| Marca | O que é | O que sustenta |
|---|---|---|
| [artigo] | estudo revisado por pares ou preprint de grupo conhecido | que o risco existe, foi medido, e em que amostra e contexto |
| [norma] | RFC, PCI SSC, resolução de regulador | a exigência, NO escopo em que a norma se aplica |
| [doc oficial] | documentação do fornecedor da tecnologia | o comportamento da plataforma |
| [relato de indústria] | incidente documentado, relatório técnico | que o risco já aconteceu na prática |

Um estudo sobre uma amostra específica é evidência útil do risco — **não** uma obrigação automática para todo sistema. O que se aplica a cada software é decidido pelo perfil (as flags) e pelo dono, com o trade-off registrado (ver o modelo de evidência no [método](01-metodo.md)).

## Limitações conhecidas
- O catálogo **não** foi validado por revisão independente de especialistas; críticas e revisões são bem-vindas (ver [CONTRIBUTING](../CONTRIBUTING.md)).
- Preprints de 2026 podem mudar na versão final.
- A lista completa das buscas e títulos (CSV) será anexada em `docs/fontes/` quando consolidada.
