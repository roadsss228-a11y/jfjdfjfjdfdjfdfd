import { useEffect, useRef, useState } from 'react';
import { StickyNote, Clock, Calculator, Grid3X3 } from 'lucide-react';
import TimeTab from '@/components/TimeTab';
import NotesTab from '@/components/NotesTab';
import CalcTab from '@/components/CalcTab';
import CalcToolsTab from '@/components/CalcToolsTab';
import { useLocalStorage, uid } from '@/lib/storage';
import type { Alarm, CalendarEvent, Note } from '@/types';

type TabId = 'notes' | 'time' | 'calc' | 'tools';

const TABS: { id: TabId; label: string; icon: typeof Clock }[] = [
  { id: 'notes', label: 'Заметки', icon: StickyNote },
  { id: 'time', label: 'Время', icon: Clock },
  { id: 'calc', label: 'Калькулятор', icon: Calculator },
  { id: 'tools', label: 'Расчёты', icon: Grid3X3 },
];

export default function App() {
  const [tab, setTab] = useLocalStorage<TabId>('app-active-tab', 'time');
  const [alarms, setAlarms] = useLocalStorage<Alarm[]>('app-alarms', () => [
    {
      id: uid(),
      time: '07:30',
      label: 'Подъём',
      days: [1, 2, 3, 4, 5],
      enabled: true,
    },
  ]);
  const [notes, setNotes] = useLocalStorage<Note[]>('app-notes', () => [
    {
      id: uid(),
      title: 'Список покупок',
      body: 'Молоко\nХлеб\nЯблоки\nКофе в зёрнах',
      updatedAt: Date.now() - 3600_000,
    },
    {
      id: uid(),
      title: 'Идеи для проекта',
      body: 'Добавить тёмную тему в виджет погоды.\nПеределать главный экран — сделать крупнее шрифт времени.\nПосмотреть новые иконки.',
      updatedAt: Date.now() - 86_400_000,
    },
  ]);
  const [events, setEvents] = useLocalStorage<CalendarEvent[]>('app-events', []);
  const [firedAlarm, setFiredAlarm] = useState<Alarm | null>(null);

  // Проверка срабатывания будильников каждую секунду
  const lastCheckRef = useRef('');
  useEffect(() => {
    const check = () => {
      if (firedAlarm) return;
      const now = new Date();
      const hhmm = `${now.getHours().toString().padStart(2, '0')}:${now
        .getMinutes()
        .toString()
        .padStart(2, '0')}`;
      if (lastCheckRef.current === hhmm) return;
      lastCheckRef.current = hhmm;
      const day = now.getDay();
      const hit = alarms.find(
        (a) => a.enabled && a.time === hhmm && (a.days.length === 0 || a.days.includes(day)),
      );
      if (hit) setFiredAlarm(hit);
    };
    check();
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [alarms, firedAlarm]);

  const validTab: TabId = TABS.some((t) => t.id === tab) ? tab : 'time';

  return (
    <div className="mx-auto flex min-h-screen max-w-[480px] flex-col">
      <main className="flex-1 px-4 pb-4 pt-6">
        {validTab === 'notes' && (
          <NotesTab notes={notes} setNotes={setNotes} events={events} setEvents={setEvents} />
        )}
        {validTab === 'time' && (
          <TimeTab
            alarms={alarms}
            setAlarms={setAlarms}
            firedAlarm={firedAlarm}
            onSnooze={() => {
              const t = new Date(Date.now() + 5 * 60_000);
              const time = `${t.getHours().toString().padStart(2, '0')}:${t
                .getMinutes()
                .toString()
                .padStart(2, '0')}`;
              setFiredAlarm(null);
              setAlarms((list) => [...list, { id: uid(), time, label: 'Отложенный', days: [], enabled: true }]);
            }}
            onDismiss={() => setFiredAlarm(null)}
          />
        )}
        {validTab === 'calc' && <CalcTab />}
        {validTab === 'tools' && <CalcToolsTab />}
      </main>

      <nav className="sticky bottom-0 border-t border-white/5 bg-nav/95 backdrop-blur-lg">
        <div className="flex">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                validTab === id ? 'text-accent' : 'text-subtext'
              }`}
            >
              <Icon size={22} strokeWidth={validTab === id ? 2.4 : 1.8} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
