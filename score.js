const staff = document.querySelector('[data-playable-staff]');
const soundToggle = document.querySelector('[data-sound-toggle]');
const soundLabel = document.querySelector('[data-sound-label]');
const scoreStatus = document.querySelector('[data-score-status]');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
const phrase = [
  { name: 'C4', midi: 60, step: -2 },
  { name: 'E4', midi: 64, step: 0 },
  { name: 'G4', midi: 67, step: 2 },
  { name: 'B4', midi: 71, step: 4 },
  { name: 'A4', midi: 69, step: 3 },
  { name: 'G4', midi: 67, step: 2 },
  { name: 'E4', midi: 64, step: 0 },
  { name: 'F4', midi: 65, step: 1 },
  { name: 'A4', midi: 69, step: 3 },
  { name: 'C5', midi: 72, step: 5 },
  { name: 'D5', midi: 74, step: 6 },
  { name: 'G4', midi: 67, step: 2 },
];

let audio;
let output;
let soundEnabled = false;
let lastHover = -Infinity;

function setSound(enabled) {
  soundEnabled = enabled;
  soundToggle.setAttribute('aria-pressed', String(enabled));
  soundLabel.textContent = enabled ? 'Mute sound' : 'Turn on sound';
  output.gain.setTargetAtTime(enabled ? 0.28 : 0, audio.currentTime, 0.015);
}

async function enableSound() {
  if (!AudioEngine) {
    scoreStatus.textContent = 'This browser can’t play the score.';
    return false;
  }

  try {
    if (!audio) {
      audio = new AudioEngine();
      output = audio.createGain();
      output.gain.value = 0;
      output.connect(audio.destination);
    }
    if (audio.state !== 'running') await audio.resume();
    if (audio.state !== 'running') throw new Error('Audio did not start');
    setSound(true);
    scoreStatus.textContent = '';
    return true;
  } catch {
    scoreStatus.textContent = 'Sound couldn’t start. Try clicking a note.';
    return false;
  }
}

function playNote(midi) {
  const start = audio.currentTime;
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  const tone = audio.createOscillator();
  const envelope = audio.createGain();

  tone.type = 'triangle';
  tone.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.001, start);
  envelope.gain.exponentialRampToValueAtTime(0.29, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.72);
  tone.connect(envelope);
  envelope.connect(output);
  tone.addEventListener('ended', () => {
    tone.disconnect();
    envelope.disconnect();
  }, { once: true });
  tone.start(start);
  tone.stop(start + 0.73);
}

soundToggle.hidden = !AudioEngine;
soundToggle.addEventListener('click', () => {
  if (soundEnabled) setSound(false);
  else void enableSound();
});

for (const { name, midi, step } of phrase) {
  const note = document.createElement('button');
  note.type = 'button';
  note.className = 'staff-note';
  note.classList.toggle('note-down', step >= 4);
  note.classList.toggle('note-ledger', step === -2);
  note.style.setProperty('--step', step);
  note.setAttribute('aria-label', `Play ${name}`);
  note.innerHTML = '<span class="note-head" aria-hidden="true"></span><span class="note-stem" aria-hidden="true"></span>';
  let highlightTimer;

  function activate() {
    playNote(midi);
    note.classList.add('is-playing');
    clearTimeout(highlightTimer);
    highlightTimer = setTimeout(() => note.classList.remove('is-playing'), 270);
  }

  note.addEventListener('pointerenter', (event) => {
    if (!soundEnabled || audio.state !== 'running' || event.pointerType === 'touch') return;
    if (event.timeStamp - lastHover < 40) return;
    lastHover = event.timeStamp;
    activate();
  });

  note.addEventListener('click', async () => {
    if ((soundEnabled && audio.state === 'running') || await enableSound()) {
      activate();
      scoreStatus.textContent = `Playing ${name}`;
    }
  });

  staff.append(note);
}
