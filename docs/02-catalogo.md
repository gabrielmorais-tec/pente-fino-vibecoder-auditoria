# O catálogo: índice

> Os 269 pontos estão no [`SKILL.md`](../skill/pente-fino/SKILL.md) em forma compacta, que é o que a IA lê. Aqui estão **detalhados**: o risco, como provar e como consertar.
> Os IDs são **letra do bloco + número** (ex.: `E54`) e são estáveis: use-os em issues, relatórios e verificações automáticas.

| Bloco | Pontos | Arquivo |
|---|---|---|
| **A** · Ataques: como alguém invadiria o app | A1–A20, A177–A179 `[IA]`, A189–A209 | [A-ataques.md](catalogo/A-ataques.md) |
| **B** · Autenticação e sessão | B21–B28, B187–B188, B210–B219, B257–B261 | [B-C-D…](catalogo/B-C-D-autenticacao-autorizacao-dinheiro.md#b--autenticação-e-sessão) |
| **C** · Autorização e dados | C29–C36, C180–C181, C220, C246–C248, C250 | [B-C-D…](catalogo/B-C-D-autenticacao-autorizacao-dinheiro.md#c--autorização-e-dados) |
| **D** · Dinheiro `[PAG]` | D37–D45, D170–D176, D262–D264 | [B-C-D…](catalogo/B-C-D-autenticacao-autorizacao-dinheiro.md#d--dinheiro-pag) |
| **E** · Bordas: API, webhooks, CORS, rate limit, headers | E46–E56, E185, E221–E225, E252–E254 | [E-F-G…](catalogo/E-F-G-bordas-segredos-infra.md) |
| **F** · Segredos, dependências, cadeia de suprimento | F57–F64, F184, F186, F226–F231, F249, F255–F256 | [E-F-G…](catalogo/E-F-G-bordas-segredos-infra.md#f--segredos-dependências-e-cadeia-de-suprimento) |
| **G** · Infra, TLS, DNS, e-mail | G65–G70, G182–G183, G232–G235 | [E-F-G…](catalogo/E-F-G-bordas-segredos-infra.md#g--infra-tls-dns-e-mail) |
| **H** · Operação | H71–H83, H236–H237, H268–H269 | [H-operacao.md](catalogo/H-operacao.md) |
| **I** · Performance no front-end | I84–I103, I240–I242, I266–I267 | [I-J-performance.md](catalogo/I-J-performance.md) |
| **J** · Performance no back-end e no banco | J104–J115, J243–J245, J251 | [I-J-performance.md](catalogo/I-J-performance.md#j--back-end-e-banco) |
| **K** · LGPD e Marco Civil `[BR]` | K116–K128, K265 | [K-L…](catalogo/K-L-lgpd-consumidor.md) |
| **L** · Consumidor, CDC e confiança | L129–L140 | [K-L…](catalogo/K-L-lgpd-consumidor.md#l--consumidor-cdc-e-confiança-b2c-vale-quase-sempre-também-para-b2b) |
| **M** · Acessibilidade | M141–M145 | [M-N-O-P-Q…](catalogo/M-N-O-P-Q-acessibilidade-qualidade-produto-upload-abuso.md) |
| **N** · Qualidade de código e processo | N146–N150, N238–N239 | [M-N-O-P-Q…](catalogo/M-N-O-P-Q-acessibilidade-qualidade-produto-upload-abuso.md#n--qualidade-de-código-e-processo) |
| **P** · Upload de arquivos `[UP]` | P156–P162 | [M-N-O-P-Q…](catalogo/M-N-O-P-Q-acessibilidade-qualidade-produto-upload-abuso.md#p--upload-de-arquivos-up) |
| **Q** · Abuso por usuário comum | Q163–Q169 | [M-N-O-P-Q…](catalogo/M-N-O-P-Q-acessibilidade-qualidade-produto-upload-abuso.md#q--abuso-por-usuário-comum-conta-legítima-usando-mal) |
| **O** · Produto e negócio *(não bloqueia o GO)* | O151–O155 | [M-N-O-P-Q…](catalogo/M-N-O-P-Q-acessibilidade-qualidade-produto-upload-abuso.md#o--produto-e-negócio-recomendação-não-bloqueia-o-lançamento) |

## As flags do perfil (decidem o que se aplica)

| Flag | O software… |
|---|---|
| `[PAG]` | cobra, credita ou movimenta dinheiro |
| `[IA]` | usa LLM/agente (chat, suporte, MCP) |
| `[UP]` | aceita upload de arquivo |
| `[MT]` | é multi-tenant |
| `[ADM]` | tem painel administrativo |
| `[API]` | expõe API pública ou webhooks |
| `[B2C]` | atende consumidor final |
| `[REC]` | tem cobrança recorrente |
| `[MKT]` | usa e-mail marketing, pixels ou analytics de terceiros |
| `[BR]` | opera no Brasil |
| `[PJ]` | é operado por pessoa jurídica |
| `[SELF]` | roda em servidor próprio (VPS, Docker, proxy que você configura) — na Vercel/Supabase gerenciados, isso é do provedor |
| `[PWA]` | app com service worker ou Web Push |

Ponto sem flag = vale para todo software.

## Por que A177 vem depois de Q169
O número é global e **estável**: ponto novo ganha o próximo número livre, no bloco a que pertence. Assim um ID citado numa issue antiga nunca muda de significado. A contagem é conferida no CI ([`scripts/verificar-catalogo.mjs`](../scripts/verificar-catalogo.mjs)).
