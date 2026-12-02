# Changelog

## 1.3.0 · 02/12/2026
- **5 pontos novos (189), sobre o que fica exposto no navegador:** E185 source maps fora de produção, F186 prefixo público (`VITE_`, `NEXT_PUBLIC_`…) nunca em segredo, B187 token e dado pessoal em `localStorage`/`sessionStorage` (aceitável só com CSP, JWT curto e rotação), B188 cookie de sessão HttpOnly + Secure + SameSite, A189 toda rota privada testada em aba anônima.
- G183: dado de usuário logado nunca vai para cache compartilhado.

## 1.2.1 · 02/12/2026
- Pacote de pagamentos: os 7 critérios que mais se esquecem (reserva atômica antes do provedor, valor/moeda/referência/loja na confirmação, soma dos estornos parciais, cartão fora do backend, autenticação de webhook por provedor, erro do provedor no log, seeds).
- Modelo de evidência: documento que contradiz o vivo é achado; revisão só do repositório classifica em confirmado no código / documentado mas não provado / contraditório / não verificado.

## 1.2.0 · 02/12/2026
- **5 pontos novos (184):** C180 superfície exposta da API (schemas, views, GraphQL, funções de extensão como `net.http_post`), C181 claim editável pelo usuário nunca decide permissão, G182 borda não contornável (`*.vercel.app` e cia.), G183 cache não serve resposta privada, F184 2FA em toda conta de provedor e tokens revisados.
- C29: "RLS ligada" não é prova de isolamento; só a chamada com dois usuários fecha.
- Pacote novo de Cloudflare; pacote Supabase com superfície exposta, metadata e fontes oficiais; fontes oficiais de Supabase, Cloudflare e pagamentos nas referências.
- Lição de campo: três das quatro contas que controlavam a produção estavam sem 2FA.

## 1.1.0 · 02/12/2026
Revisão a partir de uma leitura crítica externa do 1.0.
- **Limite do produto explícito:** auditoria guiada com evidência; não é pentest, certificação, PCI nem parecer jurídico (README, SKILL, relatório).
- **§0 Segurança operacional:** escopo escrito, ambiente, lista do que é proibido em produção (carga, força bruta, scan ativo, pagamento real, apagar dado) e freio.
- **Modelo de evidência:** cada ponto sai com resultado (✅ ❌ ◐ ⏳ ❔ N/A), evidência, ambiente (código, local, staging, produção), tipo e **limites da prova**. Placar e modelo de relatório atualizados.
- **10 pontos novos (179):** D170–D176 (máquina de estados, eventos fora de ordem, estorno, reconciliação externa, provedor ambíguo, ação admin de alto impacto, escopo PCI) e A177–A179 (RAG entre clientes, ferramentas do agente, dado enviado ao provedor de IA).
- **Ajustes de texto:** A2 (o status sozinho não prova IDOR), B21 (limite da prova do hash), Q167 (trial com mínimo de dado pessoal), K/L como sinais para revisar.
- **Novos:** pacotes por cenário (pagamentos, app com IA, Supabase, SaaS multi-tenant), exemplo de relatório de um app fictício, mapa parcial para OWASP ASVS 5.0 e API Top 10 (2023), tabela de ferramentas abertas, duas lições de campo.
- **CI de consistência:** `scripts/verificar-catalogo.mjs` confere IDs contínuos, as duas formas do catálogo, a contagem anunciada, o método em dia e os links relativos.

## 1.0.0 · 02/12/2026
- Primeira versão pública: 169 pontos em 17 blocos (A–Q), o método (10 regras, fases 0–7, severidade), padrões técnicos, triagem do SonarQube, lições de campo e modelos (relatório, prompt de conserto, plano de incidentes LGPD/ANPD e registro de tratamento).
