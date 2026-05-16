/**
 * Run: node --env-file=.env.local scripts/seed.js
 * Or: MONGODB_URI=... JWT_SECRET=... node scripts/seed.js
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Set MONGODB_URI in .env.local");
  process.exit(1);
}

const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  TOURNAMENT_ORGANIZER: "TOURNAMENT_ORGANIZER",
  LIVE_SCORER: "LIVE_SCORER",
  CLUB_CAPTAIN: "CLUB_CAPTAIN",
  GROUP_ADMIN: "GROUP_ADMIN",
  TURF_OWNER: "TURF_OWNER",
  USER: "USER",
};

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const collections = [
    "users",
    "playerprofiles",
    "clubs",
    "teams",
    "tournaments",
    "matches",
    "ballEventLogs",
    "leaderboards",
    "turfs",
    "bookings",
  ];

  for (const name of collections) {
    try {
      await mongoose.connection.collection(name).deleteMany({});
    } catch {
      /* collection may not exist */
    }
  }

  const passwordHash = await bcrypt.hash("password123", 12);

  const users = await mongoose.connection.collection("users").insertMany([
    {
      name: "Super Admin",
      email: "admin@cricketspire.com",
      password: passwordHash,
      role: ROLES.SUPER_ADMIN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: "Live Scorer",
      email: "scorer@cricketspire.com",
      password: passwordHash,
      role: ROLES.LIVE_SCORER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: "Tournament Organizer",
      email: "organizer@cricketspire.com",
      password: passwordHash,
      role: ROLES.TOURNAMENT_ORGANIZER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: "Club Captain",
      email: "captain@cricketspire.com",
      password: passwordHash,
      role: ROLES.CLUB_CAPTAIN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: "Rahul Sharma",
      email: "rahul@example.com",
      password: passwordHash,
      role: ROLES.USER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: "Turf Owner",
      email: "turf@cricketspire.com",
      password: passwordHash,
      role: ROLES.TURF_OWNER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: "Group Admin",
      email: "group@cricketspire.com",
      password: passwordHash,
      role: ROLES.GROUP_ADMIN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  const adminId = users.insertedIds["0"];
  const captainId = users.insertedIds["3"];

  const profiles = await mongoose.connection.collection("playerprofiles").insertMany([
    {
      user: captainId,
      displayName: "Club Captain",
      battingStyle: "RIGHT_HAND",
      bowlingStyle: "RIGHT_ARM_MEDIUM",
      playerRole: "ALL_ROUNDER",
      rating: 78,
      stats: { matches: 45, runs: 890, wickets: 32, strikeRate: 128.5 },
      globalRank: 12,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      user: users.insertedIds["4"],
      displayName: "Rahul Sharma",
      battingStyle: "RIGHT_HAND",
      bowlingStyle: "RIGHT_ARM_SPIN",
      playerRole: "BATSMAN",
      rating: 72,
      stats: { matches: 30, runs: 650, wickets: 5, strikeRate: 142.1 },
      globalRank: 28,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  const club = await mongoose.connection.collection("clubs").insertOne({
    name: "Gully Warriors CC",
    slug: "gully-warriors",
    description: "Local gully cricket club — weekend turf matches",
    city: "Mumbai",
    createdBy: captainId,
    members: [
      { user: captainId, role: "CAPTAIN", internalRating: 78 },
      { user: users.insertedIds["4"], role: "MEMBER", internalRating: 72 },
    ],
    captains: [captainId],
    settings: { autoShuffleEnabled: true, maxSquadSize: 15 },
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const teams = await mongoose.connection.collection("teams").insertMany([
    {
      name: "Gully Warriors XI",
      shortName: "GW",
      club: club.insertedId,
      captain: captainId,
      squad: [
        { player: profiles.insertedIds["0"], isCaptain: true },
        { player: profiles.insertedIds["1"], isBench: false },
      ],
      stats: { played: 0, won: 0, lost: 0 },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: "Turf Titans",
      shortName: "TT",
      club: club.insertedId,
      stats: { played: 0, won: 0, lost: 0 },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  const tournament = await mongoose.connection.collection("tournaments").insertOne({
    name: "Mumbai Gully Premier League 2026",
    slug: "mgpl-2026",
    format: "LEAGUE",
    stage: "GROUP",
    organizer: users.insertedIds["2"],
    teams: [teams.insertedIds["0"], teams.insertedIds["1"]],
    pointsTable: [
      {
        team: teams.insertedIds["0"],
        group: "A",
        played: 0,
        won: 0,
        lost: 0,
        points: 0,
        nrr: 0,
      },
      {
        team: teams.insertedIds["1"],
        group: "A",
        played: 0,
        won: 0,
        lost: 0,
        points: 0,
        nrr: 0,
      },
    ],
    settings: { oversPerInnings: 20, qualifyCount: 2 },
    status: "UPCOMING",
    startDate: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  await mongoose.connection.collection("matches").insertOne({
    title: "GW XI vs Turf Titans",
    tournament: tournament.insertedId,
    teamA: teams.insertedIds["0"],
    teamB: teams.insertedIds["1"],
    venue: "Andheri Turf Ground",
    oversLimit: 20,
    status: "SCHEDULED",
    scheduledAt: new Date(Date.now() + 86400000),
    ballEvents: [],
    innings: [],
    scorers: [users.insertedIds["1"]],
    socketRoomId: "match:demo",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  await mongoose.connection.collection("leaderboards").insertOne({
    type: "GLOBAL",
    season: "2026",
    entries: [
      {
        player: profiles.insertedIds["0"],
        rank: 1,
        points: 450,
        runs: 890,
        wickets: 32,
      },
    ],
    lastUpdatedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const turfOwnerId = users.insertedIds["5"];

  await mongoose.connection.collection("turfs").insertOne({
    name: "Andheri Sports Turf",
    slug: "andheri-sports-turf",
    owner: turfOwnerId,
    city: "Mumbai",
    pitchType: "TURF",
    pricePerHour: 2500,
    slots: [
      { dayOfWeek: 6, startTime: "06:00", endTime: "22:00", pricePerHour: 2500, isRecurring: true },
    ],
    amenities: ["Floodlights", "Parking", "Changing rooms"],
    rating: 4.5,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log("\nSeed complete! All passwords: password123");
  console.log("admin@cricketspire.com — SUPER_ADMIN");
  console.log("scorer@cricketspire.com — LIVE_SCORER");
  console.log("organizer@cricketspire.com — TOURNAMENT_ORGANIZER");
  console.log("captain@cricketspire.com — CLUB_CAPTAIN");
  console.log("turf@cricketspire.com — TURF_OWNER");
  console.log("group@cricketspire.com — GROUP_ADMIN");
  console.log("rahul@example.com — USER");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
