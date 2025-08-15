// commands/pb.js
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');
const { createCanvas, loadImage, registerFont } = require('canvas');

const registrosPath = path.join(__dirname, '../data/registros.json');
const puntosPath = path.join(__dirname, '../data/puntos.json');

// 🔹 Registrar la fuente TrajanusBricks
registerFont(path.join(__dirname, '../assets/fonts/TrajanusBricks.ttf'), { family: 'TrajanusBricks' });

function loadRegistros() {
    if (!fs.existsSync(registrosPath)) return {};
    return JSON.parse(fs.readFileSync(registrosPath, 'utf8'));
}

function loadPuntos() {
    if (!fs.existsSync(puntosPath)) return {};
    return JSON.parse(fs.readFileSync(puntosPath, 'utf8'));
}

module.exports = {
    name: 'pb',
    description: 'Muestra la Battle Badge del usuario.',
    async execute(message) {
        try {
            const usuario = message.mentions.users.first() || message.author;

            const registros = loadRegistros();
            const nombreRoblox = registros[usuario.id];
            if (!nombreRoblox) {
                return message.reply(`⚠️ ${usuario.username} no está registrado en Roblox. Usa =reg para registrarlo.`);
            }

            // Obtener ID de Roblox
            const userIdRes = await fetch(`https://users.roblox.com/v1/usernames/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usernames: [nombreRoblox] })
            });
            const userIdData = await userIdRes.json();
            if (!userIdData.data || !userIdData.data.length) {
                return message.reply(`❌ No se encontró el usuario de Roblox: ${nombreRoblox}`);
            }
            const userId = userIdData.data[0].id;

            // Avatar de Roblox
            const avatarRes = await fetch(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${userId}&size=420x420&format=Png&isCircular=false`);
            const avatarData = await avatarRes.json();
            const avatarUrl = avatarData.data[0].imageUrl;

            // Plantilla y avatar
            const plantilla = await loadImage(path.join(__dirname, '../assets/plantilla.png'));
            const avatar = await loadImage(avatarUrl);

            // Puntos
            const puntos = loadPuntos();
            const puntosUsuario = puntos[usuario.id]?.puntos || 0;

            // Canvas
            const canvas = createCanvas(plantilla.width, plantilla.height);
            const ctx = canvas.getContext('2d');

            // Posiciones y tamaños
            const avatarSize = 1150;
            const avatarX = 65;
            const avatarY = 160;

            const rolX = plantilla.width / 2; // centrado
            const rolY = 1470;

            const puntosX = plantilla.width / 2; // centrado
            const puntosY = 1700;

            // Fondo
            ctx.drawImage(plantilla, 0, 0);
            ctx.drawImage(avatar, avatarX, avatarY, avatarSize, avatarSize);

            // 🔹 Texto con degradado y contorno estilo gamer
            function drawStyledText(text, fontSize, x, y, gradientColors) {
                ctx.font = `${fontSize}px TrajanusBricks`;
                ctx.textAlign = 'center';

                // Degradado vertical
                const gradient = ctx.createLinearGradient(0, y - fontSize, 0, y);
                gradient.addColorStop(0, gradientColors[0]);
                gradient.addColorStop(1, gradientColors[1]);

                ctx.fillStyle = gradient;
                ctx.lineWidth = 30;
                ctx.strokeStyle = '#5a1f00'; // contorno oscuro

                // Sombra
                ctx.shadowColor = 'rgba(0,0,0,0.8)';
                ctx.shadowBlur = 25;
                ctx.shadowOffsetX = 7;
                ctx.shadowOffsetY = 7;

                // Texto
                ctx.strokeText(text, x, y);
                ctx.fillText(text, x, y);

                // Reset sombra
                ctx.shadowBlur = 0;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;
            }

            // Rol más alto
            const miembroServidor = message.guild.members.cache.get(usuario.id);
            const rolMasAlto = miembroServidor.roles.highest.name;
            drawStyledText(rolMasAlto, 150, rolX, rolY, ['#e9861bff', '#ef570aff']);

            // Puntos
            drawStyledText(`Puntos: ${puntosUsuario}`, 110, puntosX, puntosY, ['#a8ff60', '#00aa00']);

            // Enviar imagen
            const buffer = canvas.toBuffer();
            message.channel.send({ files: [{ attachment: buffer, name: 'battlebadge.png' }] });

        } catch (err) {
            console.error(err);
            message.reply('❌ Ocurrió un error al generar la Battle Badge.');
        }
    }
};
