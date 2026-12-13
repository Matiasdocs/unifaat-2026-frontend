import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import MessageSearchService from '../Services/MessageSearchService.js'

/**
 * Tool buscar_mensagens: procura mensagens do chat por palavra. A Tool só valida a entrada (zod) e chama o
 * Service; a consulta mora no MessageSearchService. O loadTools registra este arquivo sozinho.
 */
export default createTool({
    name: 'buscar_mensagens',
    description:
        // O que faz
        'Procura nas mensagens já enviadas no chat da turma aquelas que contêm uma palavra ou trecho, ' +
        'buscando pelo CONTEÚDO da mensagem e ignorando maiúsculas e minúsculas. ' +
        // Quando usar (com palavras-chave)
        'Use quando perguntarem se alguém falou, comentou, mencionou ou escreveu sobre um assunto no chat, ' +
        'ou pedirem para procurar, buscar ou achar mensagens sobre um tema ' +
        '(ex.: "alguém falou de docker?", "procura o que disseram sobre a prova", "teve algo sobre redis?"). ' +
        // O que retorna
        'Retorna a lista das mensagens que casam, da mais nova para a mais antiga, com autor, mensagem e horário; ' +
        'termo sem resultado devolve lista vazia. ' +
        // O que NÃO faz
        'NÃO serve para listar as últimas mensagens sem filtro (para isso use ultimas_mensagens), ' +
        'não faz ranking de quem mais fala (ranking_do_chat) e não escreve nem apaga nada: é só leitura por palavra. ' +
        // O argumento
        'O argumento "termo" é a palavra/trecho procurado; "limite" (1 a 50, padrão 10) controla quantas devolve.',
    input: {
        termo: z
            .string()
            .min(1)
            .describe('A palavra ou trecho a procurar no conteúdo das mensagens (ex.: "docker", "prova"). Obrigatório.'),
        limite: z
            .number()
            .int()
            .min(1)
            .max(50)
            .default(10)
            .describe('Quantas mensagens devolver, de 1 a 50. Padrão: 10.')
    },
    handle: async ({ termo, limite }) => {
        const messages = await MessageSearchService.search(termo, limite)

        return messages.map((message) => ({
            autor: message.name,
            mensagem: message.message,
            horário: message.date
        }))
    }
})
