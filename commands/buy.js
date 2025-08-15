const fs = require('fs');
const path = require('path');

const puntosPath = path.join(__dirname, '../data/puntos.json');
const inventarioPath = path.join(__dirname, '../data/inventario.json');
const itemsPath = path.join(__dirname, '../data/items.json');

module.exports = {
    name: 'buy',
    description: 'Compra un objeto de la tienda con tus puntos.',
    execute(message, args) {
        if (!args.length) return message.reply('⚠️ Debes especificar el nombre del objeto. Ejemplo: `=buy Espada de Fuego`');

        const puntos = JSON.parse(fs.readFileSync(puntosPath, 'utf8'));
        const inventario = fs.existsSync(inventarioPath) ? JSON.parse(fs.readFileSync(inventarioPath, 'utf8')) : {};
        const items = JSON.parse(fs.readFileSync(itemsPath, 'utf8'));

        const usuarioId = message.author.id;
        const nombreItem = args.join(' ');
        const item = items.find(i => i.nombre.toLowerCase() === nombreItem.toLowerCase());

        if (!item) return message.reply('❌ Ese objeto no existe en la tienda.');

        const puntosUsuario = puntos[usuarioId]?.puntos || 0;
        if (puntosUsuario < item.precio) {
            return message.reply(`❌ No tienes suficientes puntos. Necesitas **${item.precio}** puntos.`);
        }

        // Restar puntos
        puntos[usuarioId].puntos -= item.precio;
        fs.writeFileSync(puntosPath, JSON.stringify(puntos, null, 2));

        // Añadir al inventario
        if (!inventario[usuarioId]) inventario[usuarioId] = [];
        inventario[usuarioId].push(item.nombre);
        fs.writeFileSync(inventarioPath, JSON.stringify(inventario, null, 2));

        message.reply(`✅ Has comprado **${item.nombre}** por **${item.precio} puntos**.`);
    }
};
