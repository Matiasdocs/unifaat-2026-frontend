Nome: Matheus Gabriel Correa Braga Viana
RA: 6325053
GitHub: https://github.com/matiasdocs

# TF-11 · Cache e Observabilidade

## 1. Cache com invalidação em outro endpoint
- `GET /api/mensagens/recentes` devolve as 10 últimas mensagens (tabela `messages`,
  ordenadas por `date`), com cache-aside no Redis igual ao `ReportController`:
  chave `report:chat-recent`, TTL de 60 s, respeita a flag `cache:ativo` e devolve
  o header `X-Cache: HIT|MISS`. A consulta fica no Service `ChatRecentService`.
- Conta no `cacheRequests` do Prometheus com um label novo `endpoint`
  (`relatorio` e `mensagens-recentes`), sem quebrar os painéis, que só agrupam por
  `result`.
- Invalidação: o worker da fila `save-message` (`SaveMessageJob`), depois de gravar
  a mensagem, apaga `report:chat-recent` e `report:chat-ranking` com `redis.del`.

## 2. Nginx no Prometheus
- `default.conf.template`: a `location = /stub_status` com `stub_status;` fica num
  `server` interno na porta `8081` (não publicada no host); na porta pública o
  `/stub_status` devolve 404, igual ao `/metrics`. Assim o navegador em
  `localhost:8080/stub_status` dá 404 e só a rede interna alcança o status.
- Serviço novo `nginx-exporter-container` (`nginx/nginx-prometheus-exporter`) lê
  esse `stub_status` e expõe `/metrics` na porta 9113. Sem `ports` no host.
- `job_name: nginx` novo no `prometheus.yml` (alvo `nginx-exporter_host:9113`).
- Painel novo no dashboard do Grafana com `nginx_connections_active` (conexões
  ativas) e `rate(nginx_http_requests_total[1m])` (taxa de requisições).

## Respostas

**Por que a invalidação fica no worker e não no `ChatMessageEvent`?**
Quem sabe que o dado mudou é quem efetivamente grava no banco. O `ChatMessageEvent`
só distribui a mensagem pelo exchange e enfileira o job; ele não escreve no Postgres
e, se invalidasse o cache, estaria apagando a chave *antes* de a linha existir na
tabela `messages` — num caso de corrida, o próximo `GET` poderia regravar o cache
velho (sem a mensagem nova) justo antes de o worker gravar, e a chave voltaria a
divergir do banco. Quem grava é o `SaveMessageJob` (fila `save-message`), então é
lá, logo depois do `MessageModel.create`, que a invalidação tem a garantia de que a
mensagem já está no banco. É a mesma regra de responsabilidade do projeto: o
websocket só conecta e distribui, o trabalho de dados é do worker.

**Redes do exporter.**
O exporter precisa *alcançar* o nginx, que só está na `edge-network`, e *ser
alcançado* pelo Prometheus, que só está na `data-network`. Por isso ele entra nas
**duas** redes: pela `edge-network` ele faz `GET http://nginx_host:8081/stub_status`
(a porta interna do nginx); pela `data-network` o Prometheus faz o scrape em
`nginx-exporter_host:9113/metrics`. Ele é a ponte entre as duas redes, como o
`nodeweb`. Não publica porta no host: as duas redes bastam.

**O que o `stub_status` mede que o `/metrics` do `nodeweb` não mede?**
O `/metrics` do `nodeweb` só enxerga o que chega ao processo Node — as requisições
que o nginx repassa para `@node` (`nodeweb_host:3000`). O `stub_status` mede o
ponto de entrada, o próprio nginx: conexões ativas/aceitas/tratadas e o total de
requisições HTTP que o nginx recebeu, **incluindo as que nunca chegam ao Node** —
os arquivos estáticos servidos direto de `/var/www` (JS, CSS, imagens, as aulas),
os 404 do `try_files`, o `/stub_status` e `/metrics` barrados, e as próprias
conexões WebSocket. É a visão da borda: carga real que o site recebe, não só a que
o backend processa.
