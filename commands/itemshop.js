// commands/itemshop.js
const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'itemshop',
    description: 'Muestra la tienda de objetos del clan.',
    execute(message) {
        const itemsPath = path.join(__dirname, '../data/items.json');

        if (!fs.existsSync(itemsPath)) {
            return message.reply('❌ No se encontró el archivo de la tienda.');
        }

        const items = JSON.parse(fs.readFileSync(itemsPath, 'utf8'));

        // Dividir en bloques de 25 campos
        const chunks = [];
        for (let i = 0; i < items.length; i += 25) {
            chunks.push(items.slice(i, i + 25));
        }

        // Crear un embed por cada bloque
        chunks.forEach((chunk, index) => {
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle(`🛒 Tienda del Clan Fire Wolf (Página ${index + 1}/${chunks.length})`)
                .setDescription('Compra objetos usando tus puntos.\nUsa `=buy <nombre>` para comprar.\n\n**💠 Exclusivos en dorado 💠**')
                .setThumbnail(message.guild.iconURL({ dynamic: true }))
                .setFooter({ text: 'La tienda se actualiza semanalmente' })
                .setTimestamp();

            chunk.forEach(item => {
                let nombreItem = item.exclusivo ? `💠 **${item.nombre}**` : item.nombre;
                embed.addFields({ name: nombreItem, value: `💰 ${item.precio} puntos`, inline: true });
            });

            message.channel.send({ embeds: [embed] });
        });
    }
};
