const fs = require('fs');
const path = require('path');
const { EmbedBuilder, PermissionsBitField } = require('discord.js');

// Ruta del archivo donde se guardarán los registros
const registrosPath = path.join(__dirname, '../data/registros.json');

// Cargar registros existentes (si no hay, crear archivo vacío)
let registros = {};
if (fs.existsSync(registrosPath)) {
    registros = JSON.parse(fs.readFileSync(registrosPath, 'utf8'));
} else {
    fs.writeFileSync(registrosPath, JSON.stringify({}, null, 2));
}

module.exports = {
    name: 'reg',
    description: 'Registrar usuario de Roblox para el pase de batalla. Solo admins.',
    execute(message, args) {
        // Verificar si es administrador
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            const embed = new EmbedBuilder()
                .setColor('Red')
                .setDescription('❌ No tienes permisos para registrar usuarios.');
            return message.reply({ embeds: [embed] });
        }

        // Obtener el usuario mencionado y el nombre de Roblox
        const usuario = message.mentions.users.first();
        const nombreRoblox = args[1];

        if (!usuario || !nombreRoblox) {
            const embed = new EmbedBuilder()
                .setColor('Yellow')
                .setDescription('⚠️ Uso correcto: `=reg @usuario NombreRoblox`');
            return message.reply({ embeds: [embed] });
        }

        // Guardar el registro
        registros[usuario.id] = nombreRoblox;

        // Guardar en el archivo
        fs.writeFileSync(registrosPath, JSON.stringify(registros, null, 2));

        const embed = new EmbedBuilder()
            .setColor('Green')
            .setTitle('✅ Usuario Registrado')
            .setDescription(`**${usuario.username}** registrado como **${nombreRoblox}** en Roblox.`)
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
