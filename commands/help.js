const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'help',
    description: 'Lista de comandos disponibles.',
    execute(message) {
        const embed = new EmbedBuilder()
            .setColor('Gold')
            .setTitle('📜 Lista de Comandos')
            .setDescription('Aquí tienes todos los comandos disponibles en el bot:')
            .addFields(
                { name: '⚡ Básicos', value: 
`=ping → Ver si el bot responde.
=help → Lista de comandos.
=reg → Registrar usuario Roblox (solo admins).
=pb → Ver tu pase de batalla.
=reglas → Ver reglas del clan.` },

                { name: '🏆 Sistema de Puntos', value:
`=points → Ver tus puntos o los de otro usuario.
=addpoints → Sumar puntos (admins).
=removepoints → Quitar puntos (admins).
=leaderboard → Ver el top 10 de puntos.` },

                { name: '🎮 Roblox', value:
`=verify → Verificar usuario de Roblox.
=avatar → Ver tu avatar de Roblox.
=stats → Ver estadísticas del juego.
=itemshop → Ver tienda de objetos.` },

                { name: '🎯 Clan', value:
`=miembros → Lista de miembros del clan.
=anunciar → Enviar anuncio (solo admins).
=evento → Información de eventos.
=roles → Ver roles disponibles.` },

                { name: '🛠️ Comandos Extra', value:
`=profile → Ver tu perfil personalizado.
=rank → Ver tu rango en el servidor.
=invitar → Obtener enlace de invitación.
=sorteo → Crear un sorteo.
=vote → Sistema de votaciones.
=logros → Ver tus logros.
=misiones → Ver misiones activas.
=diario → Reclamar recompensa diaria.
=tienda → Ver tienda del servidor.
=buy → Comprar en la tienda.
=vender → Vender objetos.
=trade → Intercambiar con otro jugador.
=coinflip → Apostar monedas en cara o cruz.
=8ball → Bola mágica responde.
=chiste → El bot cuenta un chiste.
=gif → Buscar un GIF.
=serverinfo → Ver información del servidor.
=userinfo → Ver información de un usuario.` }
            )
            .setFooter({ text: '🔥 Bot Fire Wolf — Disfruta tu experiencia', iconURL: message.client.user.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};

