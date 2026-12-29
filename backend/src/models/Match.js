import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: [true, 'Tournament is required'],
      index: true,
    },
    homeTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Home team is required'],
      index: true,
    },
    awayTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Away team is required'],
      index: true,
    },
    homeScore: {
      type: Number,
      min: [0, 'Score cannot be negative'],
      max: [99, 'Score seems invalid'],
      default: null,
    },
    awayScore: {
      type: Number,
      min: [0, 'Score cannot be negative'],
      max: [99, 'Score seems invalid'],
      default: null,
    },
    date: {
      type: Date,
      required: [true, 'Match date and time is required'],
      index: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      maxlength: [120, 'Venue cannot exceed 120 characters'],
    },
    round: {
      type: String,
      trim: true,
      default: 'Matchday 1',
      maxlength: [60, 'Round label cannot exceed 60 characters'],
    },
    bracketOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Postponed', 'Cancelled'],
      default: 'Scheduled',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

matchSchema.pre('validate', function validateMatch(next) {
  if (this.homeTeam && this.awayTeam && this.homeTeam.toString() === this.awayTeam.toString()) {
    this.invalidate('awayTeam', 'A team cannot play against itself');
  }
  if (this.status === 'Completed') {
    if (this.homeScore === null || this.homeScore === undefined) {
      this.invalidate('homeScore', 'Home score is required for a completed match');
    }
    if (this.awayScore === null || this.awayScore === undefined) {
      this.invalidate('awayScore', 'Away score is required for a completed match');
    }
  }
  next();
});

matchSchema.index({ tournament: 1, date: 1 });

export const Match = mongoose.model('Match', matchSchema);
