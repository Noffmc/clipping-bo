const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const User = require('../models/User');
const Campaign = require('../models/Campaign');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Reinicia la configuración del servidor (solo administradores)')
    .addStringOption(option =>
      option.setName('accion')
        .setDescription('Tipo de reinicio a realizar')
        .setRequired(true)
        .addChoices(
          { name: 'Limpiar usuarios', value: 'users' },
          { name: 'Limpiar campañas', value: 'campaigns' },
          { name: 'Reinicio completo', value: 'full' },
          { name: 'Solo verificaciones', value: 'verifications' }
        ))
    .addBooleanOption(option =>
      option.setName('confirmar')
        .setDescription('Confirmar que quieres realizar esta acción')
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

      const accion = interaction.options.getString('accion');
      const confirmar = interaction.options.getBoolean('confirmar');

      if (!confirmar) {
        return await interaction.reply({ 
          content: '❌ Debes confirmar que quieres realizar esta acción. Esta operación no se puede deshacer.', 
          ephemeral: true 
        });
      }

      await interaction.deferReply({ ephemeral: true });

      let message = '';
      let usersAffected = 0;
      let campaignsAffected = 0;

      switch (accion) {
        case 'users':
          // Clear all users
          const userResult = await User.deleteMany({});
          usersAffected = userResult.deletedCount;
          message = `✅ **Usuarios eliminados exitosamente**\n\n📊 Usuarios eliminados: ${usersAffected}`;
          break;

        case 'campaigns':
          // Clear all campaigns
          const campaignResult = await Campaign.deleteMany({});
          campaignsAffected = campaignResult.deletedCount;
          message = `✅ **Campañas eliminadas exitosamente**\n\n📊 Campañas eliminadas: ${campaignsAffected}`;
          break;

        case 'full':
          // Clear everything
          const userFullResult = await User.deleteMany({});
          const campaignFullResult = await Campaign.deleteMany({});
          usersAffected = userFullResult.deletedCount;
          campaignsAffected = campaignFullResult.deletedCount;
          message = `✅ **Reinicio completo exitoso**\n\n📊 **Datos eliminados:**\n• Usuarios: ${usersAffected}\n• Campañas: ${campaignsAffected}\n\n🔄 El bot está listo para comenzar desde cero.`;
          break;

        case 'verifications':
          // Reset only verifications
          const users = await User.find({});
          let verificationsReset = 0;
          
          for (const user of users) {
            let updated = false;
            
            if (user.instagram.verified) {
              user.instagram.verified = false;
              user.instagram.verificationCode = null;
              updated = true;
            }
            
            if (user.tiktok.verified) {
              user.tiktok.verified = false;
              user.tiktok.verificationCode = null;
              updated = true;
            }
            
            if (user.youtube.verified) {
              user.youtube.verified = false;
              user.youtube.verificationCode = null;
              updated = true;
            }
            
            if (updated) {
              await user.save();
              verificationsReset++;
            }
          }
          
          message = `✅ **Verificaciones reiniciadas exitosamente**\n\n📊 Usuarios afectados: ${verificationsReset}\n\n💡 Los usuarios deberán verificar sus cuentas nuevamente.`;
          break;

        default:
          return await interaction.editReply({ 
            content: '❌ Acción no válida.' 
          });
      }

      await interaction.editReply({
        content: `${message}\n\n⚠️ **Importante:** Esta acción se ha completado y no se puede deshacer.\n📅 Fecha: ${new Date().toLocaleString('es-ES')}`
      });

      // Log the setup action
      console.log(`Setup action performed: ${accion} by ${interaction.user.username} (${interaction.user.id})`);

      // Try to send notification to admin channel
      try {
        const guild = interaction.guild;
        const adminChannel = guild.channels.cache.find(channel => 
          channel.name.includes('admin') || channel.name.includes('log')
        );
        
        if (adminChannel) {
          await adminChannel.send({
            content: `🔧 **SETUP EJECUTADO**\n\n**Acción:** ${accion}\n**Administrador:** ${interaction.user.username}\n**Fecha:** ${new Date().toLocaleString('es-ES')}\n**Usuarios afectados:** ${usersAffected}\n**Campañas afectadas:** ${campaignsAffected}`
          });
        }
      } catch (error) {
        console.log('Could not send admin notification:', error.message);
      }

    } catch (error) {
      console.error(error);
      await interaction.editReply({ 
        content: 'Hubo un error al ejecutar el setup. Por favor intenta de nuevo.'
      });
    }
  },
};