// commands/miembros.js
const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'miembros',
    description: 'Lista de miembros del clan con su nombre de Roblox.',
    execute(message) {
        const clanRole = message.guild.roles.cache.find(role => role.name === 'Miembro');

        // 📌 Leer registros JSON
        const registrosPath = path.join(__dirname, '../data/registros.json');
        let registros = {};
        try {
            registros = JSON.parse(fs.readFileSync(registrosPath, 'utf8'));
        } catch (err) {
            console.error('Error leyendo registros:', err);
        }

        const listaFinal = new Map();

        // 📌 1. Agregar todos los registrados
        for (const [discordId, robloxName] of Object.entries(registros)) {
            const miembro = message.guild.members.cache.get(discordId);
            if (miembro) {
                listaFinal.set(discordId, `**${miembro.displayName}** → ${robloxName}`);
            } else {
                listaFinal.set(discordId, `ID: ${discordId} → ${robloxName} (🚫 no está en el servidor)`);
            }
        }

        // 📌 2. Agregar todos los que tienen el rol pero no están registrados
        if (clanRole) {
            clanRole.members.forEach(miembro => {
                if (!listaFinal.has(miembro.id)) {
                    listaFinal.set(miembro.id, `**${miembro.displayName}** → No registrado`);
                }
            });
        }

        // 📌 Convertir a texto
        const miembrosTexto = [...listaFinal.values()].join('\n') || 'No hay miembros.';

        // 📌 Embed
        const embed = new EmbedBuilder()
            .setColor('#FF8C00')
            .setTitle(`👥 Miembros del Clan Fire Wolf`)
            .setDescription(miembrosTexto)
            .setFooter({ text: `Total: ${listaFinal.size} miembros` })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
