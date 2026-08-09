const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    bio: {
      type: String,
      required: [true, 'Bio is required'],
      trim: true
    },
    skills: {
      type: [String],
      required: [true, 'At least one skill is required'],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'At least one valid skill is required'
      }
    },
    socialLinks: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      portfolio: { type: String, trim: true, default: '' }
    },
    avatar: {
      type: String,
      required: true,
      trim: true
    },
    avatarBg: {
      type: String,
      default: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Profile', ProfileSchema);
