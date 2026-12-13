import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"

// O formulário é dono só do texto que está sendo digitado (campo controlado).
// Quando adiciona, avisa o App pelo callback onAdd; o App é quem guarda a lista.
type TaskFormProps = {
    onAdd: (name: string) => void
}

export function TaskForm({ onAdd }: TaskFormProps) {
    const [draft, setDraft] = useState("")

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setDraft(event.target.value)
    }

    // Enter ou clique em "Adicionar" caem aqui; nome vazio não adiciona.
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const name = draft.trim()

        if (!name) {
            return
        }

        onAdd(name)
        setDraft("")
    }

    return (
        <form className="task-form" onSubmit={handleSubmit}>
            <input
                className="task-form__input"
                type="text"
                value={draft}
                onChange={handleChange}
                placeholder="O que precisa ser feito?"
                aria-label="Nome da task"
            />
            <button className="task-form__add" type="submit">Adicionar</button>
        </form>
    )
}
