# Lições de campo

> Parte do [Pente-fino Vibecoder](../README.md). Texto-fonte: [`skill/pente-fino/SKILL.md`](../skill/pente-fino/SKILL.md).

Casos que aconteceram de verdade num produto em produção (anonimizados). Cada um virou um ponto do catálogo ou uma regra do método.

## 8. Lições de campo (casos reais, anonimizados — confira sempre)

- **Rate limit "todas as requisições" = erro 1015 para visitante legítimo.** A landing fazia 250 requisições ao rolar; regra de 100/10 s por IP bloqueava quem rolava rápido, e as imagens tomavam 429. Sintomas que pareciam bugs diferentes ("imagens somem", "aparece texto no lugar da imagem", "F5 piora") eram a mesma causa: o navegador mostrava o `alt` das imagens bloqueadas. **Dois sintomas, procure uma causa.**
- **Lighthouse não pega isso**: ele carrega a página uma vez. Sempre role a página inteira no navegador real e dê F5 várias vezes olhando o Network.
- **Profile antes de culpar**: o TBT alto não era decodificação nem blur — era layout do documento inteiro; `content-visibility` resolveu.
- **Logs de auth podem estar vazios** (`auth.audit_log_entries` = 0): quem assume que "o Supabase guarda" descumpre o Marco Civil.
- **Conta de teste do e2e era admin em produção**, com senha que já tinha vazado no git.
- **Backup "diário" dependia do PC do dono estar ligado** às 03:00 — e ninguém saberia se falhasse.
- **Crons por minuto dominam o banco**: varrer tudo a cada minuto não escala; marca d'água + passada completa de hora em hora.
- **Gates envelhecem**: provedor trocado/banido deixa gates e textos órfãos — revalide antes de cobrar.
- **Terminal corrompe UTF-8**: migration se aplica do arquivo, nunca retranscrita.
- **Deploy BUILDING ≠ no ar**: confirme READY pela API antes de medir "depois".
- **Recursos de CDN "de performance"** (Early Hints, Rocket Loader, Bot Fight) mudam o comportamento: meça cada um no navegador real; o script do Bot Fight custa 100–300 ms.
- **O e2e rodava contra o banco de PRODUÇÃO** (front local, `.env` de produção) e gravava valores fixos na régua de risco viva (uma taxa de negócio zerada virava um valor fixo antigo). Confira para onde cada bateria aponta; trava que recusa o ref de produção, e teste nunca impõe número de negócio (lê e devolve).
- **Migration sem base local**: as migrations históricas não constroem um banco do zero (correções de dado, provas que exigem linha, pinos de md5). A stack de teste nasce de um `supabase db dump` (schema-only) do vivo + seed — varrido por segredos antes de commitar.
- **Prova de migration com contagem GLOBAL quebra no vivo**: o espelho vazio passa, o banco real tem linhas elegíveis (ex.: registros de teste antigos) e o total diverge. A prova conta a base viva antes das fixtures e afirma `base + fixture`. Foi o rito (apply com prova embutida) que barrou — o auditor tinha aprovado.
- **Upload público sem limpeza de metadados**: allowlist de MIME e limite de bytes não bastam — foto de celular publica o GPS de quem fotografou.
