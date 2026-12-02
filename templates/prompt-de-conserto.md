# Modelo: prompt único de conserto (para a IA que codifica)

> Modelo do [Pente-fino Vibecoder](../README.md). Um prompt por lote, com uma seção por achado. Funciona com Claude Code, Cursor, Codex, Windsurf ou um humano.

```
Lote [N] da auditoria ([data]). Cada achado tem a medição e o "como verificar" na issue; leia antes de começar.

Regras:
- Nada de push, deploy ou mudança no banco de produção: quem faz isso é o dono, depois da revisão.
- Um commit por achado; testes, lint e typecheck verdes antes de cada commit.
- Migration: pré-condição que exige o estado esperado, prova de ida e volta numa subtransação desfeita,
  e a prova conta o que JÁ existe no banco antes de semear (afirma "base + semeado", nunca o total).
- Divergência medida vale mais que este texto: diga o que mediu e siga o medido.
- Todo conserto vem com um teste que fica VERMELHO sem o conserto (sabotagem) e VERDE com ele.

## 1. [ID] · [título]
Medido: [o que o auditor viu, com o comando].
Tarefa: [o que mudar, onde].
Prova: [o teste e a medição que mostram que está consertado].

## 2. …

Ordem sugerida: [1, 3, 2…] (dinheiro e credencial primeiro, cosmético por último).
Relatório no fim: por item, o commit, os arquivos, como provou e o que ficou de fora.
```
