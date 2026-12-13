// O dado do app: uma task tem um id estável, um nome e se já foi concluída.
export type Task = {
    id: string
    name: string
    isDone: boolean
}

// O filtro é um estado com tipo união: nunca uma string solta.
export type Filter = "all" | "pending" | "done"
