const fs = require('fs');
const path = require('path');
const { EmbedBuilder, PermissionsBitField } = require('discord.js');

const verificadosPath = path.join(__dirname, '../data/verificados.json');

// Cargar datos
function loadVerificados() {
    if (!fs.existsSync(verificadosPath)) return {};
    return JSON.parse(fs.readFileSync(verificadosPath));
}

// Guardar datos
function saveVerificados(data) {
    fs.writeFileSync(verificadosPath, JSON.stringify(data, null, 2));
}

module.exports = {
    name: 'verify',
    description: 'Verificar que un usuario cumple con el requisito FW_ en su nombre de Roblox.',
    execute(message, args) {
        // Permiso solo para admins
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            const noPermEmbed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Permiso denegado')
                .setDescription('Solo los administradores pueden verificar usuarios.');
            return message.reply({ embeds: [noPermEmbed] });
        }

        const usuario = message.mentions.users.first();
        if (!usuario) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#FFA500')
                        .setTitle('⚠️ Usuario no especificado')
                        .setDescription('Debes mencionar al usuario que deseas verificar.')
                ]
            });
        }

        let verificados = loadVerificados();
        verificados[usuario.id] = {
            verificado: true,
            fecha: new Date().toISOString()
        };
        saveVerificados(verificados);

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('✅ Usuario verificado')
            .addFields(
                { name: '👤 Usuario', value: `${usuario.username}`, inline: true },
                { name: '📛 Estado', value: 'Verificado ✔', inline: true },
                { name: '📅 Fecha', value: new Date().toLocaleString(), inline: false }
            )
            .setThumbnail(usuario.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `Acción realizada por ${message.author.username}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
