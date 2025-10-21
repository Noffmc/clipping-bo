// Railway startup script
const { spawn } = require('child_process');

console.log('🚀 Starting Clipping Bot on Railway...');

// Deploy commands first, then start bot
const deployCommands = spawn('node', ['deploy-commands.js'], {
  stdio: 'inherit'
});

deployCommands.on('close', (code) => {
  if (code === 0) {
    console.log('✅ Commands deployed successfully');
    console.log('🤖 Starting bot...');
    
    // Start the main bot
    const bot = spawn('node', ['index.js'], {
      stdio: 'inherit'
    });
    
    bot.on('error', (error) => {
      console.error('❌ Bot error:', error);
      process.exit(1);
    });
    
  } else {
    console.error('❌ Failed to deploy commands');
    process.exit(1);
  }
});

deployCommands.on('error', (error) => {
  console.error('❌ Deploy error:', error);
  process.exit(1);
});