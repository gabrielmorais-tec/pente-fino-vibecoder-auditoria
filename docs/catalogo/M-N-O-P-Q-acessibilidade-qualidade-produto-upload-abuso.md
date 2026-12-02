# M · Acessibilidade · N · Qualidade de código · P · Upload · Q · Abuso por usuário comum · O · Produto e negócio

## M · Acessibilidade

| # | Ponto | Como provar |
|---|---|---|
| M141 | Texto alternativo | Imagem importante com `alt` que descreve; decorativa com `alt=""` |
| M142 | Contraste AA (4,5:1) | Meça a **cor real renderizada**, não a do design |
| M143 | Navegação só por teclado | Tab em toda a tela, com foco visível e ordem lógica |
| M144 | Labels e erros associados | Todo input com label; mensagem de erro ligada ao campo; `lang` na página |
| M145 | Lighthouse A11y ≥ 95 e axe sem violação séria | Inclusive no **fluxo de pagamento** |

## N · Qualidade de código e processo

| # | Ponto | Como provar |
|---|---|---|
| N146 | SonarQube: 0 vulnerabilidades reais, 0 hotspots não revisados | Veja `docs/04-sonarqube.md` (triagem com justificativa escrita) |
| N147 | Testes de segurança automatizados | Testes de sabotagem: o teste fica vermelho quando a proteção é removida |
| N148 | Revisão de toda mudança antes da main | Humano ou IA revisora; migration com revisão dupla |
| N149 | Gestão de vulnerabilidades | Todo achado vira issue com dono, prazo e prova |
| N150 | Typecheck estrito e lint no CI | `strict: true` e zero erro |

## P · Upload de arquivos `[UP]`

### P156 · SVG com script
**Como provar:** envie um SVG com `onload=alert(1)` → recusado.
**Como consertar:** SVG fora da allowlist, ou sanitizado no servidor.

### P157 · Zip bomb
**O risco:** 42 KB que viram 100 GB ao descompactar.
**Como consertar:** se aceita compactado (zip, docx, xlsx), limite o tamanho descompactado e o número de entradas, abortando no meio. Se não aceita: N/A pela allowlist.

### P158 · Imagem gigante
**O risco:** um arquivo de 1 MB com 20.000 × 20.000 px derruba quem processa ou quem exibe.
**Como consertar:** ler as dimensões pelo **cabeçalho** do arquivo e recusar acima de N megapixels antes de decodificar; redimensionar para o máximo útil.

### P159 · GPS no EXIF das fotos
**O risco:** foto de celular publicada com a localização de quem tirou (caso conhecido: um app expôs a localização das usuárias assim).
**Como provar:** suba uma foto real com localização e baixe o arquivo publicado: sem `Exif` e sem o tag GPS (0x8825).
**Como consertar:** reexportar a imagem num canvas (WebP/JPEG) antes do upload, ou limpar o metadado no servidor.

### P160 · Teu armazenamento como CDN grátis
**Como consertar:** cota de quantidade e de bytes por usuário (policy que conta os objetos da pasta) e nada de hotlink arbitrário.
**Armadilha (Postgres/Supabase):** subconsulta na própria tabela `storage.objects` dentro da policy dá recursão infinita (42P17). Conte numa função `security definer` que só olha a pasta do `auth.uid()`.

### P161 · PDF/HTML de phishing no teu domínio
**Como consertar:** MIME estrito, `Content-Disposition: attachment` para documento, servir os arquivos de um domínio separado e nunca HTML de usuário.

### P162 · MIME real, não o declarado
**Como consertar:** o `Content-Type` do upload vem do cliente; quando houver processamento, valide pelos magic bytes e sirva com `nosniff`.

## Q · Abuso por usuário comum (conta legítima usando mal)

### Q163 · IA chamada em loop `[IA]`
**Como provar:** rajada de mensagens → a N+1 cai na cota.
**Como consertar:** cota por usuário **por hora e por dia** e teto de custo global; estourou → resposta degradada (escala para humano), nunca 500.

### Q164 · Pedir o código de login 10 mil vezes
**Como consertar:** limite de **envio** (intervalo mínimo por usuário + teto por IP), separado do limite de tentativa.
**Armadilha:** o teto **global** de e-mail do provedor de auth, somado à cota diária do serviço de e-mail grátis, vira negação de serviço. Um atacante esgota a cota e nenhum alerta de segurança sai no resto do dia. Ajuste o teto antes e assine um plano pago antes de abrir ao público.

### Q165 · Teu chat como proxy da IA dele `[IA]`
**Como consertar:** endpoint de IA exige login, fica no escopo do produto, tem `max_tokens` curto e não repassa modelo, temperatura nem system prompt vindos do cliente.

### Q166 · Colar um livro inteiro `[IA]`
**Como consertar:** limite de caracteres na entrada e no histórico enviado.

### Q167 · Trial infinito `[REC]`
**Como consertar:** um teste grátis por pessoa, com o **mínimo de dado**: prefira a impressão do cartão que o provedor de pagamento já devolve a guardar CPF só para isso. Fingerprint de dispositivo é dado pessoal: precisa de base legal e aviso na Política. E-mail descartável não basta para impedir.

### Q168 · "Perdi o sinal depois de pagar" `[PAG]`
**Como consertar:** a confirmação vem do **webhook no servidor** + consulta ao provedor; a tela de sucesso lê o estado do banco, nunca confia no redirect.

### Q169 · Login social que esconde o e-mail
**Como consertar:** identifique a conta pelo **ID do provedor** (`sub`); o e-mail é contato, não chave (o "Entrar com a Apple" pode entregar um e-mail de relay).

## O · Produto e negócio (recomendação: não bloqueia o lançamento)

| # | Ponto |
|---|---|
| O151 | Onboarding guiado no primeiro acesso |
| O152 | Benchmark de concorrentes: preço, oferta e as reclamações dos clientes deles |
| O153 | Estrutura comercial que case com o ticket (low, médio e high ticket vendem diferente) |
| O154 | Canal de aquisição definido (prospecção, indicação, influência) |
| O155 | Fluxo de agentes por função no desenvolvimento (desenvolve, revisa, testa) |

## N · Pesquisa acadêmica 2020–2026 (acrescentados na 1.4)

### N238 · DAST e fuzzing de API no CI contra staging
**O que checar:** a cada deploy em staging roda um scanner dinâmico (ZAP baseline ou Nuclei) e um fuzzer guiado pelo OpenAPI (Schemathesis ou RESTler); achado high bloqueia.
**Como provar:** o job no CI com o relatório. Sabotagem: plantar um endpoint que devolve stack trace → o job falha.
**Fonte:** Rangnau et al. (2020). https://ieeexplore.ieee.org/abstract/document/9233212/

### N239 · Matriz de autorização testada automaticamente
**O que checar:** um teste automático que, para cada rota × papel (anon, usuário A, usuário B, admin), confere o status esperado; rota nova sem linha na matriz falha o teste.
**Como provar:** o teste no CI. Sabotagem: remover o check de dono de uma rota → o teste quebra.
**Fonte:** Huang et al. (CCS 2024). https://dl.acm.org/doi/abs/10.1145/3658644.3690227
