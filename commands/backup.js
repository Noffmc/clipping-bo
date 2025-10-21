const { SlashCommandBuilder, PermissionFlagsBits, AttachmentBuilder } = require('discord.js');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('backup')
    .setDescription('Crea un backup de la base de datos (solo administradores)')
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

      await interaction.deferReply({ ephemeral: true });

      // Get all data
      const users = await User.find({});
      const campaigns = await Campaign.find({});

      // Create backup object
      const backup = {
        timestamp: new Date().toISOString(),
        version: '1.0',
        data: {
          users: users,
          campaigns: campaigns
        },
        stats: {
          totalUsers: users.length,
          totalCampaigns: campaigns.length,
          verifiedUsers: users.filter(u => 
            u.instagram.verified || u.tiktok.verified || u.youtube.verified
          ).length
        }
      };

      // Create backup filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `clipping-backup-${timestamp}.json`;
      const filepath = path.join(__dirname, '..', 'backups', filename);

      // Ensure backups directory exists
      const backupsDir = path.join(__dirname, '..', 'backups');
      if (!fs.existsSync(backupsDir)) {
        fs.mkdirSync(backupsDir, { recursive: true });
      }

      // Write backup file
      fs.writeFileSync(filepath, JSON.stringify(backup, null, 2));

      // Create attachment
      const attachment = new AttachmentBuilder(filepath, { name: filename });

      await interaction.editReply({
        content: `✅ **Backup creado exitosamente!**

📊 **Estadísticas del backup:**
• Usuarios totales: ${backup.stats.totalUsers}
• Usuarios verificados: ${backup.stats.verifiedUsers}
• Campañas totales: ${backup.stats.totalCampaigns}
• Fecha: ${new Date().toLocaleString('es-ES')}

📁 **Archivo:** ${filename}`,
        files: [attachment]
      });

      // Clean up temporary file after sending
      setTimeout(() => {
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      }, 5000);

    } catch (error) {
      console.error(error);
      await interaction.editReply({ 
        content: 'Hubo un error al crear el backup. Por favor intenta de nuevo.'
      });
    }
  },
};