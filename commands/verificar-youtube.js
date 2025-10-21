const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verificar-youtube')
    .setDescription('Verifica tu canal de YouTube colocando el código en la descripción'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user || !user.youtube.channelName && !user.youtube.channelId) {
        return await interaction.reply({ 
          content: 'Primero debes registrar tu canal de YouTube con /cuenta-youtube.', 
          ephemeral: true 
        });
      }
      
      if (user.youtube.verified) {
        return await interaction.reply({ 
          content: 'Tu canal de YouTube ya está verificado.', 
          ephemeral: true 
        });
      }
      
      // In a real implementation, we would check the YouTube Data API to verify the code
      // is in the channel's description. For now, we'll simulate this.
      
      // Simulate verification (in reality, you would use YouTube's Data API)
      user.youtube.verified = true;
      await user.save();
      
      await interaction.reply({
        content: `✅ ¡Tu canal de YouTube ha sido verificado exitosamente!`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al verificar tu canal de YouTube. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};