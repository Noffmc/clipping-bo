const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const { formatNumber } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ranking-completo')
    .setDescription('Muestra el ranking global completo de todos los usuarios'),
  async execute(interaction) {
    try {
      await interaction.deferReply();

      // Get all users with posts
      const users = await User.find({ 'posts.0': { $exists: true } });

      if (users.length === 0) {
        return await interaction.editReply({
          content: '📊 Aún no hay usuarios con posts registrados en el sistema.'
        });
      }

      // Calculate stats for each user
      const userStats = users.map(user => {
        const totalViews = user.posts.reduce((sum, post) => sum + (post.views || 0), 0);
        const totalLikes = user.posts.reduce((sum, post) => sum + (post.likes || 0), 0);
        const totalComments = user.posts.reduce((sum, post) => sum + (post.comments || 0), 0);
        const totalPosts = user.posts.length;
        const avgViews = totalPosts > 0 ? Math.round(totalViews / totalPosts) : 0;
        
        // Calculate engagement score
        const engagementScore = totalViews + (totalLikes * 5) + (totalComments * 10);
        
        return {
          username: user.username,
          totalViews,
          totalLikes,
          totalComments,
          totalPosts,
          avgViews,
          engagementScore,
          points: user.points || 0,
          verified: user.instagram.verified || user.tiktok.verified || user.youtube.verified
        };
      });

      // Sort by engagement score
      userStats.sort((a, b) => b.engagementScore - a.engagementScore);

      // Create ranking message
      let rankingMessage = '🏆 **RANKING GLOBAL COMPLETO**\n\n';
      
      // Top 10 detailed ranking
      rankingMessage += '**🥇 TOP 10 DETALLADO:**\n';
      userStats.slice(0, 10).forEach((user, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        const verifiedIcon = user.verified ? '✅' : '';
        
        rankingMessage += `${medal} **${user.username}** ${verifiedIcon}\n`;
        rankingMessage += `   📊 Score: ${formatNumber(user.engagementScore)} | 👁️ ${formatNumber(user.totalViews)} vistas\n`;
        rankingMessage += `   👍 ${formatNumber(user.totalLikes)} likes | 📱 ${user.totalPosts} posts | 💰 ${user.points} pts\n\n`;
      });

      // Categories
      if (userStats.length > 10) {
        rankingMessage += '\n**📈 CATEGORÍAS ESPECIALES:**\n';
        
        // Most posts
        const mostPosts = userStats.reduce((prev, current) => 
          (prev.totalPosts > current.totalPosts) ? prev : current
        );
        rankingMessage += `📱 **Más activo:** ${mostPosts.username} (${mostPosts.totalPosts} posts)\n`;
        
        // Best average views
        const bestAvg = userStats.reduce((prev, current) => 
          (prev.avgViews > current.avgViews) ? prev : current
        );
        rankingMessage += `🎯 **Mejor promedio:** ${bestAvg.username} (${formatNumber(bestAvg.avgViews)} vistas/post)\n`;
        
        // Most points
        const mostPoints = userStats.reduce((prev, current) => 
          (prev.points > current.points) ? prev : current
        );
        rankingMessage += `💰 **Más puntos:** ${mostPoints.username} (${mostPoints.points} puntos)\n`;
      }

      // Global stats
      const totalUsers = userStats.length;
      const totalViews = userStats.reduce((sum, user) => sum + user.totalViews, 0);
      const totalPosts = userStats.reduce((sum, user) => sum + user.totalPosts, 0);
      const verifiedUsers = userStats.filter(user => user.verified).length;

      rankingMessage += `\n**📊 ESTADÍSTICAS GLOBALES:**\n`;
      rankingMessage += `👥 Usuarios activos: ${totalUsers}\n`;
      rankingMessage += `✅ Usuarios verificados: ${verifiedUsers}\n`;
      rankingMessage += `📱 Posts totales: ${totalPosts}\n`;
      rankingMessage += `👁️ Vistas totales: ${formatNumber(totalViews)}\n`;

      // Split message if too long
      if (rankingMessage.length > 2000) {
        const parts = [];
        let currentPart = '';
        const lines = rankingMessage.split('\n');
        
        for (const line of lines) {
          if ((currentPart + line + '\n').length > 2000) {
            parts.push(currentPart);
            currentPart = line + '\n';
          } else {
            currentPart += line + '\n';
          }
        }
        if (currentPart) parts.push(currentPart);
        
        await interaction.editReply({ content: parts[0] });
        for (let i = 1; i < parts.length; i++) {
          await interaction.followUp({ content: parts[i] });
        }
      } else {
        await interaction.editReply({ content: rankingMessage });
      }

    } catch (error) {
      console.error(error);
      await interaction.editReply({ 
        content: 'Hubo un error al generar el ranking completo. Por favor intenta de nuevo.'
      });
    }
  },
};