const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const Campaign = require('../models/Campaign');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('estado-campaña')
    .setDescription('Muestra objetivos, visitas totales y progreso del usuario'),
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
      
      // Find active campaigns
      const activeCampaigns = await Campaign.find({ isActive: true });
      
      if (activeCampaigns.length === 0) {
        return await interaction.reply({ 
          content: 'Actualmente no hay campañas activas.', 
          ephemeral: true 
        });
      }
      
      let response = '**🏁 Estado de Campañas Activas**\n\n';
      
      // Process each active campaign
      for (const campaign of activeCampaigns) {
        // Find user's participation in this campaign
        const participant = campaign.participants.find(p => p.userId.toString() === user._id.toString());
        
        response += `**${campaign.name}**\n`;
        response += `📝 ${campaign.description}\n`;
        response += `📅 Finaliza: ${campaign.endDate.toLocaleDateString('es-ES')}\n\n`;
        
        response += `🎯 **Objetivos**\n`;
        response += `👁️ Visitas: ${campaign.objectives.views.toLocaleString('es-ES')}\n`;
        response += `👍 Likes: ${campaign.objectives.likes.toLocaleString('es-ES')}\n`;
        response += `🔄 Compartidos: ${campaign.objectives.shares.toLocaleString('es-ES')}\n`;
        response += `💬 Comentarios: ${campaign.objectives.comments.toLocaleString('es-ES')}\n\n`;
        
        if (participant) {
          response += `📊 **Tu Progreso**\n`;
          response += `👁️ Visitas: ${participant.progress.views.toLocaleString('es-ES')} de ${campaign.objectives.views.toLocaleString('es-ES')} (${Math.min(100, Math.round(participant.progress.views/campaign.objectives.views*100))}%)\n`;
          response += `👍 Likes: ${participant.progress.likes.toLocaleString('es-ES')} de ${campaign.objectives.likes.toLocaleString('es-ES')} (${Math.min(100, Math.round(participant.progress.likes/campaign.objectives.likes*100))}%)\n`;
          response += `🔄 Compartidos: ${participant.progress.shares.toLocaleString('es-ES')} de ${campaign.objectives.shares.toLocaleString('es-ES')} (${Math.min(100, Math.round(participant.progress.shares/campaign.objectives.shares*100))}%)\n`;
          response += `💬 Comentarios: ${participant.progress.comments.toLocaleString('es-ES')} de ${campaign.objectives.comments.toLocaleString('es-ES')} (${Math.min(100, Math.round(participant.progress.comments/campaign.objectives.comments*100))}%)\n\n`;
        } else {
          response += `📊 **Tu Progreso**\n`;
          response += `Aún no estás participando en esta campaña.\n\n`;
        }
      }
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al obtener el estado de las campañas. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};