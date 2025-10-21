const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const User = require('../models/User');
const Campaign = require('../models/Campaign');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('restore')
    .setDescription('Restaura la base de datos desde un backup (solo administradores)')
    .addAttachmentOption(option =>
      option.setName('archivo')
        .setDescription('Archivo de backup (.json)')
        .setRequired(true))
    .addBooleanOption(option =>
      option.setName('confirmar')
        .setDescription('Confirmar que quieres sobrescribir todos los datos')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    try {
      // Check if user has admin permissions
      if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return await interaction.reply({ 
          content: '❌ No tienes permisos para usar este comando.', 
          ephemeral: true 
        });
      }

      const confirmar = interaction.options.getBoolean('confirmar');
      if (!confirmar) {
        return await interaction.reply({ 
          content: '❌ Debes confirmar que quieres restaurar los datos. Esto sobrescribirá toda la información actual.', 
          ephemeral: true 
        });
      }

      const attachment = interaction.options.getAttachment('archivo');
      
      if (!attachment.name.endsWith('.json')) {
        return await interaction.reply({ 
          content: '❌ El archivo debe ser un archivo JSON válido.', 
          ephemeral: true 
        });
      }

      await interaction.deferReply({ ephemeral: true });

      // Download and parse backup file
      const response = await fetch(attachment.url);
      const backupData = await response.json();

      // Validate backup structure
      if (!backupData.data || !backupData.data.users || !backupData.data.campaigns) {
        return await interaction.editReply({ 
          content: '❌ El archivo de backup no tiene el formato correcto.' 
        });
      }

      // Clear existing data
      await User.deleteMany({});
      await Campaign.deleteMany({});

      // Restore users
      if (backupData.data.users.length > 0) {
        await User.insertMany(backupData.data.users);
      }

      // Restore campaigns
      if (backupData.data.campaigns.length > 0) {
        await Campaign.insertMany(backupData.data.campaigns);
      }

      await interaction.editReply({
        content: `✅ **Restauración completada exitosamente!**

📊 **Datos restaurados:**
• Usuarios: ${backupData.data.users.length}
• Campañas: ${backupData.data.campaigns.length}
• Fecha del backup: ${new Date(backupData.timestamp).toLocaleString('es-ES')}
• Versión: ${backupData.version || 'N/A'}

⚠️ **Importante:** Todos los datos anteriores han sido reemplazados.`
      });

    } catch (error) {
      console.error(error);
      await interaction.editReply({ 
        content: 'Hubo un error al restaurar el backup. Verifica que el archivo sea válido e intenta de nuevo.'
      });
    }
  },
};