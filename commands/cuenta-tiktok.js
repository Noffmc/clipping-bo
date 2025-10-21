const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const { generateVerificationCode } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cuenta-tiktok')
    .setDescription('Registra tu cuenta de TikTok')
    .addStringOption(option =>
      option.setName('link')
        .setDescription('Link a tu perfil de TikTok')
        .setRequired(true)),
  async execute(interaction) {
    const tiktokLink = interaction.options.getString('link');
    const userId = interaction.user.id;
    
    try {
      // Validate TikTok link format
      const tiktokRegex = /^(https?:\/\/)?(www\.)?tiktok\.com\/@([a-zA-Z0-9_.]+)\/?$/;
      if (!tiktokRegex.test(tiktokLink)) {
        return await interaction.reply({ 
          content: 'Por favor proporciona un link válido de TikTok.', 
          ephemeral: true 
        });
      }
      
      // Extract username from link
      const match = tiktokLink.match(tiktokRegex);
      const username = match[3];
      
      // Check if user exists, create if not
      let user = await User.findOne({ discordId: userId });
      if (!user) {
        user = new User({
          discordId: userId,
          username: interaction.user.username
        });
      }
      
      // Generate verification code
      const verificationCode = generateVerificationCode();
      
      // Update user's TikTok info
      user.tiktok = {
        username: username,
        verified: false,
        verificationCode: verificationCode
      };
      
      await user.save();
      
      await interaction.reply({
        content: `¡Cuenta de TikTok registrada!
Usuario: @${username}

Para verificar tu cuenta, coloca este código en tu biografía de TikTok y usa el comando /verificar-tiktok:
\`${verificationCode}\``,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al registrar tu cuenta de TikTok. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};