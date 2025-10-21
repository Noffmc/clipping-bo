const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const { generateVerificationCode } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cuenta-instagram')
    .setDescription('Registra tu cuenta de Instagram')
    .addStringOption(option =>
      option.setName('link')
        .setDescription('Link a tu perfil de Instagram')
        .setRequired(true)),
  async execute(interaction) {
    const instagramLink = interaction.options.getString('link');
    const userId = interaction.user.id;
    
    try {
      // Validate Instagram link format
      const instagramRegex = /^(https?:\/\/)?(www\.)?instagram\.com\/[a-zA-Z0-9_.]+\/?$/;
      if (!instagramRegex.test(instagramLink)) {
        return await interaction.reply({ 
          content: 'Por favor proporciona un link válido de Instagram.', 
          ephemeral: true 
        });
      }
      
      // Extract username from link
      const username = instagramLink.split('/')[3];
      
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
      
      // Update user's Instagram info
      user.instagram = {
        username: username,
        verified: false,
        verificationCode: verificationCode
      };
      
      await user.save();
      
      await interaction.reply({
        content: `¡Cuenta de Instagram registrada!
Usuario: ${username}

Para verificar tu cuenta, coloca este código en tu biografía de Instagram y usa el comando /verificar-instagram:
\`${verificationCode}\``,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al registrar tu cuenta de Instagram. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};