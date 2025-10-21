const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  discordId: {
    type: String,
    required: true,
    unique: true
  },
  username: {
    type: String,
    required: true
  },
  instagram: {
    username: { type: String },
    verified: { type: Boolean, default: false },
    verificationCode: { type: String },
    followers: { type: Number, default: 0 }
  },
  tiktok: {
    username: { type: String },
    verified: { type: Boolean, default: false },
    verificationCode: { type: String },
    followers: { type: Number, default: 0 }
  },
  youtube: {
    channelId: { type: String },
    channelName: { type: String },
    verified: { type: Boolean, default: false },
    verificationCode: { type: String },
    subscribers: { type: Number, default: 0 }
  },
  posts: [{
    platform: { type: String },
    url: { type: String },
    uploadDate: { type: Date, default: Date.now },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 }
  }],
  paymentMethods: {
    paypal: { type: String },
    bankTransfer: { type: String },
    bitcoin: { type: String }
  },
  points: {
    type: Number,
    default: 0
  },
  badges: [{
    name: { type: String },
    earnedDate: { type: Date, default: Date.now }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);