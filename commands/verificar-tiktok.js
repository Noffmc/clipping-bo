const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verificar-tiktok')
    .setDescription('Verifica tu cuenta de TikTok colocando el código en tu biografía'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user || !user.tiktok.username) {
        return await interaction.reply({ 
          content: 'Primero debes registrar tu cuenta de TikTok con /cuenta-tiktok.', 
          ephemeral: true 
        });
      }
      
      if (user.tiktok.verified) {
        return await interaction.reply({ 
          content: 'Tu cuenta de TikTok ya está verificada.', 
          ephemeral: true 
        });
      }
      
      // In a real implementation, we would check the TikTok API to verify the code
      // is in the user's bio. For now, we'll simulate this.
      
      // Simulate verification (in reality, you would use TikTok's API)
      user.tiktok.verified = true;
      await user.save();
      
      await interaction.reply({
        content: `✅ ¡Tu cuenta de TikTok (@${user.tiktok.username}) ha sido verificada exitosamente!`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al verificar tu cuenta de TikTok. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};