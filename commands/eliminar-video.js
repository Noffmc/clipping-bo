const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('eliminar-video')
    .setDescription('Borra un clip subido')
    .addStringOption(option =>
      option.setName('id')
        .setDescription('ID del video a eliminar')
        .setRequired(true)),
  async execute(interaction) {
    const videoId = interaction.options.getString('id');
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user) {
        return await interaction.reply({ 
          content: 'Aún no has registrado ningún video.', 
          ephemeral: true 
        });
      }
      
      // Find the post by ID (we'll use the index in the array + 1 as the ID)
      const postIndex = parseInt(videoId) - 1;
      if (isNaN(postIndex) || postIndex < 0 || postIndex >= user.posts.length) {
        return await interaction.reply({ 
          content: 'ID de video inválido. Usa /mis-videos para ver la lista de videos con sus IDs.', 
          ephemeral: true 
        });
      }
      
      const post = user.posts[postIndex];
      
      // Remove the post
      user.posts.splice(postIndex, 1);
      await user.save();
      
      // Get platform name in Spanish
      let platformName = '';
      switch (post.platform) {
        case 'instagram': platformName = 'Instagram'; break;
        case 'tiktok': platformName = 'TikTok'; break;
        case 'youtube': platformName = 'YouTube'; break;
      }
      
      await interaction.reply({
        content: `✅ ¡Video eliminado exitosamente!\nPlataforma: ${platformName}\nLink: ${post.url}`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al eliminar el video. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};