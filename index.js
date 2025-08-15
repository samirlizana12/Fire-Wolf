require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.commands = new Collection();

// 📌 RUTA y funciones para manejar puntos
const puntosPath = path.join(__dirname, 'data', 'puntos.json');

function loadPuntos() {
    if (!fs.existsSync(puntosPath)) return {};
    return JSON.parse(fs.readFileSync(puntosPath));
}

function savePuntos(puntos) {
    fs.writeFileSync(puntosPath, JSON.stringify(puntos, null, 2));
}

function addPoints(userId, cantidad) {
    let puntos = loadPuntos();
    if (!puntos[userId]) puntos[userId] = { puntos: 0 };
    puntos[userId].puntos += cantidad;
    savePuntos(puntos);
}

// Cooldown para evitar que spameen puntos por mensajes
const cooldown = new Set();

// 📌 Escuchar mensajes para sumar puntos
client.on('messageCreate', (message) => {
    if (message.author.bot) return;

    // 5 puntos por mensaje, cada 1 minuto
    if (!cooldown.has(message.author.id)) {
        addPoints(message.author.id, 5);
        cooldown.add(message.author.id);
        setTimeout(() => cooldown.delete(message.author.id), 60000);
    }
});

// 📌 Cargar comandos
const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    // Para slash commands
    if (command.data) {
        client.commands.set(command.data.name, command);
    }
    // Para comandos con prefijo
    else {
        client.commands.set(command.name, command);
    }
}

// 📌 Procesar comandos con prefijo "="
client.on('messageCreate', message => {
    if (!message.content.startsWith('=') || message.author.bot) return;

    const args = message.content.slice(1).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    const command = client.commands.get(commandName) ||
                    client.commands.find(cmd => cmd.aliases && cmd.aliases.includes(commandName));

    if (command && !command.data) {
        command.execute(message, args, client);
    }
});

// 📌 Procesar Slash Commands
client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        await command.execute(interaction, client);
    } catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: '❌ Hubo un error ejecutando el comando.', ephemeral: true });
        } else {
            await interaction.reply({ content: '❌ Hubo un error ejecutando el comando.', ephemeral: true });
        }
    }
});

client.once('ready', () => {
    console.log(`🔥 Bot Fire Wolf conectado como ${client.user.tag}`);
});

client.login(process.env.TOKEN);

// Exportar función para que Roblox también pueda dar puntos
module.exports = { addPoints };
