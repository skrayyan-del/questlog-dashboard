const mongoose = require('mongoose');

// This is the blueprint for a single game log
const logSchema = new mongoose.Schema({
  gameTitle: { 
    type: String, 
    required: true // They MUST enter a title
  },
  rating: { 
    type: Number, 
    required: true // They MUST give it a score (e.g., 1 to 10)
  },
  reviewText: { 
    type: String 
    // Not required, because maybe they just want to rate it without writing a whole essay
  },
  status: { 
    type: String, 
    required: true
  },
}, { 
  timestamps: true // This automatically records the exact date and time they logged the game
});

// This packages the blueprint up so the rest of your server can use it
module.exports = mongoose.model('Log', logSchema);