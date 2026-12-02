# SonarQube: operacional e triagem

> Parte do [Pente-fino Vibecoder](../README.md). Texto-fonte: [`skill/pente-fino/SKILL.md`](../skill/pente-fino/SKILL.md).

## 6. SonarQube — operacional e triagem
- Subir local: `docker run -d --name sonarqube -p 9000:9000 sonarqube:community` (trocar admin/admin).
- Scanner: `docker run --rm -v "$PROJ:/usr/src" sonarsource/sonar-scanner-cli -Dsonar.host.url=http://host.docker.internal:9000 -Dsonar.token=$TOKEN -Dsonar.projectKey=<projeto>`
- **Dois tokens**: um de análise (CI/scan) e um de usuário (para marcar via API). Nunca o de admin no CI.
- Triagem, nesta ordem:
  1. Separe produto de fixture/teste antes de contar (muitos "críticos" moram em teste).
  2. Agrupe por regra: 80 achados da mesma regra = 1 lote mecânico.
  3. Hotspot ≠ vulnerabilidade: leia o código e decida.
  4. Falso positivo/won't-fix com **justificativa escrita** via API: `POST /api/issues/do_transition` + `POST /api/issues/add_comment`; hotspot: `POST /api/hotspots/change_status` (REVIEWED/SAFE) + comentário.
- Atenção ao modo do painel (MQR conta por impacto; números diferem das métricas clássicas).
- Meta de lançamento: 0 vulnerabilidades reais, 0 hotspots não revisados, 0 segredos. Re-scan depois de cada lote.

### Avisos de linter/advisor em geral
Classifique cada um: (a) achado real → issue; (b) intencional → documente onde o linter não alcança (comment on table, comentário no código, justificativa no scanner); (c) falso positivo → marque com justificativa. Zerar warning piorando a segurança (abrir policy, tirar SECDEF) é teatro.

---
