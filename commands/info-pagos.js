const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('info-pagos')
    .setDescription('Muestra métodos de pago disponibles'),
  async execute(interaction) {
    try {
      const response = `**💳 Métodos de Pago Disponibles**
      
1. **PayPal** - Recibe pagos directamente en tu cuenta PayPal
   Comando: \`/pago-paypal [email]\`
   
2. **Transferencia Bancaria** - Recibe pagos por transferencia
   Comando: \`/pago-transferencia [IBAN]\`
   
3. **Bitcoin** - Recibe pagos en criptomonedas
   Comando: \`/pago-bitcoin [wallet]\`
   
Usa el comando correspondiente a tu método preferido para registrarlo.
Una vez registrado, puedes consultar tu método con \`/mi-metodo-pago\`.`;
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al obtener la información de pagos. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};