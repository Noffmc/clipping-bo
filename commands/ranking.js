const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ranking')
    .setDescription('Muestra top de editores por visitas'),
  async execute(interaction) {
    try {
      // Find top 10 users by total views
      const users = await User.find({}).sort({ 'posts.views': -1 }).limit(10);
      
      if (users.length === 0) {
        return await interaction.reply({ 
          content: 'Aún no hay usuarios registrados con videos.', 
          ephemeral: true 
        });
      }
      
      let response = '**🏆 Top Editores por Visitas**\n\n';
      
      // Calculate total views for each user
      const usersWithViews = users.map(user => {
        const totalViews = user.posts.reduce((sum, post) => sum + (post.views || 0), 0);
        return {
          username: user.username,
          totalViews: totalViews
        };
      });
      
      // Sort by total views
      usersWithViews.sort((a, b) => b.totalViews - a.totalViews);
      
      // Display ranking
      usersWithViews.forEach((user, index) => {
        const position = index + 1;
        const medal = position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : `#${position}`;
        response += `${medal} **${user.username}** - ${user.totalViews.toLocaleString('es-ES')} visitas\n`;
      });
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al obtener el ranking. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};