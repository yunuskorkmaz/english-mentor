import { GoogleGenAI, Modality } from 'https://cdn.jsdelivr.net/npm/@google/genai@3.6.1/+esm';

const $ = (id) => document.getElementById(id);
const setStatus = (text) => { $('status').textContent = text; };

let call = null; // aktif ders; null ise arama yok

async function post(url, body = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? response.statusText);
  return data;
}

const toBase64 = (buffer) => {
  let binary = '';
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
  return btoa(binary);
};

function playChunk(current, base64) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const samples = new Int16Array(bytes.buffer);
  const buffer = current.output.createBuffer(1, samples.length, 24000);
  buffer.getChannelData(0).set(Float32Array.from(samples, (s) => s / 0x8000));
  const source = current.output.createBufferSource();
  source.buffer = buffer;
  source.connect(current.output.destination);
  current.playHead = Math.max(current.playHead, current.output.currentTime);
  source.start(current.playHead);
  current.playHead += buffer.duration;
  current.sources.add(source);
  source.onended = () => current.sources.delete(source);
}

function stopPlayback(current) {
  for (const source of current.sources) source.stop();
  current.sources.clear();
  current.playHead = 0;
}

function addText(current, role, text) {
  let turn = current.turns.at(-1);
  if (!turn || turn.role !== role) {
    turn = { role, text: '' };
    current.turns.push(turn);
    turn.element = document.createElement('p');
    turn.element.className = `turn ${role}`;
    $('transcript').append(turn.element);
  }
  turn.text += text;
  turn.element.textContent = `${role === 'student' ? 'Sen' : 'Mentör'}: ${turn.text}`;
  $('transcript').scrollTop = $('transcript').scrollHeight;
}

// Kayıtlar sırayla gider; eski döküm yenisinin üzerine yazamaz.
function saveTranscript(current) {
  const turns = current.turns.map(({ role, text }) => ({ role, text }));
  current.saving = current.saving
    .catch(() => {})
    .then(() => post('/api/transcript', { lessonId: current.lessonId, turns }));
  return current.saving;
}

function handleMessage(current, message) {
  if (message.sessionResumptionUpdate?.resumable) {
    current.resumeHandle = message.sessionResumptionUpdate.newHandle;
  }
  if (message.goAway) current.reconnectRequested = true;

  const content = message.serverContent;
  if (!content) return;
  if (content.interrupted) stopPlayback(current);
  if (content.inputTranscription?.text) addText(current, 'student', content.inputTranscription.text);
  if (content.outputTranscription?.text) addText(current, 'mentor', content.outputTranscription.text);
  for (const part of content.modelTurn?.parts ?? []) {
    if (part.inlineData?.data) playChunk(current, part.inlineData.data);
  }
  if (content.turnComplete) {
    saveTranscript(current).catch((error) => setStatus(`Döküm kaydedilemedi: ${error.message}`));
    // Bağlantı kapanacaksa cümle ortasında değil, tur sonunda yenile.
    if (current.reconnectRequested) current.session?.close();
  }
}

async function connect(current) {
  const config = await post('/api/session');
  if (call !== current) return;
  const ai = new GoogleGenAI({ apiKey: config.token, httpOptions: { apiVersion: config.apiVersion } });
  let opened = false;
  const session = await ai.live.connect({
    model: config.model,
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: config.systemInstruction,
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      contextWindowCompression: { slidingWindow: {} },
      sessionResumption: current.resumeHandle ? { handle: current.resumeHandle } : {},
    },
    callbacks: {
      onmessage: (message) => { if (call === current) handleMessage(current, message); },
      onerror: (event) => setStatus(`Bağlantı hatası: ${event.message ?? 'bilinmiyor'}`),
      onclose: (event) => {
        if (call !== current || !opened) return;
        current.session = null;
        stopPlayback(current);
        reconnect(current, event.reason);
      },
    },
  });
  if (call !== current) return session.close();
  opened = true;
  current.session = session;
  current.reconnectRequested = false;
  current.connectedAt = Date.now();
}

async function reconnect(current, reason) {
  // Kısa ömürlü bağlantılar üst üste gelirse döngüye girme.
  current.failures = Date.now() - current.connectedAt < 10_000 ? current.failures + 1 : 0;
  if (!current.resumeHandle || current.failures >= 3) {
    return endLesson(`Bağlantı kapandı${reason ? `: ${reason}` : ''}`);
  }
  setStatus('Yeniden bağlanıyor…');
  try {
    await connect(current);
    if (call === current) setStatus('Arama sürüyor. Konuşabilirsin.');
  } catch (error) {
    if (call === current) endLesson(`Yeniden bağlanılamadı: ${error.message}`);
  }
}

async function startLesson() {
  $('start').disabled = true;
  $('transcript').replaceChildren();
  const current = {
    lessonId: crypto.randomUUID(),
    turns: [],
    sources: new Set(),
    playHead: 0,
    failures: 0,
    saving: Promise.resolve(),
  };
  call = current;
  $('end').disabled = false;
  try {
    // İzin ve ses bağlamları tıklama anında istenir.
    current.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
    });
    current.input = new AudioContext({ sampleRate: 16000 });
    current.output = new AudioContext({ sampleRate: 24000 });
    await current.input.audioWorklet.addModule('/mic-worklet.js');

    // Önceki derste özetlenemeyen bir şey kaldıysa mentör başlamadan işle.
    setStatus('Hazırlanıyor…');
    await post('/api/summarize').catch((error) => console.warn('Bekleyen özet alınamadı:', error.message));
    await connect(current);
    if (call !== current) return;

    const capture = new AudioWorkletNode(current.input, 'pcm-capture');
    capture.port.onmessage = ({ data }) => {
      current.session?.sendRealtimeInput({
        audio: { data: toBase64(data), mimeType: 'audio/pcm;rate=16000' },
      });
    };
    current.input.createMediaStreamSource(current.stream).connect(capture);
    // Bazı tarayıcılar çıkışa bağlı olmayan düğümü çalıştırmaz; worklet ses üretmez.
    capture.connect(current.input.destination);

    current.session.sendRealtimeInput({ text: 'Start the call now: greet me and ask what we should talk about.' });
    $('stuck').disabled = $('topic').disabled = false;
    setStatus('Arama sürüyor. Konuşabilirsin.');
  } catch (error) {
    if (call === current) endLesson(`Başlatılamadı: ${error.message}`);
  }
}

async function endLesson(reason) {
  const current = call;
  if (!current) return;
  call = null;
  $('stuck').disabled = $('topic').disabled = $('end').disabled = true;
  current.stream?.getTracks().forEach((track) => track.stop());
  current.session?.close();
  stopPlayback(current);
  current.input?.close();
  current.output?.close();

  const prefix = reason ? `${reason}. ` : '';
  if (!current.turns.some((t) => t.role === 'student')) {
    setStatus(`${prefix}Kaydedilecek konuşma yok.`);
  } else {
    setStatus(`${prefix}Ders özetleniyor…`);
    try {
      await saveTranscript(current);
      await post('/api/summarize');
      setStatus(`${prefix}Ders hafızaya kaydedildi.`);
      await showMemory();
      $('memory-panel').open = true;
    } catch (error) {
      setStatus(`${prefix}Özet alınamadı: ${error.message}. Döküm kaydedildiyse sonraki derste yeniden denenir.`);
    }
  }
  $('start').disabled = false;
}

async function showMemory() {
  const memory = await (await fetch('/api/memory')).json();
  const nodes = [];
  const section = (title, items) => {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const list = document.createElement('ul');
    for (const item of items.length ? items : ['Henüz kayıt yok']) {
      const entry = document.createElement('li');
      entry.textContent = item;
      list.append(entry);
    }
    nodes.push(heading, list);
  };
  section('Seviye', [memory.level]);
  section('Hatalar', memory.mistakes.map((m) => `${m.wrong} → ${m.right} (${m.count} ders). ${m.note}`));
  section('Öğrenilenler', memory.learned);
  section('Dersler', memory.lessons.map((l) => `${l.date.slice(0, 10)}: ${l.summary} Sıradaki: ${l.nextTopic}`));
  $('memory').replaceChildren(...nodes);
}

const nudge = (text) => call?.session?.sendRealtimeInput({ text });

$('start').onclick = startLesson;
$('end').onclick = () => endLesson();
$('stuck').onclick = () =>
  nudge("I'm stuck. Help me with a hint or a sentence starter, with a short Turkish meaning.");
$('topic').onclick = () => nudge('Please suggest a new topic and start it with one question.');
showMemory().catch(() => {});
