// Disk kayıtları. Ders dökümü özetlemeden önce yazılır; özet başarısız olursa
// döküm "bekleyen" kalır ve sonraki derste yeniden denenir.
import { mkdir, readFile, readdir, rename, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { emptyMemory, mergeLesson } from './memory.js';

export function createStore(dataDir) {
  const lessonDir = path.join(dataDir, 'lessons');
  const memoryFile = path.join(dataDir, 'memory.json');

  const readJson = async (file, fallback) => {
    try {
      return JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT' && fallback !== undefined) return fallback;
      throw error;
    }
  };

  const writeJson = async (file, value) => {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(`${file}.tmp`, JSON.stringify(value, null, 2));
    await rename(`${file}.tmp`, file);
  };

  const loadMemory = () => readJson(memoryFile, emptyMemory());

  // Aynı anda gelen istekler hafızayı birbirinin üzerine yazmasın.
  let queue = Promise.resolve();
  const serialize = (task) => {
    const result = queue.then(task);
    queue = result.catch(() => {});
    return result;
  };

  const lessonFile = (id) => path.join(lessonDir, `${id}.json`);

  const saveTranscript = (id, turns) =>
    serialize(async () => {
      const lesson = await readJson(lessonFile(id), {
        id,
        date: new Date().toISOString(),
        summarized: false,
      });
      if (lesson.summarized) return;
      await writeJson(lessonFile(id), { ...lesson, turns });
    });

  const summarizePending = (summarize) =>
    serialize(async () => {
      let names = [];
      try {
        names = await readdir(lessonDir);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      const reports = [];
      for (const name of names.filter((n) => n.endsWith('.json')).sort()) {
        const file = path.join(lessonDir, name);
        const lesson = await readJson(file);
        if (lesson.summarized || !lesson.turns?.some((t) => t.role === 'student')) continue;
        const memory = await loadMemory();
        // Hafıza yazılıp ders işaretlenemeden kesildiyse ikinci kez sayma.
        if (!memory.lessons.some((l) => l.date === lesson.date)) {
          const report = await summarize(lesson.turns, memory);
          const merged = mergeLesson(memory, report, lesson.date);
          await mkdir(dataDir, { recursive: true });
          await copyFile(memoryFile, `${memoryFile}.bak`).catch((error) => {
            if (error.code !== 'ENOENT') throw error;
          });
          await writeJson(memoryFile, merged);
          reports.push(report);
        }
        await writeJson(file, { ...lesson, summarized: true });
      }
      return reports;
    });

  return { loadMemory, saveTranscript, summarizePending };
}
