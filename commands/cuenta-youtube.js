const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const { generateVerificationCode } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cuenta-youtube')
    .setDescription('Registra tu canal de YouTube')
    .addStringOption(option =>
      option.setName('link')
        .setDescription('Link a tu canal de YouTube')
        .setRequired(true)),
  async execute(interaction) {
    const youtubeLink = interaction.options.getString('link');
    const userId = interaction.user.id;
    
    try {
      // Validate YouTube link format
      const youtubeRegex = /^(https?:\/\/)?(www\.)?youtube\.com\/(channel\/[a-zA-Z0-9_-]+|@([a-zA-Z0-9_.-]+))\/?$/;
      if (!youtubeRegex.test(youtubeLink)) {
        return await interaction.reply({ 
          content: 'Por favor proporciona un link válido de YouTube.', 
          ephemeral: true 
        });
      }
      
      // Extract channel info from link
      let channelId, channelName;
      const match = youtubeLink.match(youtubeRegex);
      
      if (match[3].startsWith('channel/')) {
        channelId = match[3].replace('channel/', '');
      } else {
        channelName = match[4];
      }
      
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
      
      // Update user's YouTube info
      user.youtube = {
        channelId: channelId || '',
        channelName: channelName || '',
        verified: false,
        verificationCode: verificationCode
      };
      
      await user.save();
      
      await interaction.reply({
        content: `¡Canal de YouTube registrado!
Canal: ${channelName ? '@' + channelName : channelId}

Para verificar tu canal, coloca este código en la descripción de tu canal y usa el comando /verificar-youtube:
\`${verificationCode}\``,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al registrar tu canal de YouTube. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};