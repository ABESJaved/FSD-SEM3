import mongoose from 'mongoose';

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tournament name is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Tournament name must be at least 3 characters'],
      maxlength: [120, 'Tournament name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
      default: '',
    },
    logo: {
      type: String,
      trim: true,
      default: '',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    season: {
      type: String,
      trim: true,
      default: '2026/27',
    },
    format: {
      type: String,
      enum: ['League', 'Knockout'],
      default: 'League',
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Completed'],
      default: 'Upcoming',
    },
    participatingTeams: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

tournamentSchema.pre('validate', function validateDates(next) {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date must be on or after the start date');
  }
  if (Array.isArray(this.participatingTeams)) {
    const unique = [...new Set(this.participatingTeams.map((id) => id.toString()))];
    if (unique.length !== this.participatingTeams.length) {
      this.invalidate('participatingTeams', 'Duplicate team registrations are not allowed');
    }
  }
  next();
});

tournamentSchema.index({ name: 'text', location: 'text' });

export const Tournament = mongoose.model('Tournament', tournamentSchema);
