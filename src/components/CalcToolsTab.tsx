import { useMemo, useState } from 'react';
import {
  ArrowLeft, Cake, Ruler, HeartPulse, Database, CalendarDays, Tag, MoveHorizontal,
  Weight, Binary, Gauge, Thermometer, Clock, Beaker, Percent, DollarSign, TrendingUp, Landmark,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLocalStorage } from '@/lib/storage';

type ToolId =
  | 'age' | 'area' | 'bmi' | 'data' | 'date' | 'discount' | 'length' | 'mass' | 'radix'
  | 'speed' | 'temp' | 'time' | 'volume' | 'vat' | 'currency' | 'invest' | 'loan';

interface ToolDef {
  id: ToolId;
  label: string;
  icon: LucideIcon;
}

const TOOLS: ToolDef[] = [
  { id: 'age', label: 'Возраст', icon: Cake },
  { id: 'area', label: 'Площадь', icon: Ruler },
  { id: 'bmi', label: 'ИМТ', icon: HeartPulse },
  { id: 'data', label: 'Данные', icon: Database },
  { id: 'date', label: 'Дата', icon: CalendarDays },
  { id: 'discount', label: 'Скидка', icon: Tag },
  { id: 'length', label: 'Длина', icon: MoveHorizontal },
  { id: 'mass', label: 'Масса', icon: Weight },
  { id: 'radix', label: 'Система счисления', icon: Binary },
  { id: 'speed', label: 'Скорость', icon: Gauge },
  { id: 'temp', label: 'Температура', icon: Thermometer },
  { id: 'time', label: 'Время', icon: Clock },
  { id: 'volume', label: 'Объем', icon: Beaker },
  { id: 'vat', label: 'НДС', icon: Percent },
  { id: 'currency', label: 'Валюта', icon: DollarSign },
  { id: 'invest', label: 'Инвестиции', icon: TrendingUp },
  { id: 'loan', label: 'Кредит', icon: Landmark },
];

const fmt = (n: number) => {
  if (!isFinite(n)) return '—';
  return parseFloat(n.toFixed(6)).toLocaleString('ru-RU', { maximumFractionDigits: 6 });
};

export default function CalcToolsTab() {
  const [openTool, setOpenTool] = useState<ToolId | null>(null);
  const tool = TOOLS.find((t) => t.id === openTool);

  if (tool) {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <button
          onClick={() => setOpenTool(null)}
          className="flex items-center gap-2 self-start rounded-xl px-2 py-1.5 text-sm font-medium text-subtext transition active:scale-95"
        >
          <ArrowLeft size={20} />
          Назад
        </button>
        <ToolScreen id={tool.id} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="px-1 text-lg font-semibold text-white">Расчёты</h2>
      <div className="grid grid-cols-3 gap-3">
        {TOOLS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setOpenTool(id)}
            className="flex flex-col items-center gap-2.5 rounded-2xl bg-card p-4 shadow-lg shadow-black/30 transition active:scale-95"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Icon size={24} />
            </span>
            <span className="text-center text-xs font-medium leading-tight text-white">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ===== Экран инструмента ===== */

function ToolScreen({ id }: { id: ToolId }) {
  switch (id) {
    case 'age': return <AgeTool />;
    case 'area': return <AreaTool />;
    case 'bmi': return <BmiTool />;
    case 'data': return <DataTool />;
    case 'date': return <DateTool />;
    case 'discount': return <DiscountTool />;
    case 'length': return <LengthTool />;
    case 'mass': return <MassTool />;
    case 'radix': return <RadixTool />;
    case 'speed': return <SpeedTool />;
    case 'temp': return <TempTool />;
    case 'time': return <TimeTool />;
    case 'volume': return <VolumeTool />;
    case 'vat': return <VatTool />;
    case 'currency': return <CurrencyTool />;
    case 'invest': return <InvestTool />;
    case 'loan': return <LoanTool />;
  }
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-subtext">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  'w-full rounded-2xl bg-card px-4 py-3.5 text-base text-white placeholder:text-subtext/50 outline-none focus:ring-2 focus:ring-accent';

function ResultCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card p-5 text-center shadow-lg shadow-black/30">
      <div className="text-xs font-medium uppercase tracking-wide text-subtext">{label}</div>
      <div className="mt-1 break-all text-3xl font-bold text-accent">{value}</div>
    </div>
  );
}

/* ===== Возраст ===== */
function AgeTool() {
  const [date, setDate] = useLocalStorage('tool-age-date', '1990-01-01');
  const res = useMemo(() => {
    const born = new Date(date + 'T00:00:00');
    if (isNaN(born.getTime())) return null;
    const now = new Date();
    let y = now.getFullYear() - born.getFullYear();
    let m = now.getMonth() - born.getMonth();
    let d = now.getDate() - born.getDate();
    if (d < 0) {
      m--;
      d += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (m < 0) {
      y--;
      m += 12;
    }
    const totalDays = Math.floor((now.getTime() - born.getTime()) / 86_400_000);
    return { y, m, d, totalDays };
  }, [date]);

  return (
    <div className="flex flex-col gap-4">
      <Field label="Дата рождения">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
      </Field>
      {res && (
        <>
          <ResultCard label="Возраст" value={`${res.y} г. ${res.m} мес. ${res.d} дн.`} />
          <ResultCard label="Всего дней" value={fmt(res.totalDays)} />
        </>
      )}
    </div>
  );
}

/* ===== Площадь ===== */
const AREA_UNITS = { 'мм²': 1e-6, 'см²': 1e-4, 'м²': 1, 'км²': 1e6, га: 1e4, акр: 4046.86 };
function AreaTool() {
  const [val, setVal] = useLocalStorage('tool-area-val', '100');
  const [from, setFrom] = useLocalStorage<keyof typeof AREA_UNITS>('tool-area-from', 'м²');
  const [to, setTo] = useLocalStorage<keyof typeof AREA_UNITS>('tool-area-to', 'га');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : (n * AREA_UNITS[from]) / AREA_UNITS[to];
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={Object.keys(AREA_UNITS)} result={res}
    />
  );
}

/* ===== ИМТ ===== */
function BmiTool() {
  const [weight, setWeight] = useLocalStorage('tool-bmi-w', '70');
  const [height, setHeight] = useLocalStorage('tool-bmi-h', '175');
  const w = parseFloat(weight);
  const hCm = parseFloat(height);
  const hM = hCm / 100;
  const bmi = w > 0 && hM > 0 ? w / (hM * hM) : null;

  const category = (b: number) => {
    if (b < 18.5) return { label: 'Недостаточный вес', color: 'text-sky-400' };
    if (b < 25) return { label: 'Норма', color: 'text-emerald-400' };
    if (b < 30) return { label: 'Избыточный вес', color: 'text-amber-400' };
    return { label: 'Ожирение', color: 'text-red-400' };
  };

  return (
    <div className="flex flex-col gap-4">
      <Field label="Вес, кг">
        <input type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Рост, см">
        <input type="number" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} className={inputCls} />
      </Field>
      {bmi !== null && (
        <>
          <ResultCard label="ИМТ" value={fmt(bmi)} />
          <div className="text-center text-sm font-medium">
            <span className="text-subtext">Категория: </span>
            <span className={category(bmi).color}>{category(bmi).label}</span>
          </div>
        </>
      )}
    </div>
  );
}

/* ===== Данные ===== */
const DATA_UNITS = { бит: 1, Байт: 8, КБ: 8e3, МБ: 8e6, ГБ: 8e9, ТБ: 8e12, КиБ: 8 * 1024, МиБ: 8 * 1024 ** 2, ГиБ: 8 * 1024 ** 3, ТиБ: 8 * 1024 ** 4 };
function DataTool() {
  const [val, setVal] = useLocalStorage('tool-data-val', '1');
  const [from, setFrom] = useLocalStorage<keyof typeof DATA_UNITS>('tool-data-from', 'ГБ');
  const [to, setTo] = useLocalStorage<keyof typeof DATA_UNITS>('tool-data-to', 'МБ');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : (n * DATA_UNITS[from]) / DATA_UNITS[to];
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={Object.keys(DATA_UNITS)} result={res}
    />
  );
}

/* ===== Дата ===== */
function DateTool() {
  const [from, setFrom] = useLocalStorage('tool-date-from', new Date().toISOString().slice(0, 10));
  const [to, setTo] = useLocalStorage('tool-date-to', new Date(Date.now() + 86_400_000 * 30).toISOString().slice(0, 10));
  const res = useMemo(() => {
    const a = new Date(from + 'T00:00:00');
    const b = new Date(to + 'T00:00:00');
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return null;
    const diff = Math.round((b.getTime() - a.getTime()) / 86_400_000);
    const weeks = Math.floor(Math.abs(diff) / 7);
    const days = Math.abs(diff) % 7;
    return { diff, weeks, days };
  }, [from, to]);

  return (
    <div className="flex flex-col gap-4">
      <Field label="Начальная дата">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Конечная дата">
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
      </Field>
      {res && (
        <>
          <ResultCard label="Разница" value={`${res.diff > 0 ? '+' : ''}${fmt(res.diff)} дн.`} />
          <ResultCard label="Или" value={`${res.weeks} нед. ${res.days} дн.`} />
        </>
      )}
    </div>
  );
}

/* ===== Скидка ===== */
function DiscountTool() {
  const [price, setPrice] = useLocalStorage('tool-disc-price', '1000');
  const [pct, setPct] = useLocalStorage('tool-disc-pct', '20');
  const p = parseFloat(price);
  const d = parseFloat(pct);
  const saved = p > 0 && d >= 0 ? (p * d) / 100 : null;
  return (
    <div className="flex flex-col gap-4">
      <Field label="Цена, ₽">
        <input type="number" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Скидка, %">
        <input type="number" inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} className={inputCls} />
      </Field>
      {saved !== null && (
        <>
          <ResultCard label="Итоговая цена" value={`${fmt(p - saved)} ₽`} />
          <ResultCard label="Экономия" value={`${fmt(saved)} ₽`} />
        </>
      )}
    </div>
  );
}

/* ===== Длина ===== */
const LENGTH_UNITS = { мм: 0.001, см: 0.01, м: 1, км: 1000, дюйм: 0.0254, фут: 0.3048, ярд: 0.9144, миля: 1609.344 };
function LengthTool() {
  const [val, setVal] = useLocalStorage('tool-len-val', '1');
  const [from, setFrom] = useLocalStorage<keyof typeof LENGTH_UNITS>('tool-len-from', 'м');
  const [to, setTo] = useLocalStorage<keyof typeof LENGTH_UNITS>('tool-len-to', 'фут');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : (n * LENGTH_UNITS[from]) / LENGTH_UNITS[to];
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={Object.keys(LENGTH_UNITS)} result={res}
    />
  );
}

/* ===== Масса ===== */
const MASS_UNITS = { мг: 1e-6, г: 0.001, кг: 1, т: 1000, унция: 0.0283495, фунт: 0.453592 };
function MassTool() {
  const [val, setVal] = useLocalStorage('tool-mass-val', '70');
  const [from, setFrom] = useLocalStorage<keyof typeof MASS_UNITS>('tool-mass-from', 'кг');
  const [to, setTo] = useLocalStorage<keyof typeof MASS_UNITS>('tool-mass-to', 'фунт');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : (n * MASS_UNITS[from]) / MASS_UNITS[to];
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={Object.keys(MASS_UNITS)} result={res}
    />
  );
}

/* ===== Система счисления ===== */
function RadixTool() {
  const [value, setValue] = useLocalStorage('tool-radix-val', '255');
  const [base, setBase] = useLocalStorage('tool-radix-base', '10');
  const b = parseInt(base);
  const parsed = parseInt(value, b);
  const valid = !isNaN(parsed) && new RegExp(`^[0-9a-zA-Z]+$`).test(value.trim()) && b >= 2 && b <= 36;

  return (
    <div className="flex flex-col gap-4">
      <Field label="Основание исходной системы (2–36)">
        <input type="number" min={2} max={36} value={base} onChange={(e) => setBase(e.target.value)} className={inputCls} />
      </Field>
      <Field label={`Число (в системе ${b || '?'})`}>
        <input type="text" value={value} onChange={(e) => setValue(e.target.value)} className={`${inputCls} font-mono`} />
      </Field>
      {valid ? (
        <div className="flex flex-col gap-3">
          <ResultCard label="Десятичная" value={parsed.toLocaleString('ru-RU')} />
          <ResultCard label="Двоичная" value={parsed.toString(2)} />
          <ResultCard label="Восьмеричная" value={parsed.toString(8)} />
          <ResultCard label="Шестнадцатеричная" value={parsed.toString(16).toUpperCase()} />
        </div>
      ) : (
        <p className="text-center text-sm text-red-400">Некорректное число для основания {base || '—'}</p>
      )}
    </div>
  );
}

/* ===== Скорость ===== */
const SPEED_UNITS = { 'м/с': 1, 'км/ч': 1 / 3.6, 'миль/ч': 0.44704, узел: 0.514444, 'фут/с': 0.3048 };
function SpeedTool() {
  const [val, setVal] = useLocalStorage('tool-speed-val', '100');
  const [from, setFrom] = useLocalStorage<keyof typeof SPEED_UNITS>('tool-speed-from', 'км/ч');
  const [to, setTo] = useLocalStorage<keyof typeof SPEED_UNITS>('tool-speed-to', 'м/с');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : (n * SPEED_UNITS[from]) / SPEED_UNITS[to];
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={Object.keys(SPEED_UNITS)} result={res}
    />
  );
}

/* ===== Температура ===== */
const TEMP_UNITS = ['°C', '°F', 'K'] as const;
type TempUnit = (typeof TEMP_UNITS)[number];
function toCelsius(v: number, u: TempUnit) {
  if (u === '°C') return v;
  if (u === '°F') return ((v - 32) * 5) / 9;
  return v - 273.15;
}
function fromCelsius(v: number, u: TempUnit) {
  if (u === '°C') return v;
  if (u === '°F') return (v * 9) / 5 + 32;
  return v + 273.15;
}
function TempTool() {
  const [val, setVal] = useLocalStorage('tool-temp-val', '25');
  const [from, setFrom] = useLocalStorage<TempUnit>('tool-temp-from', '°C');
  const [to, setTo] = useLocalStorage<TempUnit>('tool-temp-to', '°F');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : fromCelsius(toCelsius(n, from), to);
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={[...TEMP_UNITS]} result={res}
    />
  );
}

/* ===== Время ===== */
const TIME_UNITS = { мс: 0.001, с: 1, мин: 60, ч: 3600, день: 86400, неделя: 604800 };
function TimeTool() {
  const [val, setVal] = useLocalStorage('tool-time-val', '90');
  const [from, setFrom] = useLocalStorage<keyof typeof TIME_UNITS>('tool-time-from', 'мин');
  const [to, setTo] = useLocalStorage<keyof typeof TIME_UNITS>('tool-time-to', 'ч');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : (n * TIME_UNITS[from]) / TIME_UNITS[to];
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={Object.keys(TIME_UNITS)} result={res}
    />
  );
}

/* ===== Объем ===== */
const VOLUME_UNITS = { мл: 0.001, л: 1, 'м³': 1000, 'галлон (US)': 3.78541, 'пинта (US)': 0.473176, 'чашка': 0.236588 };
function VolumeTool() {
  const [val, setVal] = useLocalStorage('tool-vol-val', '1');
  const [from, setFrom] = useLocalStorage<keyof typeof VOLUME_UNITS>('tool-vol-from', 'л');
  const [to, setTo] = useLocalStorage<keyof typeof VOLUME_UNITS>('tool-vol-to', 'галлон (US)');
  const n = parseFloat(val);
  const res = isNaN(n) ? null : (n * VOLUME_UNITS[from]) / VOLUME_UNITS[to];
  return (
    <UnitConverter
      val={val} setVal={setVal} from={from} setFrom={setFrom as (v: string) => void}
      to={to} setTo={setTo as (v: string) => void} units={Object.keys(VOLUME_UNITS)} result={res}
    />
  );
}

/* ===== НДС ===== */
function VatTool() {
  const [amount, setAmount] = useLocalStorage('tool-vat-amount', '12000');
  const [rate, setRate] = useLocalStorage('tool-vat-rate', '20');
  const [included, setIncluded] = useLocalStorage('tool-vat-included', true);
  const a = parseFloat(amount);
  const r = parseFloat(rate);
  const valid = a > 0 && r >= 0;

  const vat = valid ? (included ? a - a / (1 + r / 100) : (a * r) / 100) : null;
  const net = valid ? (included ? a / (1 + r / 100) : a) : null;
  const gross = valid ? (included ? a : a * (1 + r / 100)) : null;

  return (
    <div className="flex flex-col gap-4">
      <Field label="Сумма, ₽">
        <input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Ставка НДС, %">
        <input type="number" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setIncluded(true)}
          className={`h-12 rounded-2xl text-sm font-semibold transition ${included ? 'bg-accent text-white' : 'bg-card text-subtext'}`}
        >
          НДС в сумме
        </button>
        <button
          onClick={() => setIncluded(false)}
          className={`h-12 rounded-2xl text-sm font-semibold transition ${!included ? 'bg-accent text-white' : 'bg-card text-subtext'}`}
        >
          Сверху
        </button>
      </div>
      {vat !== null && net !== null && gross !== null && (
        <>
          <ResultCard label="НДС" value={`${fmt(vat)} ₽`} />
          <ResultCard label="Без НДС" value={`${fmt(net)} ₽`} />
          <ResultCard label="Итого с НДС" value={`${fmt(gross)} ₽`} />
        </>
      )}
    </div>
  );
}

/* ===== Валюта ===== */
interface CurrencyRates {
  [code: string]: { name: string; rate: number };
}
function CurrencyTool() {
  const [amount, setAmount] = useLocalStorage('tool-cur-amount', '100');
  const [from, setFrom] = useLocalStorage('tool-cur-from', 'USD');
  const [to, setTo] = useLocalStorage('tool-cur-to', 'RUB');
  const [rates, setRates] = useLocalStorage<CurrencyRates>('tool-cur-rates', {
    RUB: { name: 'Рубль', rate: 1 },
    USD: { name: 'Доллар США', rate: 92 },
    EUR: { name: 'Евро', rate: 100 },
    CNY: { name: 'Юань', rate: 12.7 },
  });
  const [newCode, setNewCode] = useState('');
  const [newRate, setNewRate] = useState('');

  const n = parseFloat(amount);
  const fromRate = rates[from]?.rate;
  const toRate = rates[to]?.rate;
  const res = !isNaN(n) && fromRate && toRate ? (n * fromRate) / toRate : null;

  const addCurrency = () => {
    const code = newCode.trim().toUpperCase();
    const rate = parseFloat(newRate);
    if (!code || isNaN(rate) || rate <= 0) return;
    setRates((r) => ({ ...r, [code]: { name: code, rate } }));
    setNewCode('');
    setNewRate('');
  };

  return (
    <div className="flex flex-col gap-4">
      <Field label="Сумма">
        <input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
      </Field>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <Field label="Из">
          <select value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls}>
            {Object.keys(rates).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
        <button
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-accent transition active:scale-95"
          aria-label="Поменять валюты"
        >
          ⇄
        </button>
        <Field label="В">
          <select value={to} onChange={(e) => setTo(e.target.value)} className={inputCls}>
            {Object.keys(rates).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>
      {res !== null ? (
        <ResultCard label={`${n} ${from}`} value={`${fmt(res)} ${to}`} />
      ) : (
        <p className="text-center text-sm text-red-400">Проверьте сумму и курсы</p>
      )}

      <div className="rounded-2xl bg-card p-4">
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-subtext">
          Курс относительно рубля (руб. за единицу)
        </h3>
        <div className="mb-3 flex flex-col gap-1.5">
          {Object.entries(rates).map(([code, info]) => (
            <div key={code} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2 text-sm">
              <span className="font-medium text-white">{code}</span>
              <span className="font-mono text-subtext">{info.rate}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="Код (USD)"
            maxLength={5}
            className="h-11 w-28 rounded-xl bg-white/10 px-3 text-sm uppercase text-white placeholder:text-subtext/60 outline-none focus:ring-2 focus:ring-accent"
          />
          <input
            type="number"
            inputMode="decimal"
            value={newRate}
            onChange={(e) => setNewRate(e.target.value)}
            placeholder="Курс"
            className="h-11 flex-1 rounded-xl bg-white/10 px-3 text-sm text-white placeholder:text-subtext/60 outline-none focus:ring-2 focus:ring-accent"
          />
          <button
            onClick={addCurrency}
            className="h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition active:scale-95"
          >
            Добавить
          </button>
        </div>
        <p className="mt-2 text-xs text-subtext">Курсы задаются вручную и хранятся на устройстве.</p>
      </div>
    </div>
  );
}

/* ===== Инвестиции ===== */
function InvestTool() {
  const [initial, setInitial] = useLocalStorage('tool-inv-initial', '100000');
  const [monthly, setMonthly] = useLocalStorage('tool-inv-monthly', '5000');
  const [rate, setRate] = useLocalStorage('tool-inv-rate', '10');
  const [years, setYears] = useLocalStorage('tool-inv-years', '5');

  const P = parseFloat(initial);
  const M = parseFloat(monthly);
  const r = parseFloat(rate) / 100 / 12;
  const n = Math.round(parseFloat(years) * 12);

  const res = useMemo(() => {
    if (isNaN(P) || isNaN(M) || isNaN(r) || isNaN(n) || n <= 0) return null;
    let total = P;
    for (let i = 0; i < n; i++) {
      total = total * (1 + r) + M;
    }
    const invested = P + M * n;
    return { total, invested, profit: total - invested };
  }, [P, M, r, n]);

  return (
    <div className="flex flex-col gap-4">
      <Field label="Начальная сумма, ₽">
        <input type="number" inputMode="decimal" value={initial} onChange={(e) => setInitial(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Пополнение в месяц, ₽">
        <input type="number" inputMode="decimal" value={monthly} onChange={(e) => setMonthly(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Доходность, % в год">
        <input type="number" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Срок, лет">
        <input type="number" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} className={inputCls} />
      </Field>
      {res && (
        <>
          <ResultCard label="Итоговая сумма" value={`${fmt(res.total)} ₽`} />
          <ResultCard label="Вложено всего" value={`${fmt(res.invested)} ₽`} />
          <ResultCard label="Доход" value={`${fmt(res.profit)} ₽`} />
        </>
      )}
    </div>
  );
}

/* ===== Кредит ===== */
function LoanTool() {
  const [amount, setAmount] = useLocalStorage('tool-loan-amount', '1000000');
  const [rate, setRate] = useLocalStorage('tool-loan-rate', '18');
  const [years, setYears] = useLocalStorage('tool-loan-years', '5');

  const S = parseFloat(amount);
  const mr = parseFloat(rate) / 100 / 12;
  const n = Math.round(parseFloat(years) * 12);

  const res = useMemo(() => {
    if (isNaN(S) || isNaN(mr) || isNaN(n) || S <= 0 || n <= 0) return null;
    const payment = mr === 0 ? S / n : (S * (mr * Math.pow(1 + mr, n))) / (Math.pow(1 + mr, n) - 1);
    const total = payment * n;
    return { payment, total, interest: total - S };
  }, [S, mr, n]);

  return (
    <div className="flex flex-col gap-4">
      <Field label="Сумма кредита, ₽">
        <input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Ставка, % в год">
        <input type="number" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
      </Field>
      <Field label="Срок, лет">
        <input type="number" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} className={inputCls} />
      </Field>
      {res && (
        <>
          <ResultCard label="Платёж в месяц" value={`${fmt(res.payment)} ₽`} />
          <ResultCard label="Переплата" value={`${fmt(res.interest)} ₽`} />
          <ResultCard label="Всего выплат" value={`${fmt(res.total)} ₽`} />
        </>
      )}
    </div>
  );
}

/* ===== Общий конвертер ===== */
function UnitConverter({
  val, setVal, from, setFrom, to, setTo, units, result,
}: {
  val: string;
  setVal: (v: string) => void;
  from: string;
  setFrom: (v: string) => void;
  to: string;
  setTo: (v: string) => void;
  units: string[];
  result: number | null;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Значение">
        <input type="number" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} className={inputCls} />
      </Field>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <Field label="Из">
          <select value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls}>
            {units.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </Field>
        <button
          onClick={() => {
            const f = from;
            setFrom(to);
            setTo(f);
          }}
          className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-accent transition active:scale-95"
          aria-label="Поменять единицы"
        >
          ⇄
        </button>
        <Field label="В">
          <select value={to} onChange={(e) => setTo(e.target.value)} className={inputCls}>
            {units.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </Field>
      </div>
      <ResultCard label={result !== null ? `${val || 0} ${from} =` : 'Результат'} value={result !== null ? `${fmt(result)} ${to}` : '—'} />
    </div>
  );
}
