const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Profile = require('../models/Profile');

// In-memory store fallback when MongoDB is not configured or offline
const inMemoryProfiles = [];

/**
 * Helper: Title-case and trim name
 * e.g., "  aditya c s  " -> "Aditya C S"
 * e.g., "john doe" -> "John Doe"
 */
function normalizeName(input) {
  if (!input) return '';
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Helper: Generate avatar initials from name
 * e.g., "Aditya C S" -> "ACS"
 * e.g., "John Doe" -> "JD"
 * e.g., "Aditya" -> "A"
 */
function generateInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  
  // Extract first letter of each part, up to 4 characters
  return parts
    .map(part => part.charAt(0).toUpperCase())
    .slice(0, 4)
    .join('');
}

/**
 * Helper: Parse, trim, filter non-empty, and deduplicate skills
 * e.g., "JavaScript, Node.js, MongoDB, JavaScript, HTML,  CSS" -> ["JavaScript", "Node.js", "MongoDB", "HTML", "CSS"]
 */
function processSkills(skillsInput) {
  if (!skillsInput) return [];
  
  let rawSkills = [];
  if (Array.isArray(skillsInput)) {
    rawSkills = skillsInput;
  } else if (typeof skillsInput === 'string') {
    rawSkills = skillsInput.split(',');
  }

  const cleanedSkills = [];
  const seenMap = new Set();

  for (let s of rawSkills) {
    const trimmed = s.trim();
    if (trimmed.length > 0) {
      const lower = trimmed.toLowerCase();
      if (!seenMap.has(lower)) {
        seenMap.add(lower);
        cleanedSkills.push(trimmed);
      }
    }
  }

  return cleanedSkills;
}

/**
 * Helper: Generate deterministic CSS background gradient based on name hash
 */
function generateAvatarBg(name) {
  const gradients = [
    'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', // Indigo to Purple
    'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)', // Blue to Cyan
    'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)', // Pink to Violet
    'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)', // Emerald to Blue
    'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)', // Amber to Red
    'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)'  // Purple to Fuchsia
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
}

/**
 * Helper: Clean and format URLs
 */
function sanitizeUrl(url) {
  if (!url) return '';
  let trimmed = url.trim();
  if (trimmed && !/^https?:\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }
  return trimmed;
}

/**
 * Helper: Validate HTTP/HTTPS URL
 */
function isValidHttpUrl(string) {
  if (!string) return true; // Optional social links allowed empty
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

// Check database connection state
function isDbConnected() {
  return mongoose.connection.readyState === 1 || (Boolean(process.env.MONGODB_URI) && mongoose.connection.readyState !== 0);
}


// Export helper functions for testing
router.helpers = {
  normalizeName,
  generateInitials,
  processSkills,
  generateAvatarBg,
  sanitizeUrl,
  isValidHttpUrl
};

// -------------------------------------------------------------
// ROUTES
// -------------------------------------------------------------

// GET / -> Render Profile Creation Form
router.get('/', (req, res) => {
  res.render('index', {
    errors: [],
    formData: {
      name: '',
      bio: '',
      skills: '',
      github: '',
      linkedin: '',
      portfolio: ''
    },
    dbStatus: isDbConnected() ? 'connected' : 'unconfigured'
  });
});

// GET /health -> Return Health Response JSON
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'User Profile Card Generator is running',
    database: isDbConnected() ? 'connected' : 'disconnected/unconfigured',
    timestamp: new Date().toISOString()
  });
});

// POST /profiles -> Validate, Process Strings, Save, Render Profile Card
router.post('/profiles', async (req, res, next) => {
  try {
    const { name, bio, skills, github, linkedin, portfolio } = req.body;
    const errors = [];

    // 1. Server-side validation
    const trimmedName = (name || '').trim();
    if (!trimmedName) {
      errors.push('Name is required.');
    } else if (trimmedName.length < 2) {
      errors.push('Name must be at least 2 characters long.');
    }

    const trimmedBio = (bio || '').trim();
    if (!trimmedBio) {
      errors.push('Bio is required.');
    } else if (trimmedBio.length < 10) {
      errors.push('Bio must be at least 10 characters long.');
    }

    // Process skills array
    const processedSkillsArray = processSkills(skills);
    if (processedSkillsArray.length === 0) {
      errors.push('At least one valid skill is required.');
    }

    // Validate URLs
    const sanitizedGithub = sanitizeUrl(github);
    const sanitizedLinkedin = sanitizeUrl(linkedin);
    const sanitizedPortfolio = sanitizeUrl(portfolio);

    if (sanitizedGithub && !isValidHttpUrl(sanitizedGithub)) {
      errors.push('GitHub link must be a valid HTTP or HTTPS URL.');
    }
    if (sanitizedLinkedin && !isValidHttpUrl(sanitizedLinkedin)) {
      errors.push('LinkedIn link must be a valid HTTP or HTTPS URL.');
    }
    if (sanitizedPortfolio && !isValidHttpUrl(sanitizedPortfolio)) {
      errors.push('Portfolio link must be a valid HTTP or HTTPS URL.');
    }

    // If validation fails, re-render form with pre-filled inputs and error notices
    if (errors.length > 0) {
      return res.status(422).render('index', {
        errors,
        formData: {
          name: name || '',
          bio: bio || '',
          skills: skills || '',
          github: github || '',
          linkedin: linkedin || '',
          portfolio: portfolio || ''
        },
        dbStatus: isDbConnected() ? 'connected' : 'unconfigured'
      });
    }

    // 2. Server-side string manipulation & avatar generation
    const normalizedNameVal = normalizeName(trimmedName);
    const initialsAvatar = generateInitials(normalizedNameVal);
    const avatarBgColor = generateAvatarBg(normalizedNameVal);

    const profileData = {
      name: normalizedNameVal,
      bio: trimmedBio,
      skills: processedSkillsArray,
      socialLinks: {
        github: sanitizedGithub,
        linkedin: sanitizedLinkedin,
        portfolio: sanitizedPortfolio
      },
      avatar: initialsAvatar,
      avatarBg: avatarBgColor
    };

    let savedProfile;
    let dbWarning = null;

    if (process.env.MONGODB_URI) {
      // Save to MongoDB Atlas
      const newProfile = new Profile(profileData);
      savedProfile = await newProfile.save();
    } else {
      // MongoDB is not configured - fallback to temporary session memory
      dbWarning = 'MONGODB_URI environment variable is not set on the server. Configure MONGODB_URI in Render Environment settings to enable permanent database storage.';
      savedProfile = {
        _id: 'temp-' + Date.now(),
        ...profileData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryProfiles.unshift(savedProfile);
    }

    // 3. Dynamic HTML profile card rendering with EJS
    return res.render('profile', {
      profile: savedProfile,
      dbWarning,
      isNew: true,
      title: `${savedProfile.name}'s Profile Card`
    });

  } catch (error) {
    console.error('Error creating profile:', error);
    next(error);
  }
});

// GET /profiles -> Display all stored profiles
router.get('/profiles', async (req, res, next) => {
  try {
    let profilesList = [];
    let dbWarning = null;

    if (process.env.MONGODB_URI) {
      profilesList = await Profile.find().sort({ createdAt: -1 }).exec();
    } else {
      dbWarning = 'MONGODB_URI environment variable is not set on the server. Configure MONGODB_URI in Render Environment settings to enable permanent database storage.';
      profilesList = inMemoryProfiles;
    }

    const successMessage = req.query.deleted === 'true' ? 'Profile card deleted successfully.' : null;

    res.render('profiles', {
      profiles: profilesList,
      dbWarning,
      successMessage,
      title: 'All User Profiles'
    });
  } catch (error) {
    console.error('Error fetching profiles:', error);
    next(error);
  }
});

// GET /profiles/:id -> Display single profile card
router.get('/profiles/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    let profile = null;
    let dbWarning = null;

    if (process.env.MONGODB_URI) {
      if (mongoose.Types.ObjectId.isValid(id)) {
        profile = await Profile.findById(id).exec();
      }
    } else {
      dbWarning = 'MONGODB_URI environment variable is not set on the server. Searching session storage.';
      profile = inMemoryProfiles.find(p => p._id.toString() === id);
    }


    if (!profile) {
      return res.status(404).render('profile', {
        profile: null,
        error: 'Profile not found. The profile may have been deleted or the ID is invalid.',
        dbWarning,
        title: 'Profile Not Found'
      });
    }

    res.render('profile', {
      profile,
      dbWarning,
      isNew: false,
      title: `${profile.name}'s Profile Card`
    });
  } catch (error) {
    console.error('Error fetching profile detail:', error);
    next(error);
  }
});

// POST /profiles/:id/delete -> Delete profile card from MongoDB or memory
router.post('/profiles/:id/delete', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      if (mongoose.Types.ObjectId.isValid(id)) {
        await Profile.findByIdAndDelete(id).exec();
      }
    } else {
      const idx = inMemoryProfiles.findIndex(p => p._id.toString() === id);
      if (idx !== -1) {
        inMemoryProfiles.splice(idx, 1);
      }
    }

    res.redirect('/profiles?deleted=true');
  } catch (error) {
    console.error('Error deleting profile:', error);
    next(error);
  }
});

module.exports = router;

