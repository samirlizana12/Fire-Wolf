const fs = require('fs');
const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const puntosPath = './data/puntos.json';

module.exports = {
    name: 'addpoints',
    description: 'Añade puntos a un usuario (solo admins).',
    execute(message, args) {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('❌ Permiso denegado')
                        .setDescription('Solo los administradores pueden usar este comando.')
                ]
            });
        }

        const usuario = message.mentions.users.first();
        const cantidad = parseInt(args[1]);

        if (!usuario) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#FFA500')
                        .setTitle('⚠️ Usuario no especificado')
                        .setDescription('Debes mencionar a un usuario para añadirle puntos.')
                ]
            });
        }

        if (isNaN(cantidad) || cantidad <= 0) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#FFA500')
                        .setTitle('⚠️ Cantidad inválida')
                        .setDescription('Debes ingresar una cantidad válida mayor que 0.')
                ]
            });
        }

        let puntos = {};
        if (fs.existsSync(puntosPath)) {
            puntos = JSON.parse(fs.readFileSync(puntosPath));
        }

        // Estructura compatible con removepoints
        if (!puntos[usuario.id]) {
            puntos[usuario.id] = { puntos: 0 };
        }

        puntos[usuario.id].puntos += cantidad;

        fs.writeFileSync(puntosPath, JSON.stringify(puntos, null, 2));

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('📈 Puntos añadidos')
            .addFields(
                { name: '👤 Usuario', value: `${usuario.username}`, inline: true },
                { name: '💯 Puntos añadidos', value: `${cantidad}`, inline: true },
                { name: '🏆 Puntos actuales', value: `${puntos[usuario.id].puntos}`, inline: true }
            )
            .setThumbnail(usuario.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `Acción realizada por ${message.author.username}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
