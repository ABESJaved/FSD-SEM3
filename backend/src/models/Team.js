import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Team name must be at least 2 characters'],
      maxlength: [80, 'Team name cannot exceed 80 characters'],
    },
    shortName: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [5, 'Short name cannot exceed 5 characters'],
      default: '',
    },
    logo: {
      type: String,
      trim: true,
      default: '',
    },
    primaryColor: {
      type: String,
      trim: true,
      default: '#16A34A',
    },
    coach: {
      type: String,
      required: [true, 'Coach name is required'],
      trim: true,
      maxlength: [80, 'Coach name cannot exceed 80 characters'],
    },
    location: {
      type: String,
      required: [true, 'Country or location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    stadium: {
      type: String,
      trim: true,
      maxlength: [100, 'Stadium name cannot exceed 100 characters'],
      default: '',
    },
    foundedYear: {
      type: Number,
      min: [1850, 'Founded year seems invalid'],
      max: [2100, 'Founded year seems invalid'],
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    players: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player',
      },
    ],
  },
  {
    timestamps: true,
  }
);

teamSchema.index({ name: 'text', location: 'text', coach: 'text' });

export const Team = mongoose.model('Team', teamSchema);
