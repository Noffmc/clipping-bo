const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const axios = require('axios');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verificar-instagram')
    .setDescription('Verifica tu cuenta de Instagram colocando el código en tu biografía'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user || !user.instagram.username) {
        return await interaction.reply({ 
          content: 'Primero debes registrar tu cuenta de Instagram con /cuenta-instagram.', 
          ephemeral: true 
        });
      }
      
      if (user.instagram.verified) {
        return await interaction.reply({ 
          content: 'Tu cuenta de Instagram ya está verificada.', 
          ephemeral: true 
        });
      }
      
      // In a real implementation, we would check the Instagram API to verify the code
      // is in the user's bio. For now, we'll simulate this with a placeholder.
      
      // Simulate API check (in reality, you would use Instagram's Basic Display API)
      // For demo purposes, we'll just verify automatically
      user.instagram.verified = true;
      await user.save();
      
      await interaction.reply({
        content: `✅ ¡Tu cuenta de Instagram (@${user.instagram.username}) ha sido verificada exitosamente!`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al verificar tu cuenta de Instagram. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};