const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pago-bitcoin')
    .setDescription('Registra billetera BTC')
    .addStringOption(option =>
      option.setName('wallet')
        .setDescription('Dirección de tu billetera Bitcoin')
        .setRequired(true)),
  async execute(interaction) {
    const wallet = interaction.options.getString('wallet');
    const userId = interaction.user.id;
    
    try {
      // Basic Bitcoin address validation (simplified)
      // Real validation would be more complex
      if (wallet.length < 26 || wallet.length > 35) {
        return await interaction.reply({ 
          content: 'Por favor proporciona una dirección de billetera Bitcoin válida.', 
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
      
      // Update user's Bitcoin info
      user.paymentMethods.bitcoin = wallet;
      
      await user.save();
      
      await interaction.reply({
        content: `✅ ¡Billetera Bitcoin registrada exitosamente!\nDirección: ${wallet}`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al registrar tu billetera Bitcoin. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};