import { useMemo, useState } from 'react';
import { Plus, ArrowLeft, Trash2, Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CalendarEvent, Note } from '@/types';
import { uid } from '@/lib/storage';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

function toKey(d: Date) {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

export default function NotesTab({
  notes,
  setNotes,
  events,
  setEvents,
}: {
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
}) {
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const today = new Date();
  const [view, setView] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [eventTitle, setEventTitle] = useState('');

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [notes, query]);

  const openNote = notes.find((n) => n.id === openId) || null;

  const create = () => {
    const note: Note = { id: uid(), title: '', body: '', updatedAt: Date.now() };
    setNotes((list) => [note, ...list]);
    setOpenId(note.id);
  };

  const update = (id: string, patch: Partial<Note>) =>
    setNotes((list) => list.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)));

  const removeNote = (id: string) => {
    setNotes((list) => list.filter((n) => n.id !== id));
    if (openId === id) setOpenId(null);
  };

  const cells = useMemo(() => {
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    const result: (Date | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= daysInMonth; d++) result.push(new Date(view.getFullYear(), view.getMonth(), d));
    while (result.length % 7 !== 0) result.push(null);
    return result;
  }, [view]);

  const eventDays = useMemo(() => new Set(events.map((e) => e.date)), [events]);
  const selectedEvents = selectedDay ? events.filter((e) => e.date === selectedDay) : [];

  const addEvent = () => {
    if (!selectedDay || !eventTitle.trim()) return;
    setEvents((list) => [...list, { id: uid(), date: selectedDay, title: eventTitle.trim() }]);
    setEventTitle('');
  };

  if (openNote) {
    return (
      <NoteEditor
        note={openNote}
        onChange={(patch) => update(openNote.id, patch)}
        onClose={() => setOpenId(null)}
        onDelete={() => removeNote(openNote.id)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-semibold text-white">Заметки</h2>
        <button
          onClick={create}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-lg shadow-accent/25 transition active:scale-95"
          aria-label="Новая заметка"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-subtext" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск заметок"
          className="h-12 w-full rounded-2xl bg-card pl-11 pr-4 text-base text-white placeholder:text-subtext/60 outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {filteredNotes.length === 0 && (
        <div className="rounded-2xl bg-card p-6 text-center text-sm text-subtext">
          {query ? 'Ничего не найдено' : 'Заметок пока нет. Нажмите плюс, чтобы создать первую.'}
        </div>
      )}

      {filteredNotes.map((note) => (
        <button
          key={note.id}
          onClick={() => setOpenId(note.id)}
          className="rounded-2xl bg-card p-4 text-left shadow-lg shadow-black/30 transition active:scale-[0.98]"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="truncate text-base font-semibold text-white">
              {note.title || 'Без названия'}
            </span>
            <span className="shrink-0 text-xs text-subtext">{formatDate(note.updatedAt)}</span>
          </div>
          <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm text-subtext">
            {note.body || 'Пустая заметка'}
          </p>
        </button>
      ))}

      <h2 className="mt-2 px-1 text-lg font-semibold text-white">Календарь</h2>

      <div className="rounded-2xl bg-card p-4 shadow-lg shadow-black/30">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
            className="rounded-xl p-2.5 text-white transition hover:bg-white/5 active:scale-95"
            aria-label="Предыдущий месяц"
          >
            <ChevronLeft size={22} />
          </button>
          <span className="text-base font-semibold text-white">
            {MONTHS[view.getMonth()]} {view.getFullYear()}
          </span>
          <button
            onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
            className="rounded-xl p-2.5 text-white transition hover:bg-white/5 active:scale-95"
            aria-label="Следующий месяц"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1 text-center text-xs font-medium text-subtext">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            if (!date) return <div key={i} />;
            const key = toKey(date);
            const isToday = key === toKey(today);
            const isSelected = key === selectedDay;
            const hasEvent = eventDays.has(key);
            return (
              <button
                key={key}
                onClick={() => setSelectedDay(isSelected ? null : key)}
                className={`relative flex h-11 items-center justify-center rounded-xl text-sm font-medium transition active:scale-95 ${
                  isSelected
                    ? 'bg-accent text-white'
                    : isToday
                      ? 'bg-accent/15 text-accent ring-1 ring-accent/40'
                      : 'text-white hover:bg-white/5'
                }`}
              >
                {date.getDate()}
                {hasEvent && !isSelected && (
                  <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-accent" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay && (
        <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 shadow-lg shadow-black/30">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              {new Date(selectedDay + 'T00:00:00').toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                weekday: 'long',
              })}
            </h3>
            <button
              onClick={() => setSelectedDay(null)}
              className="rounded-full p-1.5 text-subtext hover:bg-white/5"
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </div>

          {selectedEvents.length > 0 && (
            <div className="flex flex-col gap-2">
              {selectedEvents.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                  <span className="text-sm text-white">{ev.title}</span>
                  <button
                    onClick={() => setEvents((list) => list.filter((e) => e.id !== ev.id))}
                    className="text-subtext transition hover:text-red-400"
                    aria-label="Удалить событие"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addEvent()}
              placeholder="Название события"
              maxLength={60}
              className="h-12 flex-1 rounded-2xl bg-white/10 px-4 text-sm text-white placeholder:text-subtext/60 outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              onClick={addEvent}
              className="flex h-12 w-14 items-center justify-center rounded-2xl bg-accent text-white transition active:scale-95"
              aria-label="Добавить событие"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>
      )}

      {!selectedDay && events.length > 0 && (
        <div className="rounded-2xl bg-card p-4 shadow-lg shadow-black/30">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-subtext">Ближайшие события</h3>
          <div className="flex flex-col gap-2">
            {events
              .slice()
              .sort((a, b) => a.date.localeCompare(b.date))
              .slice(0, 5)
              .map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => setSelectedDay(ev.date)}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2.5 text-left"
                >
                  <span className="text-sm text-white">{ev.title}</span>
                  <span className="text-xs text-subtext">
                    {new Date(ev.date + 'T00:00:00').toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NoteEditor({
  note,
  onChange,
  onClose,
  onDelete,
}: {
  note: Note;
  onChange: (patch: Partial<Note>) => void;
  onClose: () => void;
  onDelete: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">
      <div className="flex items-center justify-between border-b border-white/5 px-3 py-2">
        <button
          onClick={onClose}
          className="flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-white transition active:scale-95"
        >
          <ArrowLeft size={20} />
          Назад
        </button>
        {confirmDelete ? (
          <button
            onClick={onDelete}
            className="rounded-xl px-3 py-2 text-sm font-semibold text-red-400 transition active:scale-95"
          >
            Удалить?
          </button>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="rounded-xl p-2.5 text-subtext transition hover:text-red-400"
            aria-label="Удалить заметку"
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        <input
          type="text"
          value={note.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Заголовок"
          maxLength={80}
          className="w-full bg-transparent text-2xl font-bold text-white placeholder:text-subtext/50 outline-none"
          autoFocus
        />
        <span className="text-xs text-subtext">Изменено: {formatDate(note.updatedAt)}</span>
        <textarea
          value={note.body}
          onChange={(e) => onChange({ body: e.target.value })}
          placeholder="Текст заметки..."
          className="min-h-[300px] flex-1 w-full resize-none bg-transparent text-base leading-relaxed text-white placeholder:text-subtext/50 outline-none"
        />
      </div>
    </div>
  );
}
