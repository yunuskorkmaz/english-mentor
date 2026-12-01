import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createStore } from '../store.js';

const ID = '11111111-1111-1111-1111-111111111111';
const report = {
  level: 'B1',
  interests: ['football'],
  mistakes: [
    { key: 'Past simple', wrong: 'I have went', right: 'I went', note: 'n' },
    { key: 'past  simple', wrong: 'I have saw', right: 'I saw', note: 'n' },
  ],
  learned: ['to buy'],
  summary: 'Talked about shopping.',
  nextTopic: 'Travel.',
};

test('özet başarısız olursa döküm bekler, başarılı olunca bir kez sayılır', async () => {
  const store = createStore(await mkdtemp(path.join(tmpdir(), 'mentor-')));
  await store.saveTranscript(ID, [{ role: 'student', text: 'I have went' }]);

  await assert.rejects(store.summarizePending(async () => { throw new Error('kota'); }));
  assert.equal((await store.loadMemory()).lessons.length, 0);

  await store.summarizePending(async () => report);
  await store.summarizePending(async () => report);
  const memory = await store.loadMemory();
  assert.equal(memory.lessons.length, 1);
  assert.equal(memory.mistakes.length, 1);
  assert.equal(memory.mistakes[0].count, 1);
});

test('tekrarlanan hata sayılır, eski kayıtlar korunur', async () => {
  const store = createStore(await mkdtemp(path.join(tmpdir(), 'mentor-')));
  await store.saveTranscript(ID, [{ role: 'student', text: 'a' }]);
  await store.summarizePending(async () => report);
  await new Promise((resolve) => setTimeout(resolve, 5));
  await store.saveTranscript(ID.replaceAll('1', '2'), [{ role: 'student', text: 'b' }]);
  await store.summarizePending(async () => ({ ...report, interests: [], learned: [] }));
  const memory = await store.loadMemory();
  assert.equal(memory.mistakes[0].count, 2);
  assert.deepEqual(memory.learned, ['to buy']);
  assert.deepEqual(memory.interests, ['football']);
});
