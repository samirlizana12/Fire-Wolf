require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

// Cargar los slash commands
for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if (command.data) {
        commands.push(command.data.toJSON());
    }
}

// Crear cliente REST
const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

// Registrar comandos en el servidor
(async () => {
    try {
        console.log(`⏳ Registrando ${commands.length} comandos slash...`);

        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: commands },
        );

        console.log('✅ Comandos slash registrados correctamente.');
    } catch (error) {
        console.error(error);
    }
})();
