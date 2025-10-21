const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('estado-verificacion')
    .setDescription('Muestra el estado de tus cuentas registradas y códigos de verificación'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user) {
        return await interaction.reply({ 
          content: 'Aún no has registrado ninguna cuenta. Usa los comandos /cuenta-instagram, /cuenta-tiktok o /cuenta-youtube para comenzar.', 
          ephemeral: true 
        });
      }
      
      let response = `**Estado de Verificación de Cuentas**\nUsuario: ${user.username}\n\n`;
      
      // Instagram status
      if (user.instagram.username) {
        response += `📸 **Instagram**: @${user.instagram.username}\n`;
        response += `Estado: ${user.instagram.verified ? '✅ Verificada' : '⚠️ Pendiente de verificación'}\n`;
        if (!user.instagram.verified && user.instagram.verificationCode) {
          response += `Código de verificación: \`${user.instagram.verificationCode}\`\n`;
        }
        response += '\n';
      }
      
      // TikTok status
      if (user.tiktok.username) {
        response += `🎵 **TikTok**: @${user.tiktok.username}\n`;
        response += `Estado: ${user.tiktok.verified ? '✅ Verificada' : '⚠️ Pendiente de verificación'}\n`;
        if (!user.tiktok.verified && user.tiktok.verificationCode) {
          response += `Código de verificación: \`${user.tiktok.verificationCode}\`\n`;
        }
        response += '\n';
      }
      
      // YouTube status
      if (user.youtube.channelName || user.youtube.channelId) {
        const channelIdentifier = user.youtube.channelName ? `@${user.youtube.channelName}` : user.youtube.channelId;
        response += `📺 **YouTube**: ${channelIdentifier}\n`;
        response += `Estado: ${user.youtube.verified ? '✅ Verificada' : '⚠️ Pendiente de verificación'}\n`;
        if (!user.youtube.verified && user.youtube.verificationCode) {
          response += `Código de verificación: \`${user.youtube.verificationCode}\`\n`;
        }
        response += '\n';
      }
      
      if (!user.instagram.username && !user.tiktok.username && !user.youtube.channelName && !user.youtube.channelId) {
        response = 'Aún no has registrado ninguna cuenta. Usa los comandos /cuenta-instagram, /cuenta-tiktok o /cuenta-youtube para comenzar.';
      }
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al obtener el estado de verificación. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};