const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('admin-broadcast')
    .setDescription('Envía un mensaje global a todos los participantes (solo administradores)')
    .addStringOption(option =>
      option.setName('mensaje')
        .setDescription('Mensaje a enviar')
        .setRequired(true))
    .addBooleanOption(option =>
      option.setName('solo-verificados')
        .setDescription('Enviar solo a usuarios verificados')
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

      const mensaje = interaction.options.getString('mensaje');
      const soloVerificados = interaction.options.getBoolean('solo-verificados') || false;

      await interaction.deferReply({ ephemeral: true });

      // Get all users
      let users;
      if (soloVerificados) {
        users = await User.find({
          $or: [
            { 'instagram.verified': true },
            { 'tiktok.verified': true },
            { 'youtube.verified': true }
          ]
        });
      } else {
        users = await User.find({});
      }

      let successCount = 0;
      let failCount = 0;

      // Send message to each user
      for (const user of users) {
        try {
          const discordUser = await interaction.client.users.fetch(user.discordId);
          await discordUser.send(`📢 **Mensaje del equipo Clipping:**\n\n${mensaje}`);
          successCount++;
        } catch (error) {
          console.error(`Failed to send message to user ${user.discordId}:`, error);
          failCount++;
        }
      }

      await interaction.editReply({
        content: `✅ **Broadcast completado!**

📊 **Estadísticas:**
• Mensajes enviados: ${successCount}
• Fallos: ${failCount}
• Total usuarios: ${users.length}
• Filtro: ${soloVerificados ? 'Solo verificados' : 'Todos los usuarios'}

📝 **Mensaje enviado:**
"${mensaje}"`
      });
    } catch (error) {
      console.error(error);
      await interaction.editReply({ 
        content: 'Hubo un error al enviar el broadcast. Por favor intenta de nuevo.'
      });
    }
  },
};