const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'reglas',
    description: 'Muestra las reglas del clan/server.',
    execute(message) {
        const embed = new EmbedBuilder()
            .setColor('Red')
            .setTitle('📜 Reglas del Clan Fire Wolf')
            .setDescription('Sigue estas reglas para mantener el orden y la buena convivencia:')
            .addFields(
                { name: '1️⃣', value: 'Respeta a todos los miembros.', inline: false },
                { name: '2️⃣', value: 'No spam ni flood.', inline: false },
                { name: '3️⃣', value: 'Usa los canales para su propósito.', inline: false },
                { name: '4️⃣', value: 'No lenguaje ofensivo ni acoso.', inline: false },
                { name: '5️⃣', value: 'Seguir instrucciones de líderes y admins.', inline: false },
                { name: '6️⃣', value: 'Debes usar el prefijo **FW_** en tu nombre dentro del juego.', inline: false },
                { name: '🏆 Torneos Mensuales', value: 'Cada mes habrá un **torneo del clan**. El ganador recibirá el **ítem compartido exclusivo del clan**.', inline: false }
            )
            .setFooter({ text: '🔥 Clan Fire Wolf — Respeta las reglas para mantener tu lugar', iconURL: message.client.user.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
