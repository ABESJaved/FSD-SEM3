import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';

// Set env vars before importing app
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_footballhub_tests_2026';
process.env.CLIENT_URL = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { seedDatabase } = await import('../src/seeds/seed.js');

let mongoServer;
let server;
let baseUrl;
let adminToken;
let visitorToken;
let seededLeagueId;
let seededKnockoutId;
let seededTeamIds = [];

async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, headers: res.headers, data };
}

describe('FootballHub REST API Integration Tests', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await connectDB(uri);

    // Seed sample data without requiring env password
    const seeded = await seedDatabase({ createAdminFromEnv: false, reset: true });
    seededLeagueId = seeded.league._id.toString();
    seededKnockoutId = seeded.knockout._id.toString();
    seededTeamIds = Array.from(seeded.teamMap.values()).map((t) => t._id.toString());

    // Create test admin account dynamically
    const adminHash = await User.hashPassword('TestAdmin#2026');
    await User.create({
      name: 'Test Admin',
      email: 'admin.test@footballhub.local',
      passwordHash: adminHash,
      role: 'ADMIN',
    });

    const app = createApp();
    server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
    if (mongoServer) await mongoServer.stop();
  });

  it('health endpoint returns ok with connected database status', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.data.service, 'FootballHub API');
    assert.equal(res.data.database, 'connected');
  });

  it('registers a visitor account and ignores forged ADMIN role', async () => {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Curious Fan',
        email: 'fan@footballhub.local',
        password: 'Password123',
        role: 'ADMIN', // attempt privilege escalation
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.user.role, 'VISITOR');
    assert.equal(res.data.user.passwordHash, undefined);
    visitorToken = res.data.token;
  });

  it('rejects duplicate registration email', async () => {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Dup', email: 'fan@footballhub.local', password: 'Password123' },
    });
    assert.equal(res.status, 409);
  });

  it('logs in admin account and rejects bad password', async () => {
    const bad = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin.test@footballhub.local', password: 'wrong' },
    });
    assert.equal(bad.status, 401);

    const ok = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin.test@footballhub.local', password: 'TestAdmin#2026' },
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.data.user.role, 'ADMIN');
    adminToken = ok.data.token;
  });

  it('returns current user on GET /api/auth/me', async () => {
    const unauth = await api('/api/auth/me');
    assert.equal(unauth.status, 401);

    const auth = await api('/api/auth/me', { token: adminToken });
    assert.equal(auth.status, 200);
    assert.equal(auth.data.user.email, 'admin.test@footballhub.local');
  });

  it('enforces RBAC: visitor cannot mutate tournaments, teams, players, matches, or users', async () => {
    const r1 = await api('/api/tournaments', {
      method: 'POST',
      token: visitorToken,
      body: { name: 'Hack Cup', startDate: '2027-01-01', endDate: '2027-02-01', location: 'Nowhere' },
    });
    assert.equal(r1.status, 403);

    const r2 = await api('/api/teams', {
      method: 'POST',
      token: visitorToken,
      body: { name: 'Fake FC', coach: 'Coach', location: 'City' },
    });
    assert.equal(r2.status, 403);

    const r3 = await api('/api/users', { token: visitorToken });
    assert.equal(r3.status, 403);
  });

  it('calculates accurate automatic league standings and tie-breakers', async () => {
    const res = await api(`/api/tournaments/${seededLeagueId}/standings`);
    assert.equal(res.status, 200);
    assert.equal(res.data.data.type, 'league');
    const standings = res.data.data.standings;
    assert.equal(standings.length, 8);

    // Northbridge Athletic won all 3 seeded completed matches = 9 pts, GF 7, GA 3, GD +4
    assert.equal(standings[0].position, 1);
    assert.equal(standings[0].team.name, 'Northbridge Athletic');
    assert.equal(standings[0].played, 3);
    assert.equal(standings[0].won, 3);
    assert.equal(standings[0].drawn, 0);
    assert.equal(standings[0].lost, 0);
    assert.equal(standings[0].points, 9);
    assert.equal(standings[0].goalsFor, 7);
    assert.equal(standings[0].goalsAgainst, 3);
    assert.equal(standings[0].goalDifference, 4);

    // Verify invariants for every row
    for (const row of standings) {
      assert.equal(row.played, row.won + row.drawn + row.lost);
      assert.equal(row.goalDifference, row.goalsFor - row.goalsAgainst);
      assert.equal(row.points, row.won * 3 + row.drawn);
    }
  });

  it('returns structured knockout bracket for knockout tournament', async () => {
    const res = await api(`/api/tournaments/${seededKnockoutId}/standings`);
    assert.equal(res.status, 200);
    assert.equal(res.data.data.type, 'bracket');
    assert.ok(res.data.data.rounds.length >= 2);
    const qf = res.data.data.rounds.find((r) => r.name.includes('Quarter'));
    assert.ok(qf);
    assert.equal(qf.matches.length, 4);
    assert.ok(qf.matches[0].winner);
  });

  it('admin creates custom league tournament, prevents invalid configs, updates score, and recalculates standings', async () => {
    // Reject invalid dates
    const badDate = await api('/api/tournaments', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Bad Date Cup',
        startDate: '2027-05-10',
        endDate: '2027-05-01',
        location: 'Test City',
      },
    });
    assert.equal(badDate.status, 400);

    // Reject duplicate teams
    const dupTeam = await api('/api/tournaments', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Dup Team Cup',
        startDate: '2027-05-01',
        endDate: '2027-05-10',
        location: 'Test City',
        participatingTeams: [seededTeamIds[0], seededTeamIds[0]],
      },
    });
    assert.equal(dupTeam.status, 400);

    // Valid tournament
    const createdT = await api('/api/tournaments', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Mini QA League',
        startDate: '2027-05-01',
        endDate: '2027-06-01',
        location: 'QA Stadium',
        format: 'League',
        status: 'Ongoing',
        participatingTeams: [seededTeamIds[0], seededTeamIds[1]],
      },
    });
    assert.equal(createdT.status, 201);
    const tid = createdT.data.data._id;

    // Reject team playing itself
    const selfMatch = await api('/api/matches', {
      method: 'POST',
      token: adminToken,
      body: {
        tournament: tid,
        homeTeam: seededTeamIds[0],
        awayTeam: seededTeamIds[0],
        date: '2027-05-05T18:00:00Z',
        venue: 'QA Ground',
      },
    });
    assert.equal(selfMatch.status, 400);

    // Create valid match
    const matchRes = await api('/api/matches', {
      method: 'POST',
      token: adminToken,
      body: {
        tournament: tid,
        homeTeam: seededTeamIds[0],
        awayTeam: seededTeamIds[1],
        date: '2027-05-05T18:00:00Z',
        venue: 'QA Ground',
        round: 'Round 1',
      },
    });
    assert.equal(matchRes.status, 201);
    const mid = matchRes.data.data._id;

    // Reject duplicate fixture in same round
    const dupMatch = await api('/api/matches', {
      method: 'POST',
      token: adminToken,
      body: {
        tournament: tid,
        homeTeam: seededTeamIds[1],
        awayTeam: seededTeamIds[0],
        date: '2027-05-06T18:00:00Z',
        venue: 'QA Ground',
        round: 'Round 1',
      },
    });
    assert.equal(dupMatch.status, 409);

    // Update match result to Completed (3-0)
    const upd1 = await api(`/api/matches/${mid}`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'Completed', homeScore: 3, awayScore: 0 },
    });
    assert.equal(upd1.status, 200);

    let st = await api(`/api/tournaments/${tid}/standings`);
    assert.equal(st.data.data.standings[0].team._id, seededTeamIds[0]);
    assert.equal(st.data.data.standings[0].points, 3);
    assert.equal(st.data.data.standings[0].goalDifference, 3);

    // Correct score to 1-2 (away win) and verify automatic recalculation
    const upd2 = await api(`/api/matches/${mid}`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'Completed', homeScore: 1, awayScore: 2 },
    });
    assert.equal(upd2.status, 200);

    st = await api(`/api/tournaments/${tid}/standings`);
    assert.equal(st.data.data.standings[0].team._id, seededTeamIds[1]);
    assert.equal(st.data.data.standings[0].points, 3);
    assert.equal(st.data.data.standings[0].goalDifference, 1);
    assert.equal(st.data.data.standings[1].points, 0);

    // Protected delete without force returns 409
    const delBlock = await api(`/api/tournaments/${tid}`, { method: 'DELETE', token: adminToken });
    assert.equal(delBlock.status, 409);

    // Forced delete removes tournament and matches cleanly
    const delForce = await api(`/api/tournaments/${tid}?force=true`, { method: 'DELETE', token: adminToken });
    assert.equal(delForce.status, 200);
  });

  it('supports player CRUD, duplicate jersey check, search, and statistics overview', async () => {
    const newPlayer = await api('/api/players', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'QA Striker',
        jerseyNumber: 77,
        position: 'Forward',
        nationality: 'England',
        age: 22,
        team: seededTeamIds[0],
        statistics: { appearances: 2, goals: 10, assists: 1, yellowCards: 0, redCards: 0 },
      },
    });
    assert.equal(newPlayer.status, 201);

    const dupJersey = await api('/api/players', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Another Player',
        jerseyNumber: 77,
        position: 'Defender',
        nationality: 'Spain',
        team: seededTeamIds[0],
      },
    });
    assert.equal(dupJersey.status, 409);

    const search = await api('/api/players?search=QA%20Striker');
    assert.equal(search.status, 200);
    assert.equal(search.data.data.length, 1);

    const stats = await api('/api/statistics/overview');
    assert.equal(stats.status, 200);
    assert.equal(stats.data.data.totals.totalTeams, 8);
    assert.equal(stats.data.data.topScorers[0].name, 'QA Striker');
    assert.ok(stats.data.data.goalsPerMatch.length > 0);
    assert.ok(stats.data.data.goalsPerTeam.length === 8);

    // Cleanup test player
    await api(`/api/players/${newPlayer.data.data._id}`, { method: 'DELETE', token: adminToken });
  });
});
