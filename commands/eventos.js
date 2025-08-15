// commands/evento.js
const fs = require('fs');
const path = require('path');
const {
    SlashCommandBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    EmbedBuilder,
    ButtonBuilder,
    ButtonStyle,
    ComponentType,
    InteractionResponseFlags
} = require('discord.js');

const DATA_FILE = path.join(__dirname, '../data/eventos.json');

function loadEventos() {
    if (!fs.existsSync(DATA_FILE)) return [];
    try {
        const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        return Array.isArray(data) ? data : [];
    } catch (err) {
        console.error("Error leyendo eventos.json:", err);
        return [];
    }
}

function saveEventos(eventos) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(eventos, null, 2));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('evento')
        .setDescription('Crea un evento interactivo'),

    async execute(interaction) {
        const modal = new ModalBuilder()
            .setCustomId('crear_evento_modal')
            .setTitle('Crear nuevo evento');

        const tituloInput = new TextInputBuilder()
            .setCustomId('evento_titulo')
            .setLabel('Título del evento')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const descripcionInput = new TextInputBuilder()
            .setCustomId('evento_descripcion')
            .setLabel('Descripción del evento')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        const fechaInput = new TextInputBuilder()
            .setCustomId('evento_fecha')
            .setLabel('Fecha y hora (ej: 20/08/2025 18:00)')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(tituloInput),
            new ActionRowBuilder().addComponents(descripcionInput),
            new ActionRowBuilder().addComponents(fechaInput)
        );

        await interaction.showModal(modal);

        const submitted = await interaction.awaitModalSubmit({
            filter: i => i.customId === 'crear_evento_modal' && i.user.id === interaction.user.id,
            time: 120000
        }).catch(() => null);

        if (!submitted) return;

        const titulo = submitted.fields.getTextInputValue('evento_titulo');
        const descripcion = submitted.fields.getTextInputValue('evento_descripcion');
        const fecha = submitted.fields.getTextInputValue('evento_fecha');
        const creador = interaction.user;

        const embed = new EmbedBuilder()
            .setColor('#00AAFF')
            .setTitle(titulo)
            .setDescription(descripcion)
            .addFields({ name: '📅 Fecha y hora', value: fecha })
            .setFooter({ text: `Evento creado por ${creador.username}` })
            .setTimestamp();

        const confirmRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('evento_confirmar').setLabel('✅ Publicar evento').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('evento_cancelar').setLabel('❌ Cancelar').setStyle(ButtonStyle.Danger)
        );

        await submitted.reply({
            content: 'Aquí tienes la vista previa del evento:',
            embeds: [embed],
            components: [confirmRow],
            flags: InteractionResponseFlags.Ephemeral
        });

        const confirmCollector = submitted.channel.createMessageComponentCollector({
            filter: i => i.user.id === creador.id && ['evento_confirmar', 'evento_cancelar'].includes(i.customId),
            time: 60000
        });

        confirmCollector.on('collect', async btn => {
            if (btn.customId === 'evento_cancelar') {
                await btn.reply({ content: '❌ Evento cancelado.', flags: InteractionResponseFlags.Ephemeral });
                confirmCollector.stop();
                return;
            }

            if (btn.customId === 'evento_confirmar') {
                const joinId = `evento_join_${Date.now()}`;
                const leaveId = `evento_leave_${Date.now()}`;
                const jugadores = [{ id: creador.id, tag: creador.tag }];

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId(joinId).setLabel('Unirse').setStyle(ButtonStyle.Success),
                    new ButtonBuilder().setCustomId(leaveId).setLabel('Salir').setStyle(ButtonStyle.Secondary)
                );

                const sent = await btn.channel.send({ embeds: [embed], components: [row] });

                const eventos = loadEventos();
                eventos.push({
                    creador: { id: creador.id, tag: creador.tag },
                    titulo,
                    descripcion,
                    fecha,
                    canalId: btn.channel.id,
                    mensajeId: sent.id,
                    joinId,
                    leaveId,
                    jugadores
                });
                saveEventos(eventos);

                await btn.reply({ content: '✅ Evento publicado.', flags: InteractionResponseFlags.Ephemeral });

                const collector = sent.createMessageComponentCollector({
                    componentType: ComponentType.Button,
                    time: 2 * 60 * 60 * 1000
                });

                function actualizarEmbed() {
                    const lista = jugadores.map((p, i) => `${i + 1}. ${p.tag}`).join('\n') || 'Nadie aún';
                    const updatedEmbed = EmbedBuilder.from(embed).setFields(
                        { name: '📅 Fecha y hora', value: fecha },
                        { name: '👥 Participantes', value: lista }
                    );
                    sent.edit({ embeds: [updatedEmbed], components: [row] }).catch(() => {});
                }

                collector.on('collect', async i => {
                    const eventosGuardados = loadEventos();
                    const eventoIndex = eventosGuardados.findIndex(e => e.mensajeId === sent.id);
                    if (eventoIndex === -1) return;

                    if (i.customId === joinId) {
                        if (!jugadores.find(p => p.id === i.user.id)) {
                            jugadores.push({ id: i.user.id, tag: i.user.tag });
                            eventosGuardados[eventoIndex].jugadores = jugadores;
                            saveEventos(eventosGuardados);
                            actualizarEmbed();
                            await i.reply({ content: 'Te has unido ✅', flags: InteractionResponseFlags.Ephemeral });
                        } else {
                            await i.reply({ content: 'Ya estás en la lista.', flags: InteractionResponseFlags.Ephemeral });
                        }
                    }
                    if (i.customId === leaveId) {
                        const idx = jugadores.findIndex(p => p.id === i.user.id);
                        if (idx !== -1) {
                            jugadores.splice(idx, 1);
                            eventosGuardados[eventoIndex].jugadores = jugadores;
                            saveEventos(eventosGuardados);
                            actualizarEmbed();
                            await i.reply({ content: 'Has salido ❌', flags: InteractionResponseFlags.Ephemeral });
                        } else {
                            await i.reply({ content: 'No estabas en la lista.', flags: InteractionResponseFlags.Ephemeral });
                        }
                    }
                });
            }
        });
    }
};
