Nome: Matheus Gabriel Correa Braga Viana
RA: 6325053
GitHub: https://github.com/matiasdocs

# TF-08 · React: Gerenciamento de Estados

App React (Vite + TypeScript) de lista de tasks, usando apenas componentes,
props, callbacks e `useState`. Sem `useEffect`, sem `useRef` e sem bibliotecas
de estado, formulário ou UI.

## O que o app faz
- Adicionar task por um campo controlado (nome vazio não adiciona).
- Marcar/desmarcar a task clicando nela.
- Excluir uma task.
- Filtrar por Todas / Pendentes / Feitas (`type Filter = "all" | "pending" | "done"`).
- Contador "N pendente(s)" derivado da lista (sem estado extra).
- "Nenhuma task" quando a lista filtrada está vazia.

## Componentes
- `App` — dono do estado (`tasks` e `filter`); passa props e callbacks.
- `TaskForm` — campo controlado e botão "Adicionar".
- `TaskList` — recebe a lista já filtrada; mostra "Nenhuma task" quando vazia.
- `TaskItem` — mostra uma task e avisa o `App` por callback (toggle e excluir).

## Como rodar
```sh
cd app
npm install
npm run dev
```

Checagem de tipos: `npx tsc --noEmit` (sem erros).
