const { SlashCommandBuilder } = require('discord.js');
const User = require('../models/User');
const { formatNumber } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('logros')
    .setDescription('Muestra tus insignias y logros desbloqueados'),
  async execute(interaction) {
    const userId = interaction.user.id;
    
    try {
      await interaction.deferReply({ ephemeral: true });

      // Find user
      const user = await User.findOne({ discordId: userId });
      if (!user) {
        return await interaction.editReply({
          content: 'Aún no has registrado ninguna cuenta. Usa los comandos de registro para comenzar.'
        });
      }

      // Calculate current stats
      const totalViews = user.posts.reduce((sum, post) => sum + (post.views || 0), 0);
      const totalLikes = user.posts.reduce((sum, post) => sum + (post.likes || 0), 0);
      const totalPosts = user.posts.length;
      const verifiedPlatforms = [
        user.instagram.verified,
        user.tiktok.verified,
        user.youtube.verified
      ].filter(Boolean).length;

      // Define all possible achievements
      const achievements = [
        {
          id: 'first_post',
          name: 'Primer Paso',
          description: 'Sube tu primer post',
          icon: '🎬',
          unlocked: totalPosts >= 1,
          progress: Math.min(totalPosts, 1),
          target: 1
        },
        {
          id: 'verified_account',
          name: 'Verificado',
          description: 'Verifica tu primera cuenta',
          icon: '✅',
          unlocked: verifiedPlatforms >= 1,
          progress: Math.min(verifiedPlatforms, 1),
          target: 1
        },
        {
          id: 'multi_platform',
          name: 'Multi-Plataforma',
          description: 'Verifica cuentas en 2 plataformas',
          icon: '🌐',
          unlocked: verifiedPlatforms >= 2,
          progress: Math.min(verifiedPlatforms, 2),
          target: 2
        },
        {
          id: 'triple_threat',
          name: 'Triple Amenaza',
          description: 'Verifica cuentas en las 3 plataformas',
          icon: '🏆',
          unlocked: verifiedPlatforms >= 3,
          progress: Math.min(verifiedPlatforms, 3),
          target: 3
        },
        {
          id: 'content_creator',
          name: 'Creador de Contenido',
          description: 'Sube 10 posts',
          icon: '📱',
          unlocked: totalPosts >= 10,
          progress: Math.min(totalPosts, 10),
          target: 10
        },
        {
          id: 'viral_starter',
          name: 'Inicio Viral',
          description: 'Alcanza 1,000 vistas totales',
          icon: '🚀',
          unlocked: totalViews >= 1000,
          progress: Math.min(totalViews, 1000),
          target: 1000
        },
        {
          id: 'viral_master',
          name: 'Maestro Viral',
          description: 'Alcanza 10,000 vistas totales',
          icon: '⭐',
          unlocked: totalViews >= 10000,
          progress: Math.min(totalViews, 10000),
          target: 10000
        },
        {
          id: 'like_magnet',
          name: 'Imán de Likes',
          description: 'Consigue 1,000 likes totales',
          icon: '💖',
          unlocked: totalLikes >= 1000,
          progress: Math.min(totalLikes, 1000),
          target: 1000
        },
        {
          id: 'consistent_creator',
          name: 'Creador Consistente',
          description: 'Sube 50 posts',
          icon: '📈',
          unlocked: totalPosts >= 50,
          progress: Math.min(totalPosts, 50),
          target: 50
        },
        {
          id: 'points_collector',
          name: 'Coleccionista de Puntos',
          description: 'Acumula 1,000 puntos',
          icon: '💰',
          unlocked: user.points >= 1000,
          progress: Math.min(user.points, 1000),
          target: 1000
        }
      ];

      // Update user badges if new achievements are unlocked
      const currentBadgeIds = user.badges.map(badge => badge.name);
      const newBadges = [];

      for (const achievement of achievements) {
        if (achievement.unlocked && !currentBadgeIds.includes(achievement.id)) {
          newBadges.push({
            name: achievement.id,
            earnedDate: new Date()
          });
        }
      }

      if (newBadges.length > 0) {
        user.badges.push(...newBadges);
        await user.save();
      }

      // Separate unlocked and locked achievements
      const unlockedAchievements = achievements.filter(a => a.unlocked);
      const lockedAchievements = achievements.filter(a => !a.unlocked);

      let response = `🏆 **LOGROS Y INSIGNIAS**\n\n`;
      response += `👤 **${user.username}**\n`;
      response += `🎖️ Logros desbloqueados: ${unlockedAchievements.length}/${achievements.length}\n`;
      response += `💰 Puntos totales: ${user.points}\n\n`;

      // Show unlocked achievements
      if (unlockedAchievements.length > 0) {
        response += `✅ **LOGROS DESBLOQUEADOS:**\n`;
        for (const achievement of unlockedAchievements) {
          const badge = user.badges.find(b => b.name === achievement.id);
          const earnedDate = badge ? badge.earnedDate.toLocaleDateString('es-ES') : 'Reciente';
          response += `${achievement.icon} **${achievement.name}**\n`;
          response += `   ${achievement.description}\n`;
          response += `   📅 Desbloqueado: ${earnedDate}\n\n`;
        }
      }

      // Show locked achievements with progress
      if (lockedAchievements.length > 0) {
        response += `🔒 **PRÓXIMOS LOGROS:**\n`;
        for (const achievement of lockedAchievements.slice(0, 5)) { // Show next 5
          const progressPercent = (achievement.progress / achievement.target * 100).toFixed(1);
          const progressBar = '█'.repeat(Math.floor(progressPercent / 10)) + '░'.repeat(10 - Math.floor(progressPercent / 10));
          
          response += `${achievement.icon} **${achievement.name}**\n`;
          response += `   ${achievement.description}\n`;
          response += `   📊 ${formatNumber(achievement.progress)}/${formatNumber(achievement.target)} (${progressPercent}%)\n`;
          response += `   ${progressBar}\n\n`;
        }
      }

      // Show new badges notification
      if (newBadges.length > 0) {
        response += `🎉 **¡NUEVOS LOGROS DESBLOQUEADOS!**\n`;
        for (const badge of newBadges) {
          const achievement = achievements.find(a => a.id === badge.name);
          if (achievement) {
            response += `${achievement.icon} ${achievement.name}\n`;
          }
        }
        response += `\n`;
      }

      response += `💡 *Sigue creando contenido para desbloquear más logros!*`;

      // Split message if too long
      if (response.length > 2000) {
        const parts = [];
        let currentPart = '';
        const lines = response.split('\n');
        
        for (const line of lines) {
          if ((currentPart + line + '\n').length > 2000) {
            parts.push(currentPart);
            currentPart = line + '\n';
          } else {
            currentPart += line + '\n';
          }
        }
        if (currentPart) parts.push(currentPart);
        
        await interaction.editReply({ content: parts[0] });
        for (let i = 1; i < parts.length; i++) {
          await interaction.followUp({ content: parts[i], ephemeral: true });
        }
      } else {
        await interaction.editReply({ content: response });
      }

    } catch (error) {
      console.error(error);
      await interaction.editReply({ 
        content: 'Hubo un error al obtener tus logros. Por favor intenta de nuevo.'
      });
    }
  },
};