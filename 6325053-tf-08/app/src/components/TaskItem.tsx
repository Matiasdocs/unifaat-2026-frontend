import type { Task } from "../types/task"

// Um item da lista. Não guarda estado: só mostra a task e avisa o App por callback.
// Clicar no nome marca/desmarca; o botão ✕ exclui.
type TaskItemProps = {
    task: Task
    onToggle: (id: string) => void
    onDelete: (id: string) => void
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
    const handleToggle = () => {
        onToggle(task.id)
    }

    const handleDelete = () => {
        onDelete(task.id)
    }

    const statusClass = task.isDone ? "task-item--done" : "task-item--pending"

    return (
        <li className={`task-item ${statusClass}`}>
            <button
                type="button"
                className="task-item__label"
                onClick={handleToggle}
                aria-pressed={task.isDone}
            >
                <span className="task-item__check" aria-hidden="true">{task.isDone ? "✓" : ""}</span>
                <span className="task-item__name">{task.name}</span>
            </button>

            <button
                type="button"
                className="task-item__delete"
                onClick={handleDelete}
                aria-label={`Excluir ${task.name}`}
            >
                ✕
            </button>
        </li>
    )
}
