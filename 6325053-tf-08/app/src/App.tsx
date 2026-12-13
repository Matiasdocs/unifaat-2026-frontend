import { useState } from "react"
import type { MouseEvent } from "react"
import type { Filter, Task } from "./types/task"
import { TaskForm } from "./components/TaskForm"
import { TaskList } from "./components/TaskList"
import "./App.css"

// Os três filtros possíveis, na ordem em que aparecem na barra.
const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "Todas" },
    { value: "pending", label: "Pendentes" },
    { value: "done", label: "Feitas" },
]

// Tabela de decisão do filtro: cada caso faz early return; o valor padrão fica no fim.
function matchesFilter(task: Task, filter: Filter): boolean {
    if (filter === "pending") {
        return !task.isDone
    }

    if (filter === "done") {
        return task.isDone
    }

    return true
}

// O App é o dono do estado: a lista de tasks e o filtro atual.
// Ele passa dados por props e funções por callback para os componentes filhos.
export function App() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [filter, setFilter] = useState<Filter>("all")

    // Novo estado a partir do anterior: sempre forma de função e um array novo (imutabilidade).
    const handleAdd = (name: string) => {
        const task: Task = { id: crypto.randomUUID(), name, isDone: false }
        setTasks(current => [...current, task])
    }

    const handleToggle = (id: string) => {
        setTasks(current => current.map(task => (
            task.id === id ? { ...task, isDone: !task.isDone } : task
        )))
    }

    const handleDelete = (id: string) => {
        setTasks(current => current.filter(task => task.id !== id))
    }

    // Lê qual filtro foi clicado pelo data-filter do botão; valor padrão "all" antes de qualquer if.
    const handleFilter = (event: MouseEvent<HTMLButtonElement>) => {
        const clicked = event.currentTarget.dataset.filter
        const next = FILTERS.find(option => option.value === clicked)?.value ?? "all"
        setFilter(next)
    }

    // Valores derivados da lista: não viram estado novo.
    const visibleTasks = tasks.filter(task => matchesFilter(task, filter))
    const pendingCount = tasks.filter(task => !task.isDone).length
    const pendingLabel = pendingCount === 1 ? "pendente" : "pendentes"

    return (
        <main className="app">
            <h1 className="app__title">Minhas tasks</h1>

            <TaskForm onAdd={handleAdd} />

            <div className="app__filters" role="group" aria-label="Filtrar tasks">
                {FILTERS.map(option => {
                    const isActive = option.value === filter
                    const activeClass = isActive ? "app__filter--active" : ""

                    return (
                        <button
                            key={option.value}
                            type="button"
                            className={`app__filter ${activeClass}`}
                            data-filter={option.value}
                            onClick={handleFilter}
                            aria-pressed={isActive}
                        >
                            {option.label}
                        </button>
                    )
                })}
            </div>

            <p className="app__counter">{pendingCount} {pendingLabel}</p>

            <TaskList
                tasks={visibleTasks}
                onToggle={handleToggle}
                onDelete={handleDelete}
            />
        </main>
    )
}
