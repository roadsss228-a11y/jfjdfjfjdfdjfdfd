let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Короткий одиночный сигнал */
export function beep(frequency = 880, duration = 0.15, when = 0) {
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, c.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.4, c.currentTime + when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + when + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(c.currentTime + when);
  osc.stop(c.currentTime + when + duration + 0.05);
}

/** Мелодия будильника: повторяющаяся последовательность нот, пока не остановят */
export function startAlarmMelody(): () => void {
  const c = getCtx();
  let stopped = false;
  const notes = [660, 880, 660, 990, 660, 880, 990, 1320];

  const playSequence = () => {
    if (stopped) return;
    notes.forEach((n, i) => beep(n, 0.18, i * 0.22));
    timer = window.setTimeout(playSequence, notes.length * 220 + 400);
  };
  let timer = window.setTimeout(playSequence, 0);

  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
