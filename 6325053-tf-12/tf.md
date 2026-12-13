Nome: Matheus Gabriel Correa Braga Viana
RA: 6325053
GitHub: https://github.com/matiasdocs

# TF-12 · IA e Servidor MCP

## 1. Tool `buscar_mensagens`
- `src/app/Tools/BuscarMensagensTool.js` (criada com `createTool`; o `loadTools`
  registra sozinho). Nome em `snake_case`: `buscar_mensagens`.
- Argumentos com `zod` e `.describe()`: `termo` (texto, obrigatório) e `limite`
  (inteiro de 1 a 50, padrão 10).
- A busca ignora maiúsculas/minúsculas (`Op.iLike` do Sequelize) e o termo entra
  como parâmetro, nunca concatenado no SQL.
- A consulta fica no Service novo `src/app/Services/MessageSearchService.js`; a Tool
  só valida a entrada e chama o Service.
- Devolve `autor`, `mensagem` e `horário`, da mais nova para a mais antiga; termo
  sem resultado devolve lista vazia.
- `description` completa com as cinco partes (o que faz, quando usar com
  palavras-chave, o que retorna, o que não faz, o argumento).

Confirmado que o `tools/list` do `nodemcp` passa a devolver **6 Tools** (as 5 da
aula + `buscar_mensagens`), com a `description` completa.

## 2. A `description` decide

Duas versões da mesma Tool:
- **Vaga (uma linha):** `busca mensagens`
- **Completa:** a entregue na parte 1 (as cinco partes, com palavras-chave).

Perguntas em linguagem natural (sem citar o nome da Tool), feitas no harness com
cada versão da `description`:

| # | Pergunta | Tool que deveria usar |
| - | -------- | --------------------- |
| 1 | "alguém comentou sobre redis no chat?" | `buscar_mensagens` |
| 2 | "procura o que falaram da prova" | `buscar_mensagens` |
| 3 | "teve alguma mensagem mencionando docker?" | `buscar_mensagens` |
| 4 | "quais foram as últimas mensagens do chat?" | `ultimas_mensagens` |
| 5 | "qual a capital da França?" | nenhuma Tool |

> **Pendente (rodar no harness e preencher):** para cada pergunta acima, registrar
> **qual Tool a IA escolheu com a `description` vaga** e **com a completa**, e se
> acertou. A expectativa é que com a versão **vaga** a IA erre/hesite nas perguntas
> 1–3 (não liga "comentou/procura/mencionou" a "busca mensagens") e que com a
> **completa** acerte as cinco, justamente porque a `description` traz as
> palavras-chave e diz o que a Tool não faz (separando de `ultimas_mensagens`).

## 3. Conectar no harness

Comando usado (seção 9.6 do briefing):

```bash
claude mcp add --transport http unifaat http://localhost:3003/mcp
```

> **Pendente (capturar e salvar neste diretório):**
> 1. print do harness listando as **6 Tools** (as 5 da aula + `buscar_mensagens`);
> 2. print de uma pergunta sua sendo respondida com a `buscar_mensagens`, com a
>    chamada da Tool (`tools/call`) visível.

## Respostas

**Por que a consulta fica no Service e não dentro da Tool?**
Porque "procurar mensagem por texto" é regra de negócio, e regra de negócio não pode
ficar presa a uma única porta de entrada. Hoje quem chama é a Tool `buscar_mensagens`
(a porta MCP, para a IA); amanhã pode ser um Controller HTTP — uma busca no próprio
site — exatamente como o `ReportController` e a Tool `ranking_do_chat` já reaproveitam
o mesmo `ChatReportService`. Se a query `ILIKE` morasse dentro da Tool, ela teria que
ser copiada e mantida em dois lugares, com risco de divergir. No Service há uma fonte
da verdade: a Tool só valida a entrada (zod) e delega. É a mesma separação do
Controller→Service e do Event→Job que o projeto usa em todo lugar.

**Por que o servidor MCP não tem IA e quem escolhe a Tool é o agente?**
Porque o servidor MCP é **passivo**: ele só responde `tools/list` ("o que sei fazer")
e `tools/call` ("execute isto"). Ele não pensa, não decide nada e, por isso, não
precisa de modelo nem de chave de provedor — é o que deixa o `nodemcp` simples e
barato. Quem tem a LLM é o **harness/agente**: é ele que lê as `description` (o
"prompt" de cada Tool), decide qual chamar a partir da pergunta, dispara o
`tools/call` e usa o resultado. Essa divisão é o que permite o mesmo servidor MCP
servir qualquer agente (Claude Code, Cursor, Kiro…): o servidor é o conjunto de
"ferramentas na parede", e a inteligência de escolher a ferramenta mora fora dele.
É também por isso que a `description` decide: ela é o único texto que o agente tem
para escolher a Tool certa.
