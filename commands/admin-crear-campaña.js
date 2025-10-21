const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Campaign = require('../models/Campaign');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('admin-crear-campaña')
    .setDescription('Crea una nueva campaña (solo administradores)')
    .addStringOption(option =>
      option.setName('nombre')
        .setDescription('Nombre de la campaña')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('descripcion')
        .setDescription('Descripción de la campaña')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('duracion')
        .setDescription('Duración en días')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('objetivo-vistas')
        .setDescription('Objetivo de vistas')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('objetivo-likes')
        .setDescription('Objetivo de likes')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('puntos-por-vista')
        .setDescription('Puntos por vista (default: 1)')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('puntos-por-like')
        .setDescription('Puntos por like (default: 5)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    try {
      // Check if user has admin permissions
      if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return await interaction.reply({ 
          content: '❌ No tienes permisos para usar este comando.', 
          ephemeral: true 
        });
      }

      const nombre = interaction.options.getString('nombre');
      const descripcion = interaction.options.getString('descripcion');
      const duracion = interaction.options.getInteger('duracion');
      const objetivoVistas = interaction.options.getInteger('objetivo-vistas') || 10000;
      const objetivoLikes = interaction.options.getInteger('objetivo-likes') || 1000;
      const puntosPorVista = interaction.options.getInteger('puntos-por-vista') || 1;
      const puntosPorLike = interaction.options.getInteger('puntos-por-like') || 5;

      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + duracion);

      const campaign = new Campaign({
        name: nombre,
        description: descripcion,
        startDate: startDate,
        endDate: endDate,
        objectives: {
          views: objetivoVistas,
          likes: objetivoLikes,
          shares: 500,
          comments: 200
        },
        rewards: {
          pointsPerView: puntosPorVista,
          pointsPerLike: puntosPorLike,
          pointsPerShare: 10,
          pointsPerComment: 15
        },
        isActive: true
      });

      await campaign.save();

      await interaction.reply({
        content: `✅ **Campaña creada exitosamente!**

📋 **Nombre:** ${nombre}
📝 **Descripción:** ${descripcion}
📅 **Duración:** ${duracion} días
🎯 **Objetivos:**
   • Vistas: ${objetivoVistas.toLocaleString()}
   • Likes: ${objetivoLikes.toLocaleString()}
   • Shares: 500
   • Comentarios: 200

💰 **Recompensas:**
   • ${puntosPorVista} puntos por vista
   • ${puntosPorLike} puntos por like
   • 10 puntos por share
   • 15 puntos por comentario

🚀 La campaña está activa desde ahora!`,
        ephemeral: false
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al crear la campaña. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};