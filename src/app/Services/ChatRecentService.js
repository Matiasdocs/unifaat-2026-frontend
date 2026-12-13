import MessageModel from '../Models/MessageModel.js'

/**
 * A consulta das 10 mensagens mais recentes do chat (tabela messages, da mais nova para a mais antiga).
 * Fica num Service para o cache-aside do ChatRecentController só orquestrar (perguntar ao Redis, gravar com TTL):
 * a regra de "o que é mensagem recente" mora aqui, e poderia ser reaproveitada por outra porta de entrada.
 */
export default {
    async recent() {
        const messages = await MessageModel.findAll({
            order: [['date', 'DESC']],
            limit: 10,
            attributes: ['name', 'message', 'date']
        })

        return messages.map((message) => message.toJSON())
    }
}
