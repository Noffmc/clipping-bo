const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mi-metodo-pago')
    .setDescription('Consulta método de cobro actual'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user) {
        return await interaction.reply({ 
          content: 'Aún no has registrado ningún método de pago. Usa /info-pagos para ver las opciones disponibles.', 
          ephemeral: true 
        });
      }
      
      const paymentMethods = user.paymentMethods;
      
      if (!paymentMethods.paypal && !paymentMethods.bankTransfer && !paymentMethods.bitcoin) {
        return await interaction.reply({ 
          content: 'Aún no has registrado ningún método de pago. Usa /info-pagos para ver las opciones disponibles.', 
          ephemeral: true 
        });
      }
      
      let response = '**💳 Tu Método de Pago Actual**\n\n';
      
      if (paymentMethods.paypal) {
        response += `📧 **PayPal**: ${paymentMethods.paypal}\n`;
      }
      
      if (paymentMethods.bankTransfer) {
        response += `🏦 **Transferencia Bancaria**: ${paymentMethods.bankTransfer}\n`;
      }
      
      if (paymentMethods.bitcoin) {
        response += `₿ **Bitcoin**: ${paymentMethods.bitcoin}\n`;
      }
      
      response += '\nPara cambiar tu método de pago, simplemente registra uno nuevo con los comandos correspondientes.';
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al obtener tu método de pago. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};