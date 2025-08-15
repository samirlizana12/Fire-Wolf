// commands/fw.js
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'fw',
    description: 'Añade el prefijo [FW] al apodo de un usuario mencionado usando su nombre global',
    async execute(message) {
        // Verificar permisos del usuario que ejecuta
        if (!message.member.permissions.has('ManageNicknames')) {
            return message.reply('❌ No tienes permisos para gestionar apodos.');
        }

        // Verificar permisos del bot
        if (!message.guild.members.me.permissions.has('ManageNicknames')) {
            return message.reply('❌ No tengo permisos para gestionar apodos.');
        }

        // Obtener miembro mencionado
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('Debes mencionar a un usuario. Ejemplo: `=fw @usuario`');
        }

        // Obtener su nombre global o username si no tiene
        const globalName = member.user.globalName || member.user.username;
        const newNick = `[FW] ${globalName}`;

        try {
            await member.setNickname(newNick);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ Apodo cambiado')
                .setDescription(`Se cambió el apodo de ${member} a **${newNick}**`)
                .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (err) {
            console.error(err);
            message.reply('❌ No pude cambiar el apodo. Verifica mi posición de rol y permisos.');
        }
    }
};

