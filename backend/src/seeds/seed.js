import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Team } from '../models/Team.js';
import { Player } from '../models/Player.js';
import { Tournament } from '../models/Tournament.js';
import { Match } from '../models/Match.js';
import { SAMPLE_TEAMS, SAMPLE_PLAYERS_BY_TEAM } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export async function seedDatabase({ createAdminFromEnv = true, reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Match.deleteMany({}),
      Player.deleteMany({}),
      Tournament.deleteMany({}),
      Team.deleteMany({}),
    ]);
  }

  let adminUser = null;
  if (createAdminFromEnv) {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME?.trim() || 'FootballHub Admin';

    if (!adminEmail || !adminPassword) {
      throw new Error(
        'ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env before seeding an admin account. ' +
        'No admin password is hardcoded in source code.'
      );
    }

    adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      const passwordHash = await User.hashPassword(adminPassword);
      adminUser = await User.create({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'ADMIN',
      });
      console.log(`Created admin user: ${adminEmail}`);
    } else {
      console.log(`Admin user already exists: ${adminEmail}`);
    }
  }

  // Upsert Teams
  const teamMap = new Map();
  for (const t of SAMPLE_TEAMS) {
    const doc = await Team.findOneAndUpdate(
      { name: t.name },
      { $setOnInsert: t },
      { upsert: true, new: true }
    );
    teamMap.set(t.name, doc);
  }
  console.log(`Seeded ${teamMap.size} teams`);

  // Upsert Players
  let playerCount = 0;
  for (const [teamName, players] of Object.entries(SAMPLE_PLAYERS_BY_TEAM)) {
    const team = teamMap.get(teamName);
    if (!team) continue;
    for (const p of players) {
      const doc = await Player.findOneAndUpdate(
        { team: team._id, jerseyNumber: p.jerseyNumber },
        { $setOnInsert: { ...p, team: team._id } },
        { upsert: true, new: true }
      );
      await Team.findByIdAndUpdate(team._id, { $addToSet: { players: doc._id } });
      playerCount += 1;
    }
  }
  console.log(`Seeded ${playerCount} players`);

  const allTeamIds = SAMPLE_TEAMS.map((t) => teamMap.get(t.name)._id);
  const tByName = (name) => teamMap.get(name)._id;
  const venueByName = (name) => teamMap.get(name).stadium;

  // Tournament 1: League Format (Ongoing)
  const league = await Tournament.findOneAndUpdate(
    { name: 'FootballHub Premier League' },
    {
      $setOnInsert: {
        name: 'FootballHub Premier League',
        description:
          'Flagship 8-club round-robin league championship featuring automatic standings, full fixture scheduling, and season-long player leaderboards.',
        startDate: new Date('2026-11-15T00:00:00Z'),
        endDate: new Date('2027-03-30T23:59:59Z'),
        location: 'Multi-Venue International',
        season: '2026/27',
        format: 'League',
        status: 'Ongoing',
        participatingTeams: allTeamIds,
        createdBy: adminUser?._id || null,
      },
    },
    { upsert: true, new: true }
  );

  // Tournament 2: Knockout Format (Ongoing)
  const cupTeams = [
    tByName('Northbridge Athletic'),
    tByName('Verdera FC'),
    tByName('Aurora Milan'),
    tByName('Ironworks United'),
    tByName('Kestrel Rovers'),
    tByName('Solstice Sporting'),
    tByName('Rheinland City'),
    tByName('Harborview FC'),
  ];

  const knockout = await Tournament.findOneAndUpdate(
    { name: 'Champions Challenge Cup' },
    {
      $setOnInsert: {
        name: 'Champions Challenge Cup',
        description:
          'High-stakes single-elimination knockout tournament culminating in the grand final under the floodlights.',
        startDate: new Date('2026-12-01T00:00:00Z'),
        endDate: new Date('2027-02-20T23:59:59Z'),
        location: 'European & Global Venues',
        season: '2026/27',
        format: 'Knockout',
        status: 'Ongoing',
        participatingTeams: cupTeams,
        createdBy: adminUser?._id || null,
      },
    },
    { upsert: true, new: true }
  );

  // Seed League Matches if none exist yet for this tournament
  const existingLeagueMatches = await Match.countDocuments({ tournament: league._id });
  if (existingLeagueMatches === 0) {
    const leagueFixtures = [
      // Matchday 1 (Completed)
      { home: 'Northbridge Athletic', away: 'Ironworks United', hs: 3, as: 1, date: '2026-11-20T18:00:00Z', round: 'Matchday 1', status: 'Completed' },
      { home: 'Verdera FC', away: 'Aurora Milan', hs: 2, as: 2, date: '2026-11-21T16:30:00Z', round: 'Matchday 1', status: 'Completed' },
      { home: 'Kestrel Rovers', away: 'Solstice Sporting', hs: 1, as: 2, date: '2026-11-21T19:30:00Z', round: 'Matchday 1', status: 'Completed' },
      { home: 'Rheinland City', away: 'Harborview FC', hs: 2, as: 0, date: '2026-11-22T15:00:00Z', round: 'Matchday 1', status: 'Completed' },
      // Matchday 2 (Completed)
      { home: 'Aurora Milan', away: 'Northbridge Athletic', hs: 1, as: 2, date: '2026-11-29T18:00:00Z', round: 'Matchday 2', status: 'Completed' },
      { home: 'Ironworks United', away: 'Verdera FC', hs: 0, as: 3, date: '2026-11-30T17:00:00Z', round: 'Matchday 2', status: 'Completed' },
      { home: 'Solstice Sporting', away: 'Rheinland City', hs: 1, as: 1, date: '2026-12-01T19:00:00Z', round: 'Matchday 2', status: 'Completed' },
      { home: 'Harborview FC', away: 'Kestrel Rovers', hs: 2, as: 1, date: '2026-12-02T14:30:00Z', round: 'Matchday 2', status: 'Completed' },
      // Matchday 3 (Completed)
      { home: 'Northbridge Athletic', away: 'Verdera FC', hs: 2, as: 1, date: '2026-12-12T18:00:00Z', round: 'Matchday 3', status: 'Completed' },
      { home: 'Aurora Milan', away: 'Ironworks United', hs: 3, as: 0, date: '2026-12-13T16:00:00Z', round: 'Matchday 3', status: 'Completed' },
      { home: 'Rheinland City', away: 'Kestrel Rovers', hs: 3, as: 2, date: '2026-12-14T19:00:00Z', round: 'Matchday 3', status: 'Completed' },
      { home: 'Solstice Sporting', away: 'Harborview FC', hs: 2, as: 2, date: '2026-12-15T17:30:00Z', round: 'Matchday 3', status: 'Completed' },
      // Matchday 4 (Upcoming Scheduled)
      { home: 'Verdera FC', away: 'Solstice Sporting', hs: null, as: null, date: '2027-01-05T19:00:00Z', round: 'Matchday 4', status: 'Scheduled' },
      { home: 'Northbridge Athletic', away: 'Rheinland City', hs: null, as: null, date: '2027-01-06T18:30:00Z', round: 'Matchday 4', status: 'Scheduled' },
      { home: 'Harborview FC', away: 'Aurora Milan', hs: null, as: null, date: '2027-01-08T15:00:00Z', round: 'Matchday 4', status: 'Scheduled' },
      { home: 'Kestrel Rovers', away: 'Ironworks United', hs: null, as: null, date: '2027-01-09T17:00:00Z', round: 'Matchday 4', status: 'Scheduled' },
      // Matchday 5 (Upcoming Scheduled)
      { home: 'Solstice Sporting', away: 'Northbridge Athletic', hs: null, as: null, date: '2027-01-16T19:30:00Z', round: 'Matchday 5', status: 'Scheduled' },
      { home: 'Ironworks United', away: 'Harborview FC', hs: null, as: null, date: '2027-01-17T16:00:00Z', round: 'Matchday 5', status: 'Scheduled' },
    ];

    await Match.insertMany(
      leagueFixtures.map((f, idx) => ({
        tournament: league._id,
        homeTeam: tByName(f.home),
        awayTeam: tByName(f.away),
        homeScore: f.hs,
        awayScore: f.as,
        date: new Date(f.date),
        venue: venueByName(f.home),
        round: f.round,
        bracketOrder: idx,
        status: f.status,
      }))
    );
    console.log(`Seeded ${leagueFixtures.length} league matches`);
  }

  // Seed Knockout Matches if none exist yet
  const existingKnockoutMatches = await Match.countDocuments({ tournament: knockout._id });
  if (existingKnockoutMatches === 0) {
    const knockoutFixtures = [
      // Quarter-Finals (Completed)
      { home: 'Northbridge Athletic', away: 'Kestrel Rovers', hs: 3, as: 0, date: '2026-12-05T19:00:00Z', round: 'Quarter-Final', order: 1, status: 'Completed' },
      { home: 'Verdera FC', away: 'Harborview FC', hs: 2, as: 1, date: '2026-12-06T19:00:00Z', round: 'Quarter-Final', order: 2, status: 'Completed' },
      { home: 'Aurora Milan', away: 'Solstice Sporting', hs: 1, as: 0, date: '2026-12-07T19:00:00Z', round: 'Quarter-Final', order: 3, status: 'Completed' },
      { home: 'Rheinland City', away: 'Ironworks United', hs: 2, as: 1, date: '2026-12-08T19:00:00Z', round: 'Quarter-Final', order: 4, status: 'Completed' },
      // Semi-Finals (Scheduled)
      { home: 'Northbridge Athletic', away: 'Verdera FC', hs: null, as: null, date: '2027-01-22T19:45:00Z', round: 'Semi-Final', order: 1, status: 'Scheduled' },
      { home: 'Aurora Milan', away: 'Rheinland City', hs: null, as: null, date: '2027-01-23T19:45:00Z', round: 'Semi-Final', order: 2, status: 'Scheduled' },
    ];

    await Match.insertMany(
      knockoutFixtures.map((f) => ({
        tournament: knockout._id,
        homeTeam: tByName(f.home),
        awayTeam: tByName(f.away),
        homeScore: f.hs,
        awayScore: f.as,
        date: new Date(f.date),
        venue: venueByName(f.home),
        round: f.round,
        bracketOrder: f.order,
        status: f.status,
      }))
    );
    console.log(`Seeded ${knockoutFixtures.length} knockout matches`);
  }

  return { adminUser, league, knockout, teamMap };
}

// Execute when run directly from CLI
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) {
  const uri = process.env.MONGODB_URI;
  const shouldReset = process.argv.includes('--reset');

  if (!uri) {
    console.error('Error: MONGODB_URI is missing in backend/.env');
    process.exit(1);
  }

  connectDB(uri)
    .then(() => seedDatabase({ createAdminFromEnv: true, reset: shouldReset }))
    .then(() => {
      console.log('Database seed complete.');
      return disconnectDB();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err.message);
      disconnectDB().finally(() => process.exit(1));
    });
}
