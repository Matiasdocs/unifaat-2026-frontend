Nome: Matheus Gabriel Correa Braga Viana
RA: 6325053
GitHub: https://github.com/matiasdocs

# TF-13 · Arquitetura Cloud

## 1. Do docker-compose pra nuvem

O nginx-container vira um Load Balancer/API Gateway gerenciado (ALB + CloudFront).
A AWS cuida de manter no ar e renovar certificado, mas as regras de roteamento
(proxy pro nodeweb_host, bloquear /metrics e /stub_status) continuam nossas. O
postgres-container vira RDS/Aurora: backup e failover saem da nossa mão, schema e
queries (o GROUP BY name do ChatReportService) não. O redis-container vira
ElastiCache, mas a lógica de cache-aside da aula 11 (chaves, TTL, invalidação no
SaveMessageJob) continua sendo nossa. O rabbitmq-container vira Amazon MQ - desenho
das filas e exchanges (save-message, images, o fanout notifications/results) segue
sendo decisão nossa.

## 2. Fronteira e dados

A edge-network vira sub-rede pública (com Internet Gateway), onde fica o nginx. A
data-network vira sub-rede privada: postgres, redis, rabbitmq e os workers ficam
lá, sem rota de entrada da internet. O Security Group da borda libera 80/443 pra
internet, mas o SG dos dados só aceita conexão vinda do SG da aplicação. Senha forte
não resolve sozinha porque é só uma camada - se o banco tá roteável, basta uma
credencial vazar ou um 0-day aparecer. Privado, nem existe rota até ele. É
literalmente o que o compose já faz: postgres/redis/rabbit não publicam porta.

## 3. O estado que impede escalar

O ChatMessageEvent guarda o limite de perguntas ao @ia num Map em memória
(askedByIp). Com 3 réplicas do nodewebsocket-container, cada uma tem seu próprio
Map, então o limite de 10/min vira por réplica, não global - dá pra passar de 30/min
e a contagem some quando a réplica reinicia. A correção é tirar esse estado do
processo e jogar no Redis (INCR por IP, TTL de 60s), que é compartilhado entre as
réplicas. Mesma lógica vale pro UploadImageController, que salva a imagem no disco
local: com várias réplicas do nodeweb, a imagem some pras outras. Precisaria ir pra
um storage compartilhado tipo S3.

## 4. Arquitetura, engenharia e os dois chapéus

Separar quem recebe a mensagem (ChatMessageEvent, que só publica na fila
save-message) de quem grava (o worker nodeworkersavemessage) é decisão
arquitetural, porque reverter custa caro: as filas viram o contrato do sistema, e
voltar a gravar síncrono mexeria em tudo. Custa mais (RabbitMQ, mais peças pra
manter) e é menos reversível, mas ganha escalabilidade - pico de mensagem vira fila
em vez de travar o websocket. Engenharia seria o nome do job, o ack, o retry; isso
muda sem alterar o desenho. O PO perguntaria se a mensagem chega na hora e o usuário
percebe atraso; o Tech Lead perguntaria sobre vazão e o que acontece se o worker
cair.

## 5. IA: codar menos e saber mais

Acho que a IA não nivela o conhecimento, só aumenta a distância entre quem sabe
pedir certo e quem não sabe. "Faz um chat" e "cria um Event sem estado pra 3
réplicas" geram código bem diferente, e só o segundo evita o bug do askedByIp - mas
pra pedir isso você já precisa saber que estado em memória quebra com réplica.
Deixaria a IA escrever o repetitivo (um Event no padrão do ChatTypingEvent, testes),
mas a spec, a revisão e a decisão de arquitetura prefiro fazer eu. A ironia é que
quanto mais ela escreve, mais eu preciso entender pra revisar o que ela fez.