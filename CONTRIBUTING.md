# Como contribuir

Obrigado por querer melhorar o pente-fino.

## A regra de ouro
**Todo ponto novo vem com o "como provar".** Um ponto sem medição (comando, payload, query ou passo no navegador) não entra, porque "achar que está ok" é exatamente o que este catálogo existe para evitar.

## Como propor
1. Abra uma issue dizendo: o risco (o que dá errado), **como provar** (vermelho e verde), como consertar, **o ambiente recomendado** (código, local, staging ou produção não destrutiva), **os limites da prova** (o que ela não conclui) e a flag de perfil (`[PAG]`, `[IA]`…) se o ponto não vale para todo software.
2. Se for um caso real, **anonimize**: sem domínio, sem nome de empresa, sem ID de projeto, sem valores que identifiquem.
3. PR mudando o `skill/pente-fino/SKILL.md` (forma compacta) **e** o arquivo do bloco em `docs/catalogo/` (forma detalhada). Os IDs existentes não mudam; ponto novo ganha o próximo número livre. Atualize a contagem no README e rode `node scripts/verificar-catalogo.mjs` (o CI roda o mesmo).
4. Revisão de quem é da área (AppSec, pentest, jurídico) é muito bem-vinda: aponte o ponto pelo ID e diga o que a prova não cobre.

## O que não aceitamos
- Exploit pronto contra produto de terceiros.
- Conselho jurídico afirmado como certeza (cite a norma e recomende confirmar com profissional).
- Ponto que só repete outro com outras palavras: melhore o existente.

## Revisão periódica
Os pontos técnicos e legais são revistos a cada versão, com a data no CHANGELOG. Lei, norma e recurso de provedor mudam: se um ponto envelheceu, abra uma issue com a fonte nova.
