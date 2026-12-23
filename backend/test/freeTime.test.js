import assert from 'node:assert';
import { test } from 'node:test';
import { addFreeTime } from '../Controllers/FreeTimeController.js';
import FreeTime from '../Models/FreeTimeModel.js';

const dayFromNow = (years, days) => {
  const day = new Date();
  day.setUTCFullYear(day.getUTCFullYear() + years, day.getUTCMonth(), day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
};

const add = async (t, create, date = dayFromNow(0, 0)) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(FreeTime, 'find', async () => [{ _id: 'old', start: '10:00', end: '12:00' }]);
  const created = t.mock.method(FreeTime, 'create', create);
  const deleted = t.mock.method(FreeTime, 'deleteMany', async () => {});
  const res = { status(code) { this.code = code; return this; }, json() {} };
  await addFreeTime({ user: { username: 'ola' }, body: { date, start: '11:00', end: '13:00' } }, res);
  return { code: res.code, saved: created.mock.calls[0]?.arguments[0], deletes: deleted.mock.callCount() };
};

test('overlapping blocks are merged', async (t) => {
  const { code, saved, deletes } = await add(t, async (doc) => doc);
  assert.deepStrictEqual([code, saved.start, saved.end, deletes], [201, '10:00', '13:00', 1]);
});

test('a failed save keeps the old blocks', async (t) => {
  const { code, deletes } = await add(t, async () => { throw new Error('db down'); });
  assert.deepStrictEqual([code, deletes], [500, 0]);
});

test('free time can be added up to 12 months ahead', async (t) => {
  assert.strictEqual((await add(t, async (doc) => doc, dayFromNow(1, 0))).code, 201);
});

test('free time further ahead is refused', async (t) => {
  const { code, saved } = await add(t, async (doc) => doc, dayFromNow(1, 3));
  assert.deepStrictEqual([code, saved], [400, undefined]);
});
