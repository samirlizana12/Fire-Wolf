const fs = require('fs');
const { EmbedBuilder } = require('discord.js');
const puntosPath = './data/puntos.json';

function loadPuntos() {
    if (!fs.existsSync(puntosPath)) return {};
    return JSON.parse(fs.readFileSync(puntosPath));
}

module.exports = {
    name: 'points',
    aliases: ['pts'], // ✅ Alias
    description: 'Muestra tus puntos o los de otro usuario.',
    execute(message) {
        const usuario = message.mentions.users.first() || message.author;
        const puntos = loadPuntos();
        const cantidad = puntos[usuario.id]?.puntos || 0;

        const embed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('🏆 Puntos de jugador')
            .addFields(
                { name: '👤 Usuario', value: `${usuario.username}`, inline: true },
                { name: '💯 Puntos actuales', value: `${cantidad}`, inline: true }
            )
            .setThumbnail(usuario.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `Solicitado por ${message.author.username}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
