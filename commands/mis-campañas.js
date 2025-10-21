const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const { formatNumber } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mis-campañas')
    .setDescription('Lista tus campañas activas e historial'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      await interaction.deferReply({ ephemeral: true });

      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user) {
        return await interaction.editReply({
          content: 'Aún no has registrado ninguna cuenta. Usa los comandos de registro para comenzar.'
        });
      }

      // Get all campaigns where user is a participant
      const campaigns = await Campaign.find({
        'participants.userId': user._id
      });

      if (campaigns.length === 0) {
        return await interaction.editReply({
          content: '📋 No estás participando en ninguna campaña actualmente.\n\n💡 Las campañas se asignan automáticamente cuando cumples los requisitos o un administrador te invita.'
        });
      }

      let response = '📋 **MIS CAMPAÑAS**\n\n';

      // Separate active and completed campaigns
      const activeCampaigns = campaigns.filter(c => c.isActive && new Date() <= c.endDate);
      const completedCampaigns = campaigns.filter(c => !c.isActive || new Date() > c.endDate);

      // Active campaigns
      if (activeCampaigns.length > 0) {
        response += '🟢 **CAMPAÑAS ACTIVAS:**\n';
        
        for (const campaign of activeCampaigns) {
          const participant = campaign.participants.find(p => p.userId.toString() === user._id.toString());
          const progress = participant ? participant.progress : { views: 0, likes: 0, shares: 0, comments: 0 };
          
          const daysLeft = Math.ceil((campaign.endDate - new Date()) / (1000 * 60 * 60 * 24));
          
          // Calculate progress percentages
          const viewsProgress = campaign.objectives.views > 0 ? 
            Math.min(100, (progress.views / campaign.objectives.views * 100)) : 0;
          const likesProgress = campaign.objectives.likes > 0 ? 
            Math.min(100, (progress.likes / campaign.objectives.likes * 100)) : 0;
          
          response += `\n**${campaign.name}**\n`;
          response += `📝 ${campaign.description}\n`;
          response += `⏰ ${daysLeft} días restantes\n`;
          response += `📊 Progreso:\n`;
          response += `   👁️ Vistas: ${formatNumber(progress.views)}/${formatNumber(campaign.objectives.views)} (${viewsProgress.toFixed(1)}%)\n`;
          response += `   👍 Likes: ${formatNumber(progress.likes)}/${formatNumber(campaign.objectives.likes)} (${likesProgress.toFixed(1)}%)\n`;
          response += `   💬 Comentarios: ${formatNumber(progress.comments)}/${formatNumber(campaign.objectives.comments)}\n`;
          response += `   🔄 Shares: ${formatNumber(progress.shares)}/${formatNumber(campaign.objectives.shares)}\n`;
          
          // Calculate potential earnings
          const potentialPoints = 
            (progress.views * campaign.rewards.pointsPerView) +
            (progress.likes * campaign.rewards.pointsPerLike) +
            (progress.shares * campaign.rewards.pointsPerShare) +
            (progress.comments * campaign.rewards.pointsPerComment);
          
          response += `   💰 Puntos ganados: ${potentialPoints}\n`;
        }
      }

      // Completed campaigns
      if (completedCampaigns.length > 0) {
        response += '\n🔴 **CAMPAÑAS COMPLETADAS:**\n';
        
        for (const campaign of completedCampaigns.slice(0, 5)) { // Show last 5
          const participant = campaign.participants.find(p => p.userId.toString() === user._id.toString());
          const progress = participant ? participant.progress : { views: 0, likes: 0, shares: 0, comments: 0 };
          
          const totalPoints = 
            (progress.views * campaign.rewards.pointsPerView) +
            (progress.likes * campaign.rewards.pointsPerLike) +
            (progress.shares * campaign.rewards.pointsPerShare) +
            (progress.comments * campaign.rewards.pointsPerComment);
          
          response += `\n**${campaign.name}**\n`;
          response += `📅 Finalizada: ${campaign.endDate.toLocaleDateString('es-ES')}\n`;
          response += `📊 Resultados: ${formatNumber(progress.views)} vistas, ${formatNumber(progress.likes)} likes\n`;
          response += `💰 Puntos obtenidos: ${totalPoints}\n`;
        }
        
        if (completedCampaigns.length > 5) {
          response += `\n... y ${completedCampaigns.length - 5} campañas más\n`;
        }
      }

      // Summary stats
      const totalCampaigns = campaigns.length;
      const totalPointsEarned = user.points || 0;
      
      response += `\n**📈 RESUMEN:**\n`;
      response += `🎯 Campañas totales: ${totalCampaigns}\n`;
      response += `🟢 Activas: ${activeCampaigns.length}\n`;
      response += `🔴 Completadas: ${completedCampaigns.length}\n`;
      response += `💰 Puntos totales: ${totalPointsEarned}\n`;

      // Split message if too long
      if (response.length > 2000) {
        const parts = [];
        let currentPart = '';
        const lines = response.split('\n');
        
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
          await interaction.followUp({ content: parts[i], ephemeral: true });
        }
      } else {
        await interaction.editReply({ content: response });
      }

    } catch (error) {
      console.error(error);
      await interaction.editReply({ 
        content: 'Hubo un error al obtener tus campañas. Por favor intenta de nuevo.'
      });
    }
  },
};