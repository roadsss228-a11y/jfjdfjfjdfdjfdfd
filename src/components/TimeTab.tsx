import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Flag, Plus, X, Trash2, History, Timer as TimerIcon, AlarmClock as AlarmIcon, ChevronDown } from 'lucide-react';
import type { Alarm } from '@/types';
import { uid } from '@/lib/storage';
import { startAlarmMelody, beep } from '@/lib/audio';

const DAY_LABELS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

function pad(n: number, len = 2) {
  return n.toString().padStart(len, '0');
}

function daysLabel(days: number[]) {
  if (days.length === 7) return 'Каждый день';
  if (days.length === 0) return 'Один раз';
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 5 && sorted.every((d) => d >= 1 && d <= 5)) return 'По будням';
  if (sorted.length === 2 && sorted.includes(0) && sorted.includes(6)) return 'Выходные';
  return sorted.map((d) => DAY_LABELS[d]).join(', ');
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function TimeTab({
  alarms,
  setAlarms,
  firedAlarm,
  onSnooze,
  onDismiss,
}: {
  alarms: Alarm[];
  setAlarms: React.Dispatch<React.SetStateAction<Alarm[]>>;
  firedAlarm: Alarm | null;
  onSnooze: () => void;
  onDismiss: () => void;
}) {
  const now = useNow();
  const [tool, setTool] = useState<'stopwatch' | 'timer' | null>(null);

  const [editing, setEditing] = useState<Alarm | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  const startCreate = () => {
    const t = new Date();
    const time = `${pad(t.getHours())}:${pad(t.getMinutes())}`;
    setEditing({ id: '', time, label: '', days: [], enabled: true });
    setEditorOpen(true);
  };

  const save = (alarm: Alarm) => {
    if (alarm.id) {
      setAlarms((list) => list.map((a) => (a.id === alarm.id ? alarm : a)));
    } else {
      setAlarms((list) => [...list, { ...alarm, id: uid() }]);
    }
    setEditorOpen(false);
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-card p-6 text-center shadow-lg shadow-black/30">
        <div className="font-mono text-5xl font-bold tracking-tight text-white sm:text-6xl">
          {pad(now.getHours())}:{pad(now.getMinutes())}
          <span className="text-2xl text-accent">:{pad(now.getSeconds())}</span>
        </div>
        <p className="mt-2 text-sm text-subtext">
          {now.toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl bg-card shadow-lg shadow-black/30">
        <button
          onClick={() => setTool(tool === 'stopwatch' ? null : 'stopwatch')}
          className="flex w-full items-center gap-3 px-5 py-4 text-left active:bg-white/5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <History size={20} />
          </span>
          <span className="flex-1 text-base font-medium text-white">Секундомер</span>
          <ChevronDown
            size={20}
            className={`text-subtext transition-transform ${tool === 'stopwatch' ? 'rotate-180' : ''}`}
          />
        </button>
        {tool === 'stopwatch' && (
          <div className="px-4 pb-4">
            <Stopwatch />
          </div>
        )}

        <div className="mx-5 border-t border-white/5" />

        <button
          onClick={() => setTool(tool === 'timer' ? null : 'timer')}
          className="flex w-full items-center gap-3 px-5 py-4 text-left active:bg-white/5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <TimerIcon size={20} />
          </span>
          <span className="flex-1 text-base font-medium text-white">Таймер</span>
          <ChevronDown
            size={20}
            className={`text-subtext transition-transform ${tool === 'timer' ? 'rotate-180' : ''}`}
          />
        </button>
        {tool === 'timer' && (
          <div className="px-4 pb-4">
            <Timer />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-1">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          <AlarmIcon size={20} className="text-accent" />
          Будильники
        </h2>
        <span className="text-xs text-subtext">{alarms.filter((a) => a.enabled).length} активно</span>
      </div>

      {alarms.length === 0 && (
        <div className="rounded-2xl bg-card p-6 text-center text-sm text-subtext">
          Пока нет будильников. Нажмите кнопку ниже, чтобы добавить первый.
        </div>
      )}

      {alarms
        .slice()
        .sort((a, b) => a.time.localeCompare(b.time))
        .map((alarm) => (
          <div key={alarm.id} className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-lg shadow-black/30">
            <button
              onClick={() => {
                setEditing(alarm);
                setEditorOpen(true);
              }}
              className="flex flex-1 flex-col items-start gap-0.5 text-left"
            >
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${
                  alarm.enabled ? 'text-white' : 'text-subtext'
                }`}
              >
                {alarm.time}
              </span>
              <span className="text-xs text-subtext">
                {alarm.label ? `${alarm.label} · ` : ''}
                {daysLabel(alarm.days)}
              </span>
            </button>
            <button
              onClick={() =>
                setAlarms((list) => list.map((a) => (a.id === alarm.id ? { ...a, enabled: !a.enabled } : a)))
              }
              className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
                alarm.enabled ? 'bg-accent' : 'bg-white/15'
              }`}
              aria-label={alarm.enabled ? 'Выключить' : 'Включить'}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                  alarm.enabled ? 'left-7' : 'left-1'
                }`}
              />
            </button>
            <button
              onClick={() => setAlarms((list) => list.filter((a) => a.id !== alarm.id))}
              className="shrink-0 rounded-full p-2 text-subtext transition hover:bg-white/5 hover:text-red-400"
              aria-label="Удалить"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}

      <button
        onClick={startCreate}
        className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-accent text-base font-semibold text-white shadow-lg shadow-accent/25 transition active:scale-95"
      >
        <Plus size={22} />
        Добавить будильник
      </button>

      {editorOpen && editing && (
        <AlarmEditor alarm={editing} onSave={save} onClose={() => { setEditorOpen(false); setEditing(null); }} />
      )}
      {firedAlarm && <AlarmOverlay alarm={firedAlarm} onSnooze={onSnooze} onDismiss={onDismiss} />}
    </div>
  );
}

function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsed;
    const id = setInterval(() => setElapsed(performance.now() - startRef.current), 33);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const formatLap = (ms: number) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${pad(m)}:${pad(s)}.${pad(cs)}`;
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl bg-card2 py-6 text-center">
        <span className="font-mono text-4xl font-bold tabular-nums text-white">{formatLap(elapsed)}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setRunning((r) => !r)}
          className={`flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition active:scale-95 ${
            running ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
        >
          {running ? <Pause size={20} /> : <Play size={20} />}
          {running ? 'Пауза' : 'Старт'}
        </button>
        {running ? (
          <button
            onClick={() => setLaps((l) => [elapsed, ...l])}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-card2 text-sm font-semibold text-white transition active:scale-95"
          >
            <Flag size={18} />
            Круг
          </button>
        ) : (
          <button
            onClick={() => {
              setRunning(false);
              setElapsed(0);
              setLaps([]);
            }}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-card2 text-sm font-semibold text-white transition active:scale-95"
          >
            <RotateCcw size={18} />
            Сброс
          </button>
        )}
      </div>
      {laps.length > 0 && (
        <div className="max-h-40 overflow-y-auto rounded-xl bg-card2">
          {laps.map((lap, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-2.5 text-sm not-last:border-b not-last:border-white/5">
              <span className="text-subtext">Круг {laps.length - i}</span>
              <span className="font-mono tabular-nums text-white">{formatLap(lap)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Timer() {
  const [totalMs, setTotalMs] = useState(5 * 60 * 1000);
  const [remaining, setRemaining] = useState(5 * 60 * 1000);
  const [running, setRunning] = useState(false);
  const [setOpen, setSetOpen] = useState(false);
  const endRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + remaining;
    const id = setInterval(() => {
      const left = endRef.current - Date.now();
      if (left <= 0) {
        setRunning(false);
        setRemaining(0);
        beep(880, 0.3, 0);
        beep(880, 0.3, 0.45);
        beep(1100, 0.5, 0.9);
      } else {
        setRemaining(left);
      }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const preset = (m: number, s: number) => {
    const ms = (m * 60 + s) * 1000;
    setRunning(false);
    setTotalMs(ms);
    setRemaining(ms);
    setSetOpen(false);
  };

  const minutes = Math.floor(totalMs / 60000);
  const seconds = (totalMs % 60000) / 1000;
  const finished = remaining === 0;

  const fmt = (ms: number) => {
    const total = Math.ceil(ms / 1000);
    return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl bg-card2 py-8 text-center">
        <span className={`font-mono text-5xl font-bold tabular-nums ${finished ? 'text-accent' : 'text-white'}`}>
          {fmt(remaining)}
        </span>
        {finished && <p className="mt-2 text-sm font-medium text-accent">Время вышло!</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => {
            if (finished) setRemaining(totalMs);
            setRunning((r) => !r);
          }}
          className={`flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition active:scale-95 ${
            running ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
        >
          {running ? <Pause size={20} /> : <Play size={20} />}
          {running ? 'Пауза' : finished ? 'Ещё раз' : 'Старт'}
        </button>
        <button
          onClick={() => setSetOpen(true)}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-card2 text-sm font-semibold text-white transition active:scale-95"
        >
          <TimerIcon size={18} />
          Выбрать
        </button>
      </div>

      {setOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={() => setSetOpen(false)}>
          <div
            className="w-full max-w-[480px] rounded-t-3xl bg-card p-6 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Длительность таймера</h3>
              <button onClick={() => setSetOpen(false)} className="rounded-full p-2 text-subtext hover:bg-white/5" aria-label="Закрыть">
                <X size={20} />
              </button>
            </div>
            <div className="mb-5 flex justify-center gap-3">
              <NumberColumn value={minutes} max={59} onChange={(v) => preset(v, seconds)} label="мин" />
              <NumberColumn value={seconds} max={59} onChange={(v) => preset(minutes, v)} label="сек" />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                [1, 0],
                [3, 0],
                [5, 0],
                [10, 0],
                [15, 0],
                [20, 0],
                [30, 0],
                [1, 30],
              ].map(([m, s]) => (
                <button
                  key={`${m}-${s}`}
                  onClick={() => preset(m, s)}
                  className={`h-11 rounded-xl text-sm font-medium transition ${
                    minutes === m && seconds === s ? 'bg-accent text-white' : 'bg-white/5 text-subtext'
                  }`}
                >
                  {s ? `${m}м ${s}с` : `${m} мин`}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NumberColumn({
  value,
  max,
  onChange,
  label,
}: {
  value: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={() => onChange(value >= max ? 0 : value + 1)}
        className="h-10 w-14 rounded-xl bg-white/5 text-xl text-white transition active:scale-95"
      >
        +
      </button>
      <span className="w-14 rounded-xl bg-white/10 py-2 text-center font-mono text-2xl font-bold tabular-nums text-white">
        {pad(value)}
      </span>
      <button
        onClick={() => onChange(value <= 0 ? max : value - 1)}
        className="h-10 w-14 rounded-xl bg-white/5 text-xl text-white transition active:scale-95"
      >
        −
      </button>
      <span className="text-xs text-subtext">{label}</span>
    </div>
  );
}

function AlarmEditor({
  alarm,
  onSave,
  onClose,
}: {
  alarm: Alarm;
  onSave: (a: Alarm) => void;
  onClose: () => void;
}) {
  const [time, setTime] = useState(alarm.time);
  const [label, setLabel] = useState(alarm.label);
  const [days, setDays] = useState<number[]>(alarm.days);

  const toggleDay = (d: number) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={onClose}>
      <div
        className="w-full max-w-[480px] rounded-t-3xl bg-card p-6 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">{alarm.id ? 'Редактировать' : 'Новый будильник'}</h3>
          <button onClick={onClose} className="rounded-full p-2 text-subtext hover:bg-white/5" aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>

        <label className="mb-1 block text-xs font-medium text-subtext">Время</label>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="mb-5 w-full rounded-2xl bg-white/10 px-4 py-3.5 font-mono text-3xl font-bold tabular-nums text-white outline-none focus:ring-2 focus:ring-accent"
        />

        <label className="mb-1 block text-xs font-medium text-subtext">Название</label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Например: Подъём"
          maxLength={30}
          className="mb-5 w-full rounded-2xl bg-white/10 px-4 py-3 text-base text-white placeholder:text-subtext/60 outline-none focus:ring-2 focus:ring-accent"
        />

        <label className="mb-2 block text-xs font-medium text-subtext">Повтор</label>
        <div className="mb-6 flex justify-between gap-1.5">
          {DAY_LABELS.map((d, i) => (
            <button
              key={i}
              onClick={() => toggleDay(i)}
              className={`h-11 flex-1 rounded-xl text-sm font-medium transition active:scale-95 ${
                days.includes(i) ? 'bg-accent text-white' : 'bg-white/5 text-subtext'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <button
          onClick={() => onSave({ ...alarm, time, label: label.trim(), days })}
          className="w-full rounded-2xl bg-accent py-3.5 text-base font-semibold text-white transition active:scale-95"
        >
          Сохранить
        </button>
      </div>
    </div>
  );
}

function AlarmOverlay({ alarm, onSnooze, onDismiss }: { alarm: Alarm; onSnooze: () => void; onDismiss: () => void }) {
  useEffect(() => {
    const stop = startAlarmMelody();
    return stop;
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-bg px-6">
      <p className="text-sm font-medium uppercase tracking-widest text-accent">Будильник</p>
      <span className="mt-6 font-mono text-7xl font-bold tabular-nums text-white">{alarm.time}</span>
      <p className="mt-3 text-base text-subtext">{alarm.label || 'Сработал будильник'}</p>
      <div className="mt-12 flex w-full max-w-[400px] flex-col gap-3">
        <button
          onClick={onSnooze}
          className="h-14 rounded-2xl bg-card text-base font-semibold text-white shadow-lg transition active:scale-95"
        >
          Отложить на 5 мин
        </button>
        <button
          onClick={onDismiss}
          className="h-14 rounded-2xl bg-accent text-base font-semibold text-white shadow-lg shadow-accent/25 transition active:scale-95"
        >
          Выключить
        </button>
      </div>
    </div>
  );
}
