const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('subir-post')
    .setDescription('Registra un clip/post en la base de datos')
    .addStringOption(option =>
      option.setName('plataforma')
        .setDescription('Plataforma del post (instagram, tiktok, youtube)')
        .setRequired(true)
        .addChoices(
          { name: 'Instagram', value: 'instagram' },
          { name: 'TikTok', value: 'tiktok' },
          { name: 'YouTube', value: 'youtube' }
        ))
    .addStringOption(option =>
      option.setName('link')
        .setDescription('Link al clip/post')
        .setRequired(true)),
  async execute(interaction) {
    const platform = interaction.options.getString('plataforma');
    const link = interaction.options.getString('link');
    const userId = interaction.user.id;
    
    try {
      // Validate link format based on platform
      let isValidLink = false;
      let postId = null;
      
      switch (platform) {
        case 'instagram':
          // Instagram post regex
          const instagramRegex = /^(https?:\/\/)?(www\.)?instagram\.com\/p\/[a-zA-Z0-9_-]+\/?$/;
          isValidLink = instagramRegex.test(link);
          if (isValidLink) {
            postId = link.split('/')[4];
          }
          break;
        case 'tiktok':
          // TikTok video regex
          const tiktokRegex = /^(https?:\/\/)?(www\.)?tiktok\.com\/@([a-zA-Z0-9_.]+)\/video\/(\d+)\/?$/;
          isValidLink = tiktokRegex.test(link);
          if (isValidLink) {
            const match = link.match(tiktokRegex);
            postId = match[4];
          }
          break;
        case 'youtube':
          // YouTube video regex
          const youtubeRegex = /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)\/?$/;
          isValidLink = youtubeRegex.test(link);
          if (isValidLink) {
            const match = link.match(youtubeRegex);
            postId = match[3];
          }
          break;
      }
      
      if (!isValidLink) {
        let platformName = '';
        switch (platform) {
          case 'instagram': platformName = 'Instagram'; break;
          case 'tiktok': platformName = 'TikTok'; break;
          case 'youtube': platformName = 'YouTube'; break;
        }
        
        return await interaction.reply({ 
          content: `Por favor proporciona un link válido de ${platformName}.`, 
          ephemeral: true 
        });
      }
      
      // Find user
      let user = await User.findOne({ discordId: userId });
      if (!user) {
        user = new User({
          discordId: userId,
          username: interaction.user.username
        });
      }
      
      // Check if post already exists
      const existingPost = user.posts.find(post => post.url === link);
      if (existingPost) {
        return await interaction.reply({ 
          content: 'Este post ya ha sido registrado anteriormente.', 
          ephemeral: true 
        });
      }
      
      // Add post to user's posts
      user.posts.push({
        platform: platform,
        url: link,
        uploadDate: new Date()
      });
      
      await user.save();
      
      // Get platform name in Spanish
      let platformName = '';
      switch (platform) {
        case 'instagram': platformName = 'Instagram'; break;
        case 'tiktok': platformName = 'TikTok'; break;
        case 'youtube': platformName = 'YouTube'; break;
      }
      
      await interaction.reply({
        content: `✅ ¡Post registrado exitosamente!\nPlataforma: ${platformName}\nID: ${postId}\nLink: ${link}`,
        ephemeral: true
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ 
        content: 'Hubo un error al registrar tu post. Por favor intenta de nuevo.', 
        ephemeral: true 
      });
    }
  },
};