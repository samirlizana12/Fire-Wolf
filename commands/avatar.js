const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');
const fetch = require('node-fetch');

// Ruta del archivo donde se guardan los registros
const registrosPath = path.join(__dirname, '../data/registros.json');

function loadRegistros() {
    if (!fs.existsSync(registrosPath)) return {};
    return JSON.parse(fs.readFileSync(registrosPath));
}

module.exports = {
    name: 'avatar',
    description: 'Muestra el avatar de Roblox del usuario registrado.',
    async execute(message) {
        const usuario = message.mentions.users.first() || message.author;
        const registros = loadRegistros();

        if (!registros[usuario.id]) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#FFA500')
                        .setTitle('⚠️ Usuario no registrado')
                        .setDescription(`**${usuario.username}** no tiene un nombre de Roblox registrado. Usa \`=reg\` primero.`)
                ]
            });
        }

        const nombreRoblox = registros[usuario.id];

        try {
            // Obtener ID de Roblox a partir del nombre
            const idResponse = await fetch(`https://users.roblox.com/v1/usernames/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usernames: [nombreRoblox] })
            });
            const idData = await idResponse.json();
            if (!idData.data || !idData.data[0]) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor('#FF0000')
                            .setTitle('❌ Usuario no encontrado en Roblox')
                            .setDescription(`No se encontró el usuario **${nombreRoblox}** en Roblox.`)
                    ]
                });
            }

            const robloxId = idData.data[0].id;

            // URL de la imagen del avatar
            const avatarUrl = `https://www.roblox.com/headshot-thumbnail/image?userId=${robloxId}&width=420&height=420&format=png`;

            const embed = new EmbedBuilder()
                .setColor('#00BFFF')
                .setTitle(`🎭 Avatar de ${nombreRoblox}`)
                .setImage(avatarUrl)
                .setFooter({ text: `Solicitado por ${message.author.username}`, iconURL: message.author.displayAvatarURL() })
                .setTimestamp();

            message.channel.send({ embeds: [embed] });

        } catch (err) {
            console.error(err);
            message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('❌ Error')
                        .setDescription('Ocurrió un error al obtener el avatar de Roblox.')
                ]
            });
        }
    }
};
