const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pago-transferencia')
    .setDescription('Registra cuenta bancaria')
    .addStringOption(option =>
      option.setName('iban')
        .setDescription('Tu IBAN bancario')
        .setRequired(true)),
  async execute(interaction) {
    const iban = interaction.options.getString('iban');
    const userId = interaction.user.id;
    
    try {
      // Basic IBAN validation (simplified)
      const cleanIban = iban.replace(/\s/g, '').toUpperCase();
      if (cleanIban.length < 15 || cleanIban.length > 34) {
        return await interaction.reply({ 
          content: 'Por favor proporciona un IBAN válido.', 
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
      
      // Update user's bank transfer info
      user.paymentMethods.bankTransfer = cleanIban;
      
      await user.save();
      
      await interaction.reply({
        content: `✅ ¡Cuenta bancaria registrada exitosamente!\nIBAN: ${cleanIban}`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al registrar tu cuenta bancaria. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};