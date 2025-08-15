const fs = require('fs');
const path = require('path');
const { EmbedBuilder, PermissionsBitField } = require('discord.js');

const registrosPath = path.join(__dirname, '../data/registros.json');

// Función para cargar registros
function loadRegistros() {
    if (!fs.existsSync(registrosPath)) return {};
    return JSON.parse(fs.readFileSync(registrosPath, 'utf8'));
}

module.exports = {
    name: 'vr',
    aliases: ['listareg'],
    description: 'Muestra quiénes están registrados y quiénes no (solo admins).',
    execute(message) {
        // Solo administradores
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            const embed = new EmbedBuilder()
                .setColor('Red')
                .setDescription('❌ No tienes permisos para usar este comando.');
            return message.reply({ embeds: [embed] });
        }

        const registros = loadRegistros();
        const miembros = message.guild.members.cache.filter(m => !m.user.bot);

        let registrados = [];
        let noRegistrados = [];

        miembros.forEach(m => {
            if (registros[m.id]) {
                registrados.push(`✅ **${m.user.username}** → \`${registros[m.id]}\``);
            } else {
                noRegistrados.push(`❌ **${m.user.username}**`);
            }
        });

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('📋 Lista de registros de Roblox')
            .addFields(
                { name: 'Registrados ✅', value: registrados.length ? registrados.join('\n') : 'Ninguno', inline: false },
                { name: 'No Registrados ❌', value: noRegistrados.length ? noRegistrados.join('\n') : 'Todos registrados 🎉', inline: false }
            )
            .setFooter({ text: `Comando usado por ${message.author.username}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
