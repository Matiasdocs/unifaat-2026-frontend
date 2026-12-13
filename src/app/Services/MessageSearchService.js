import { Op } from 'sequelize'
import MessageModel from '../Models/MessageModel.js'

/**
 * Busca mensagens do chat por palavra/trecho no conteúdo, ignorando maiúsculas e minúsculas (Op.iLike do
 * Sequelize, que vira ILIKE no Postgres). O termo entra como PARÂMETRO do Sequelize, nunca concatenado no SQL.
 * Fica num Service para a regra "procurar mensagem por texto" ser uma só: a Tool buscar_mensagens e qualquer
 * outra porta de entrada (ex.: um Controller HTTP) usam este mesmo método.
 */
export default {
    async search(termo, limite = 10) {
        const messages = await MessageModel.findAll({
            where: {
                message: { [Op.iLike]: `%${termo}%` }
            },
            order: [['date', 'DESC']],
            limit: limite,
            attributes: ['name', 'message', 'date']
        })

        return messages.map((message) => message.toJSON())
    }
}
