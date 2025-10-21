const crypto = require('crypto');

// Generate a random verification code
const generateVerificationCode = () => {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
};

// Format large numbers (views, followers, etc.)
const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Calculate engagement rate
const calculateEngagementRate = (likes, comments, followers) => {
  if (followers === 0) return 0;
  return ((likes + comments) / followers * 100).toFixed(2);
};

module.exports = {
  generateVerificationCode,
  formatNumber,
  calculateEngagementRate
};