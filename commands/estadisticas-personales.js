const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const { formatNumber, calculateEngagementRate } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('estadisticas-personales')
    .setDescription('Muestra visitas, likes, engagement e ingresos estimados'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user) {
        return await interaction.reply({ 
          content: 'Aún no has registrado ninguna cuenta. Usa los comandos de registro para comenzar.', 
          ephemeral: true 
        });
      }
      
      // Calculate statistics
      let totalViews = 0;
      let totalLikes = 0;
      let totalComments = 0;
      let totalShares = 0;
      let totalFollowers = 0;
      
      // Add social media followers
      if (user.instagram.verified) totalFollowers += user.instagram.followers || 0;
      if (user.tiktok.verified) totalFollowers += user.tiktok.followers || 0;
      if (user.youtube.verified) totalFollowers += user.youtube.subscribers || 0;
      
      // Add post statistics
      user.posts.forEach(post => {
        totalViews += post.views || 0;
        totalLikes += post.likes || 0;
        totalComments += post.comments || 0;
        totalShares += post.shares || 0;
      });
      
      // Calculate engagement rate
      const engagementRate = calculateEngagementRate(totalLikes, totalComments, totalFollowers);
      
      // Estimate earnings (simplified)
      const estimatedEarnings = (totalViews * 0.01) + (totalLikes * 0.05) + (totalShares * 0.1);
      
      const response = `**📊 Estadísticas Personales**
      
👤 Usuario: ${user.username}
📅 Miembro desde: ${user.createdAt.toLocaleDateString('es-ES')}

📱 **Redes Sociales**
👥 Seguidores totales: ${formatNumber(totalFollowers)}

📈 **Estadísticas de Contenido**
👁️ Visitas totales: ${formatNumber(totalViews)}
👍 Likes totales: ${formatNumber(totalLikes)}
💬 Comentarios: ${formatNumber(totalComments)}
🔄 Compartidos: ${formatNumber(totalShares)}
📊 Tasa de engagement: ${engagementRate}%

💰 **Estimaciones Económicas**
💵 Ingresos estimados: $${estimatedEarnings.toFixed(2)}

📈 Sigue subiendo contenido para mejorar tus estadísticas!`;
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al obtener tus estadísticas. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};