const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('soporte')
    .setDescription('Abre un ticket de ayuda con el equipo de soporte'),
  async execute(interaction) {
    const userId = interaction.user.id;
    const username = interaction.user.username;
    
    try {
      // Create support ticket information
      const ticketId = `CLIP-${Date.now().toString().slice(-6)}`;
      const timestamp = new Date().toLocaleString('es-ES');
      
      const supportMessage = `🎫 **TICKET DE SOPORTE CREADO**

📋 **Información del ticket:**
• ID: ${ticketId}
• Usuario: ${username} (${userId})
• Fecha: ${timestamp}

📞 **Próximos pasos:**
1. Un miembro del equipo de soporte se pondrá en contacto contigo
2. Recibirás una respuesta en un plazo de 24-48 horas
3. Mantén este ID de ticket para futuras referencias

💡 **Mientras tanto, puedes:**
• Revisar la guía de comandos con \`/ayuda\`
• Verificar el estado de tus cuentas con \`/estado-verificacion\`
• Consultar tus estadísticas con \`/estadisticas-personales\`

📧 **Contacto directo:**
Si es urgente, también puedes contactarnos por:
• Email: soporte@clippingbot.com
• Discord: Clipping Support#1234

¡Gracias por usar Clipping Bot!`;

      await interaction.reply({
        content: supportMessage,
        ephemeral: true
      });

      // Try to send notification to admin channel
      try {
        const guild = interaction.guild;
        const adminChannel = guild.channels.cache.find(channel => 
          channel.name.includes('soporte') || 
          channel.name.includes('support') || 
          channel.name.includes('admin') || 
          channel.name.includes('tickets')
        );
        
        if (adminChannel) {
          await adminChannel.send({
            content: `🆘 **NUEVO TICKET DE SOPORTE**\n\n**ID:** ${ticketId}\n**Usuario:** ${username} (${userId})\n**Fecha:** ${timestamp}\n\n*El usuario ha sido notificado sobre los próximos pasos.*`
          });
        }
      } catch (error) {
        console.log('Could not send admin notification:', error.message);
      }

      // Log the support request
      console.log(`Support ticket created: ${ticketId} by ${username} (${userId})`);

    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al crear tu ticket de soporte. Por favor intenta de nuevo o contacta directamente al equipo de soporte.', 
        ephemeral: true 
      });
    }
  },
};