const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ayuda')
    .setDescription('Muestra guía completa de comandos'),
  async execute(interaction) {
    try {
      const response = `**🤖 Clipping Bot - Guía de Comandos**

📋 **Registro y Verificación**
/cuenta-instagram [link] - Registra cuenta de Instagram
/cuenta-tiktok [link] - Registra cuenta de TikTok
/cuenta-youtube [link] - Registra canal de YouTube
/verificar-instagram - Verifica cuenta de Instagram
/verificar-tiktok - Verifica cuenta de TikTok
/verificar-youtube - Verifica canal de YouTube
/estado-verificacion - Muestra estado de verificación

📤 **Gestión de Publicaciones**
/subir-post [plataforma] [link] - Registra clip/post
/mis-videos - Lista de publicaciones registradas
/eliminar-video [ID] - Borra un clip subido
/ranking - Muestra top de editores
/ranking-completo - Ranking global

💰 **Pagos y Métodos de Cobro**
/info-pagos - Muestra métodos disponibles
/pago-paypal [email] - Registra cuenta PayPal
/pago-transferencia [IBAN] - Registra cuenta bancaria
/pago-bitcoin [wallet] - Registra billetera BTC
/mi-metodo-pago - Consulta método de cobro actual


📊 **Estadísticas y Campañas**
/estadisticas-personales - Muestra tus estadísticas
/estado-campaña - Muestra progreso en campañas
/mis-campañas - Lista campañas activas
/admin-crear-campaña - Crea nueva campaña (admin)
/admin-broadcast [mensaje] - Envía mensaje global (admin)

🏆 **Puntos y Logros**
/logros - Muestra insignias desbloqueadas

🔒 **Seguridad y Configuración**
/backup - Guarda base de datos (admin)
/restore - Restaura base de datos (admin)
/soporte - Abre ticket de ayuda

¿Necesitas ayuda con un comando específico? ¡Pregúntame!`;
      
      await interaction.reply({
        content: response,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al mostrar la ayuda. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};