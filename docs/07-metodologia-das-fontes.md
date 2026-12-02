# Metodologia das fontes (pontos 190–269)

> Parte do [Pente-fino Vibecoder](../README.md). Esta página diz **de onde veio** o catálogo expandido nas versões 1.4 e 1.5, com que rigor as fontes foram conferidas e o que cada tipo de fonte sustenta. O registro completo está em [`fontes/fontes-190-269.md`](fontes/fontes-190-269.md) (124 fontes, uma por linha, com tipo, data de consulta, a afirmação exata que cada uma sustenta e as limitações) e em [`fontes/artigos-google-academico.csv`](fontes/artigos-google-academico.csv) (as 86 buscas e 1.702 resultados). O CI verde do repositório atesta a consistência de IDs e contagens — **não** atesta validade técnica, jurídica nem revisão por especialistas independentes.

## Como a pesquisa foi feita
- **1.4 (pontos 190–245):** 86 buscas no Google Acadêmico (02/12/2026; 80 em inglês, 6 em português), restritas a trabalhos de **2020 em diante**, até 20 resultados por busca: **1.702 resultados, 1.567 títulos únicos**. A seleção inicial foi por título e trecho; os detalhes dos pontos foram conferidos depois (ver Reconferência).
- **1.5 (pontos 246–269):** pesquisa por tecnologia da stack de referência. O Google Acadêmico limitou por CAPTCHA após 5 buscas (que se perderam e **não sustentam ponto nenhum**); o restante saiu de busca direta nas fontes primárias: conferências (USENIX, ACM, NDSS, ACSAC, AAAI, SBC), arXiv, normas (IETF, PCI SSC, BCB, ANPD, FCA) e documentação oficial — por isso a leva 2 tem proporcionalmente mais normas e documentação oficial.
- **Reconferência (02/12/2026, à tarde):** números e citações conferidos no texto original (PDF ou página de resumo); metadados conferidos na API do Crossref e no arXiv. Regras: número só com a passagem exata; preprint marcado como preprint (com a versão publicada ao lado quando existe); **nada completado de memória**. A reconferência **corrigiu números e referências** das entregas anteriores e produziu uma lista de **afirmações sem fonte conferida** — as correções estão em seções próprias do [registro de fontes](fontes/fontes-190-269.md) e foram aplicadas ao catálogo na versão 1.7.
- **Leitura parcial declarada:** cerca de metade das fontes da primeira leva foi vista só pelo título e pelo trecho do buscador, e isso está **marcado linha a linha**. Essas fontes sustentam o tema do ponto, não os detalhes.
- O CSV público não traz os trechos (snippets) do buscador, por serem texto dos autores.

## Tipos de fonte e o que cada um sustenta
| Marca | O que é | O que sustenta |
|---|---|---|
| [artigo] | estudo revisado por pares ou preprint de grupo conhecido | que o risco existe, foi medido, e em que amostra e contexto |
| [norma] | RFC, PCI SSC, resolução de regulador | a exigência, NO escopo em que a norma se aplica |
| [doc oficial] | documentação do fornecedor da tecnologia | o comportamento da plataforma |
| [relato de indústria] | incidente documentado, relatório técnico, relato de usuário | que o risco já aconteceu na prática |

Um estudo sobre uma amostra específica é evidência útil do risco — **não** uma obrigação automática para todo sistema. O que se aplica a cada software é decidido pelo perfil (as flags) e pelo dono, com o trade-off registrado (ver o modelo de evidência no [método](01-metodo.md)).

## Limitações conhecidas
- O catálogo é **informado pela literatura, não "comprovado" por ela**: a fonte sustenta o risco e, às vezes, a eficácia de um controle num contexto medido. Nenhuma fonte garante que o controle torna um sistema invulnerável.
- O catálogo **não** foi validado por revisão independente de especialistas; críticas e revisões são bem-vindas (ver [CONTRIBUTING](../CONTRIBUTING.md)).
- Preprints podem mudar na versão final; afirmações que ficaram **sem** fonte conferida estão listadas no registro e, no catálogo, aparecem rebaixadas a "prática recomendada" ou com a norma que as sustenta.
- Fontes citadas de segunda mão (via um relatório) estão marcadas como tal no registro.
