const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pago-paypal')
    .setDescription('Registra cuenta PayPal')
    .addStringOption(option =>
      option.setName('email')
        .setDescription('Tu email de PayPal')
        .setRequired(true)),
  async execute(interaction) {
    const paypalEmail = interaction.options.getString('email');
    const userId = interaction.user.id;
    
    try {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(paypalEmail)) {
        return await interaction.reply({ 
          content: 'Por favor proporciona un email válido de PayPal.', 
          ephemeral: true 
        });
      }
      
      // Find user
      let user = await User.findOne({ discordId: userId });
      if (!user) {
        user = new User({
          discordId: userId,
          username: interaction.user.username
        });
      }
      
      // Update user's PayPal info
      user.paymentMethods.paypal = paypalEmail;
      
      await user.save();
      
      await interaction.reply({
        content: `✅ ¡Cuenta PayPal registrada exitosamente!\nEmail: ${paypalEmail}`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al registrar tu cuenta PayPal. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};