// commands/jugar.js
const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const path = require('path');

// 📌 Mapa de juegos y palabras clave
const juegos = {
    'doors': ['doors', 'door', 'doorz', 'Doors'],
    'blox fruit': ['blox fruit', 'blox fruits', 'bloxfruit', 'bloxfruits', 'blox frut', 'Blox fruit'],
    'brookhaven': ['brookhaven', 'brookheaven', 'brokhaven', 'brookhvn'],
    'adopt me': ['adopt me', 'adoptme', 'adopme', 'adotp me'],
    'bedwars': ['bedwars', 'bed war', 'bedwrs', 'bedw'],
    'pet simulator x': ['pet simulator x', 'pet sim x', 'petsim', 'petsimx', 'pet simx'],
    'tower of hell': ['tower of hell', 'tower hell', 'towerofhell', 'towr hell'],
    'arsenal': ['arsenal', 'arsenl', 'arsn'],
    'shindo life': ['shindo life', 'shindolife', 'shindo', 'shind life'],
    'murder mystery 2': ['murder mystery 2', 'mm2', 'murdermystery', 'murder mistery'],
    '99 noches en el bosque' : ['99', '99 nochez', 'bosque'],
    'mugen' : ['mug', 'Mugen']
};

// 📌 Busca el juego por palabra clave
function buscarJuego(nombre) {
    nombre = nombre.toLowerCase();
    for (const juego in juegos) {
        if (juegos[juego].some(keyword => nombre.includes(keyword))) {
            return juego;
        }
    }
    return null;
}

module.exports = {
    name: 'jugar',
    description: 'Buscar compañeros para jugar. Uso: =jugar <nombre del juego>',
    async execute(message, args) {
        const author = message.author;
        const gameName = args.join(' ').trim();
        if (!gameName) return message.reply('❌ Debes escribir el nombre del juego.');

        const juegoEncontrado = buscarJuego(gameName);
        if (!juegoEncontrado) return message.reply('❌ No tengo imagen para ese juego.');

        // 📌 Nombre de archivo seguro (sin espacios)
        const safeFileName = juegoEncontrado.replace(/\s+/g, '_') + '.jpg';
        
        // 📌 Ruta de la imagen
        const imagePath = path.join(__dirname, '../images', safeFileName);
        const file = new AttachmentBuilder(imagePath);

        // 📌 Embed con imagen adjunta
        const embed = new EmbedBuilder()
            .setColor('#FFA500')
            .setTitle(`${author.username} busca personas para jugar ${juegoEncontrado}`)
            .setDescription('Pulsa **Unirse** para apuntarte. El creador puede cerrar la invitación más tarde.')
            .setImage(`attachment://${safeFileName}`)
            .setFooter({ text: `Creado por ${author.username}` })
            .setTimestamp();

        // Botones
        const joinId = `join_${Date.now()}`;
        const leaveId = `leave_${Date.now()}`;
        const closeId = `close_${Date.now()}`;

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(joinId).setLabel('Unirse').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(leaveId).setLabel('Salir').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId(closeId).setLabel('Cerrar').setStyle(ButtonStyle.Danger)
        );

        const players = [{ id: author.id, tag: author.tag }];
        const sent = await message.channel.send({ embeds: [embed], components: [row], files: [file] });

        const collector = sent.createMessageComponentCollector({ time: 2 * 60 * 60 * 1000 });

        function updateEmbed() {
            const playersText = players.length
                ? players.map((p, i) => `${i + 1}. ${p.tag}`).join('\n')
                : 'Nadie aún. Sé el primero en unirte!';
            const newEmbed = EmbedBuilder.from(embed)
                .setFields({ name: '🎮 Jugadores apuntados', value: playersText });
            sent.edit({ embeds: [newEmbed], components: [row], files: [file] }).catch(() => {});
        }

        collector.on('collect', async interaction => {
            if (interaction.customId === joinId) {
                if (players.find(p => p.id === interaction.user.id)) {
                    return interaction.reply({ content: 'Ya estás apuntado.', ephemeral: true });
                }
                players.push({ id: interaction.user.id, tag: interaction.user.tag });
                await interaction.reply({ content: `✅ ${interaction.user.username} se ha unido.`, ephemeral: true });
                updateEmbed();
            }

            if (interaction.customId === leaveId) {
                const idx = players.findIndex(p => p.id === interaction.user.id);
                if (idx === -1) {
                    return interaction.reply({ content: 'No estabas apuntado.', ephemeral: true });
                }
                players.splice(idx, 1);
                await interaction.reply({ content: `❎ ${interaction.user.username} ha salido.`, ephemeral: true });
                updateEmbed();
            }

            if (interaction.customId === closeId) {
                if (interaction.user.id !== author.id) {
                    return interaction.reply({ content: 'Solo el creador puede cerrar la invitación.', ephemeral: true });
                }
                const disabledRow = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('disabled1').setLabel('Unirse').setStyle(ButtonStyle.Success).setDisabled(true),
                    new ButtonBuilder().setCustomId('disabled2').setLabel('Salir').setStyle(ButtonStyle.Secondary).setDisabled(true),
                    new ButtonBuilder().setCustomId('disabled3').setLabel('Cerrar').setStyle(ButtonStyle.Danger).setDisabled(true)
                );
                const finalEmbed = EmbedBuilder.from(embed)
                    .setTitle(`${author.username} (CERRADO) - ${juegoEncontrado}`)
                    .addFields({ name: '🎮 Jugadores apuntados', value: players.length ? players.map((p, i) => `${i + 1}. ${p.tag}`).join('\n') : 'Nadie' })
                    .setFooter({ text: `Cerrado por ${interaction.user.username}` });
                await interaction.update({ embeds: [finalEmbed], components: [disabledRow], files: [file] });
                collector.stop('closed');
            }
        });

        collector.on('end', (collected, reason) => {
            if (reason === 'closed') return;
            const disabledRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('disabled1').setLabel('Unirse').setStyle(ButtonStyle.Success).setDisabled(true),
                new ButtonBuilder().setCustomId('disabled2').setLabel('Salir').setStyle(ButtonStyle.Secondary).setDisabled(true),
                new ButtonBuilder().setCustomId('disabled3').setLabel('Cerrar').setStyle(ButtonStyle.Danger).setDisabled(true)
            );
            const finalEmbed = EmbedBuilder.from(embed)
                .setTitle(`${author.username} (EXPIRADO) - ${juegoEncontrado}`)
                .addFields({ name: '🎮 Jugadores apuntados', value: players.length ? players.map((p, i) => `${i + 1}. ${p.tag}`).join('\n') : 'Nadie' })
                .setFooter({ text: 'La invitación expiró.' });
            sent.edit({ embeds: [finalEmbed], components: [disabledRow], files: [file] }).catch(() => {});
        });
    }
};
