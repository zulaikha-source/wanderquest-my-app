import 'dotenv/config';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import request from 'supertest';
import { createApp } from '../server/app.ts';
import { ensureDatabaseSeeded } from '../server/db/seed.ts';
import { VISIT_INFO } from '../server/db/visitInfo.ts';
import { updateAdminAttraction } from '../server/services/adminService.ts';
import { closeDatabase, db } from '../src/db/index.ts';
import { attractions, users } from '../src/db/schema.ts';

const app = createApp();
const suffix = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
const USERNAME = `visit_${suffix}`.slice(0, 24);
const PASSWORD = 'WanderTest123!';
const createdUserIds: number[] = [];

before(async () => {
  await ensureDatabaseSeeded();
});

after(async () => {
  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
  await closeDatabase();
});

describe('Real-world "Plan your visit" info', () => {
  it('15a. Every seeded attraction has visit info, and the destination page returns it', async () => {
    const rows = await db.select().from(attractions);
    const seededNames = Object.keys(VISIT_INFO);
    assert.equal(seededNames.length, 27, 'Expected travel info for all 27 seeded attractions');

    for (const name of seededNames) {
      const row = rows.find((r) => r.name === name);
      assert.ok(row, `Seeded attraction "${name}" should exist`);
      assert.ok(row.openingHours, `${name} should have opening hours`);
      assert.ok(row.entryFee, `${name} should have an entry fee`);
      assert.ok(row.gettingThere, `${name} should have transport info`);
      assert.ok(row.bestTime, `${name} should have a best time to visit`);
      assert.match(row.visitInfoCheckedAt ?? '', /^\d{4}-\d{2}-\d{2}$/);
      if (row.officialUrl) {
        assert.equal(new URL(row.officialUrl).protocol, 'https:');
      }
    }

    const agent = request.agent(app);
    const reg = await agent
      .post('/api/auth/register')
      .set('X-Forwarded-For', '10.10.15.1')
      .send({
        username: USERNAME,
        email: `visit_${suffix}@example.com`,
        password: PASSWORD,
        displayName: 'Visit Planner',
      });
    assert.equal(reg.status, 201);
    createdUserIds.push(reg.body.user.id);

    const list = await agent.get('/api/destinations');
    assert.equal(list.status, 200);
    const detail = await agent.get(`/api/destinations/${list.body.destinations[0].id}`);
    assert.equal(detail.status, 200);
    const dest = detail.body.destination ?? detail.body;
    assert.ok(Array.isArray(dest.attractions) && dest.attractions.length > 0);
    for (const attr of dest.attractions) {
      assert.ok(attr.visitInfo, `${attr.name} should include visitInfo`);
      assert.ok(attr.visitInfo.openingHours);
      assert.ok(attr.visitInfo.checkedAt);
    }
  });

  it('15b. Admin edits validate the official link and only re-stamp the date when travel info changes', async () => {
    const [row] = await db
      .select()
      .from(attractions)
      .where(eq(attractions.name, 'Batu Caves'))
      .limit(1);
    assert.ok(row);

    const base = {
      destinationId: row.destinationId,
      name: row.name,
      description: row.description,
      funFact: row.funFact,
      panoramaUrl: row.panoramaUrl,
      sortOrder: row.sortOrder,
      openingHours: row.openingHours,
      entryFee: row.entryFee,
      gettingThere: row.gettingThere,
      bestTime: row.bestTime,
      officialUrl: row.officialUrl,
    };

    try {
      // Unsafe or non-https official links are rejected
      await assert.rejects(
        updateAdminAttraction(row.id, { ...base, officialUrl: 'javascript:alert(1)' }),
        /Official website/
      );
      await assert.rejects(
        updateAdminAttraction(row.id, { ...base, officialUrl: 'http://example.com' }),
        /https/
      );

      // Editing only the description keeps the original "checked on" date
      const backdated = '2020-01-01';
      await db
        .update(attractions)
        .set({ visitInfoCheckedAt: backdated })
        .where(eq(attractions.id, row.id));
      const sameInfo = await updateAdminAttraction(row.id, {
        ...base,
        description: `${row.description} `,
      });
      assert.equal(sameInfo.visitInfoCheckedAt, backdated);

      // Changing the opening hours stamps today's date
      const changed = await updateAdminAttraction(row.id, {
        ...base,
        openingHours: 'Daily, 7am – 9pm (test edit)',
      });
      assert.equal(changed.openingHours, 'Daily, 7am – 9pm (test edit)');
      assert.equal(changed.visitInfoCheckedAt, new Date().toISOString().slice(0, 10));
    } finally {
      await db
        .update(attractions)
        .set({
          description: row.description,
          openingHours: row.openingHours,
          visitInfoCheckedAt: row.visitInfoCheckedAt,
        })
        .where(eq(attractions.id, row.id));
    }
  });
});
