import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { Activity, Team, User, Workout } from '../src/models/index.js';

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 60_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([Activity.deleteMany({}), Team.deleteMany({}), User.deleteMany({}), Workout.deleteMany({})]);
});

describe('workout suggestions for users without a goal', () => {
  it('returns no suggestions when there is no recent activity', async () => {
    const user = await User.create({ name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' });
    await User.collection.updateOne({ _id: user._id }, { $unset: { fitnessGoal: '' } });
    await Workout.create({ title: 'Intervals', focus: 'endurance', minutes: 30, difficulty: 'moderate' });

    const response = await request(app).get('/api/workouts/suggestions/mona%40example.com');

    expect(response.status).toBe(200);
    expect(response.body.suggestions).toEqual([]);
  });

  it('explains suggestions based on recent activity without claiming a goal', async () => {
    const user = await User.create({ name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' });
    await User.collection.updateOne({ _id: user._id }, { $unset: { fitnessGoal: '' } });
    const team = await Team.create({ name: 'Octocats', mascot: 'Mona' });
    await Activity.create({ user: user._id, team: team._id, type: 'run', minutes: 30, points: 30, occurredAt: new Date() });
    await Workout.create({ title: 'Intervals', focus: 'endurance', minutes: 30, difficulty: 'moderate' });

    const response = await request(app).get('/api/workouts/suggestions/mona%40example.com');

    expect(response.status).toBe(200);
    expect(response.body.suggestions[0]).toMatchObject({
      title: 'Intervals',
      reason: expect.stringMatching(/run/i),
    });
    expect(response.body.suggestions[0].reason).not.toMatch(/goal|undefined/i);
  });
});
