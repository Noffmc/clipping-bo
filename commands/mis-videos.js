const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mis-videos')
    .setDescription('Lista de publicaciones registradas'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user || user.posts.length === 0) {
        return await interaction.reply({ 
          content: 'Aún no has registrado ningún video. Usa el comando /subir-post para comenzar.', 
          ephemeral: true 
        });
      }
      
      // Group posts by platform
      const instagramPosts = user.posts.filter(post => post.platform === 'instagram');
      const tiktokPosts = user.posts.filter(post => post.platform === 'tiktok');
      const youtubePosts = user.posts.filter(post => post.platform === 'youtube');
      
      let response = `**Tus Videos Registrados**\nUsuario: ${user.username}\n\n`;
      
      if (instagramPosts.length > 0) {
        response += `📸 **Instagram** (${instagramPosts.length} videos)\n`;
        instagramPosts.forEach((post, index) => {
          const date = post.uploadDate.toLocaleDateString('es-ES');
          response += `${index + 1}. [Ver Post](${post.url}) - ${date}\n`;
        });
        response += '\n';
      }
      
      if (tiktokPosts.length > 0) {
        response += `🎵 **TikTok** (${tiktokPosts.length} videos)\n`;
        tiktokPosts.forEach((post, index) => {
          const date = post.uploadDate.toLocaleDateString('es-ES');
          response += `${index + 1}. [Ver Video](${post.url}) - ${date}\n`;
        });
        response += '\n';
      }
      
      if (youtubePosts.length > 0) {
        response += `📺 **YouTube** (${youtubePosts.length} videos)\n`;
        youtubePosts.forEach((post, index) => {
          const date = post.uploadDate.toLocaleDateString('es-ES');
          response += `${index + 1}. [Ver Video](${post.url}) - ${date}\n`;
        });
        response += '\n';
      }
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al obtener tu lista de videos. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};