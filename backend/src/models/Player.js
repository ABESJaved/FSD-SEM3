import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Player full name is required'],
      trim: true,
      minlength: [2, 'Player name must be at least 2 characters'],
      maxlength: [80, 'Player name cannot exceed 80 characters'],
    },
    photo: {
      type: String,
      trim: true,
      default: '',
    },
    jerseyNumber: {
      type: Number,
      required: [true, 'Jersey number is required'],
      min: [1, 'Jersey number must be between 1 and 99'],
      max: [99, 'Jersey number must be between 1 and 99'],
    },
    position: {
      type: String,
      required: [true, 'Position is required'],
      enum: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'],
    },
    nationality: {
      type: String,
      required: [true, 'Nationality is required'],
      trim: true,
      maxlength: [60, 'Nationality cannot exceed 60 characters'],
    },
    age: {
      type: Number,
      min: [14, 'Age must be at least 14'],
      max: [55, 'Age cannot exceed 55'],
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Associated team is required'],
      index: true,
    },
    statistics: {
      appearances: { type: Number, default: 0, min: 0 },
      goals: { type: Number, default: 0, min: 0 },
      assists: { type: Number, default: 0, min: 0 },
      yellowCards: { type: Number, default: 0, min: 0 },
      redCards: { type: Number, default: 0, min: 0 },
    },
  },
  {
    timestamps: true,
  }
);

playerSchema.index({ team: 1, jerseyNumber: 1 }, { unique: true });
playerSchema.index({ name: 'text', nationality: 'text' });

export const Player = mongoose.model('Player', playerSchema);
