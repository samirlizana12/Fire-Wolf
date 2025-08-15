// commands/i.js
const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');

const registrosPath = path.join(__dirname, '../data/registros.json');
const puntosPath = path.join(__dirname, '../data/puntos.json');

function loadRegistros() {
    if (!fs.existsSync(registrosPath)) return {};
    return JSON.parse(fs.readFileSync(registrosPath, 'utf8'));
}

function loadPuntos() {
    if (!fs.existsSync(puntosPath)) return {};
    return JSON.parse(fs.readFileSync(puntosPath, 'utf8'));
}

module.exports = {
    name: 'i',
    description: 'Muestra la información del jugador.',
    execute(message) {
        const usuario = message.mentions.users.first() || message.author;
        const miembro = message.guild.members.cache.get(usuario.id);

        const registros = loadRegistros();
        const puntos = loadPuntos();

        const nombreRoblox = registros[usuario.id] || '❌ No registrado';
        const puntosUsuario = puntos[usuario.id]?.puntos || 0;
        const rolMasAlto = miembro.roles.highest.name;

        const embed = new EmbedBuilder()
            .setColor('#00BFFF')
            .setTitle(`📜 Perfil de ${usuario.username}`)
            .setThumbnail(usuario.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: '🏰 Clan', value: message.guild.name, inline: true },
                { name: '🏷 Usuario de Roblox', value: nombreRoblox, inline: true },
                { name: '🎖 Rol más alto', value: rolMasAlto, inline: true },
                { name: '💰 Puntos', value: puntosUsuario.toString(), inline: true }
            )
            .setFooter({ text: 'Clan Fire Wolf' })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
