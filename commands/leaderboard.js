const fs = require('fs');
const { EmbedBuilder } = require('discord.js');
const puntosPath = './data/puntos.json';

function loadPuntos() {
    if (!fs.existsSync(puntosPath)) return {};
    return JSON.parse(fs.readFileSync(puntosPath));
}

module.exports = {
    name: 'leaderboard',
    aliases: ['lb'], // para que funcione con =lb también
    description: 'Muestra el top 10 de puntos.',
    execute(message) {
        const puntos = loadPuntos();
        const top = Object.entries(puntos)
            .sort((a, b) => (b[1].puntos || 0) - (a[1].puntos || 0))
            .slice(0, 10);

        if (top.length === 0) {
            return message.channel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('🏆 Leaderboard vacío')
                        .setDescription('Nadie tiene puntos aún. ¡Participa para ser el primero!')
                ]
            });
        }

        let descripcion = '';
        top.forEach(([id, data], i) => {
            const usuario = message.guild.members.cache.get(id)?.user.username || 'Usuario desconocido';
            descripcion += `**${i + 1}.** 🏅 **${usuario}** — \`${data.puntos} puntos\`\n`;
        });

        const embed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('🏆 Leaderboard - Top 10')
            .setDescription(descripcion)
            .setFooter({ text: `Solicitado por ${message.author.username}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
