import type { Task } from "../types/task"
import { TaskItem } from "./TaskItem"

// A lista já chega filtrada do App. Se estiver vazia, mostra "Nenhuma task".
// A key é o id da task (estável), nunca o índice.
type TaskListProps = {
    tasks: Task[]
    onToggle: (id: string) => void
    onDelete: (id: string) => void
}

export function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
    if (tasks.length === 0) {
        return <p className="task-list__empty">Nenhuma task</p>
    }

    return (
        <ul className="task-list">
            {tasks.map(task => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={onToggle}
                    onDelete={onDelete}
                />
            ))}
        </ul>
    )
}
