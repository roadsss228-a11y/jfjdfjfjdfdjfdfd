import { useState } from 'react';
import { ChevronLeft, ChevronRight, History, Trash2, X } from 'lucide-react';
import { useLocalStorage } from '@/lib/storage';

interface HistoryItem {
  expr: string;
  result: string;
}

const toNumber = (s: string) => {
  const n = parseFloat(s.replace(',', '.'));
  return isNaN(n) ? 0 : n;
};

const toFixed = (n: number) => {
  if (!isFinite(n)) return 'Ошибка';
  return String(parseFloat(n.toFixed(10)));
};

export default function CalcTab() {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [angleMode, setAngleMode] = useLocalStorage<'DEG' | 'RAD'>('calc-angle-mode', 'DEG');
  const [sciOpen, setSciOpen] = useLocalStorage<boolean>('calc-sci-open', false);
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('calc-history', []);
  const [historyOpen, setHistoryOpen] = useState(false);

  const push = (token: string) => setExpr((e) => e + token);

  const equals = () => {
    if (!expr.trim()) return;
    const r = evaluateExpr(expr, angleMode);
    setResult(r);
    setHistory((h) => [{ expr, result: r }, ...h].slice(0, 50));
  };

  const clearAll = () => {
    setExpr('');
    setResult('0');
  };

  const backspace = () => setExpr((e) => e.slice(0, -1));

  const applyFn = (fn: (x: number) => number, label: string) => {
    if (!expr.trim()) return;
    const r = evaluateExpr(expr, angleMode);
    if (r === 'Ошибка') {
      setResult(r);
      return;
    }
    const val = fn(toNumber(r));
    if (!isFinite(val) || isNaN(val)) {
      setResult('Не определено');
      return;
    }
    const out = toFixed(val);
    setExpr(`${label}(${expr})`);
    setResult(out);
  };

  const insertResult = () => {
    if (result !== 'Ошибка' && result !== 'Не определено') push(result);
  };

  const applyOp = (op: string) => {
    // завершённое вычисление становится началом нового выражения
    if (expr === '' && result !== '0' && result !== 'Ошибка' && result !== 'Не определено') {
      setExpr(result + op);
      return;
    }
    push(op);
  };

  return (
    <div className="flex flex-1 flex-col gap-3">
      <button
        onClick={() => setSciOpen(!sciOpen)}
        className={`flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition ${
          sciOpen ? 'bg-accent text-white' : 'bg-card text-subtext'
        }`}
      >
        <span className="font-serif italic">fx</span>
        Инженерный режим
      </button>

      {sciOpen && (
        <div className="grid grid-cols-5 gap-1.5 rounded-2xl bg-card p-2">
          <SciKey label="sin" onClick={() => applyFn(toSin(angleMode), 'sin')} />
          <SciKey label="cos" onClick={() => applyFn(toCos(angleMode), 'cos')} />
          <SciKey label="tan" onClick={() => applyFn(toTan(angleMode), 'tan')} />
          <SciKey label="cot" onClick={() => applyFn(toCot(angleMode), 'cot')} />
          <SciKey label="π" onClick={() => push('π')} />
          <SciKey label="x²" onClick={() => applyFn((x) => x * x, 'sq')} />
          <SciKey label="x³" onClick={() => applyFn((x) => x * x * x, 'cube')} />
          <SciKey label="xʸ" onClick={() => push('^')} />
          <SciKey label="10ˣ" onClick={() => applyFn((x) => Math.pow(10, x), '10^')} />
          <SciKey label="√x" onClick={() => applyFn((x) => Math.sqrt(x), '√')} />
        </div>
      )}

      <div className="flex min-h-[110px] flex-col justify-end rounded-2xl bg-card px-5 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => setHistoryOpen(true)}
            className="rounded-full p-1.5 text-subtext transition hover:text-white"
            aria-label="История вычислений"
          >
            <History size={20} />
          </button>
          <span className="text-xs font-semibold text-accent">{angleMode}</span>
        </div>
        <div className="mt-1 min-h-[28px] break-all font-mono text-lg text-subtext">{expr || '\u00A0'}</div>
        <div className="break-all font-mono text-4xl font-bold text-white">{result}</div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <CalcKey label="C" kind="fn" onClick={clearAll} />
        <CalcKey label="⌫" kind="fn" onClick={backspace} />
        <CalcKey label="(" kind="fn" onClick={() => push('(')} />
        <CalcKey label=")" kind="fn" onClick={() => push(')')} />

        <CalcKey label="7" onClick={() => push('7')} />
        <CalcKey label="8" onClick={() => push('8')} />
        <CalcKey label="9" onClick={() => push('9')} />
        <CalcKey label="÷" kind="op" onClick={() => applyOp('/')} />

        <CalcKey label="4" onClick={() => push('4')} />
        <CalcKey label="5" onClick={() => push('5')} />
        <CalcKey label="6" onClick={() => push('6')} />
        <CalcKey label="×" kind="op" onClick={() => applyOp('*')} />

        <CalcKey label="1" onClick={() => push('1')} />
        <CalcKey label="2" onClick={() => push('2')} />
        <CalcKey label="3" onClick={() => push('3')} />
        <CalcKey label="−" kind="op" onClick={() => applyOp('-')} />

        <CalcKey label="±" kind="fn" onClick={() => applyOp('*(-1)')} />
        <CalcKey label="0" onClick={() => push('0')} />
        <CalcKey label="," onClick={() => push('.')} />
        <CalcKey label="+" kind="op" onClick={() => applyOp('+')} />

        <CalcKey label="%" kind="fn" onClick={() => applyOp('%')} />
        <CalcKey label="ANS" kind="fn" onClick={insertResult} />
        <CalcKey label="=" kind="eq" onClick={equals} wide />
      </div>

      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={() => setHistoryOpen(false)}>
          <div
            className="flex max-h-[75vh] w-full max-w-[480px] flex-col rounded-t-3xl bg-card p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">История</h3>
              <div className="flex items-center gap-1">
                {history.length > 0 && (
                  <button
                    onClick={() => setHistory([])}
                    className="rounded-full p-2 text-subtext hover:text-red-400"
                    aria-label="Очистить историю"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
                <button
                  onClick={() => setHistoryOpen(false)}
                  className="rounded-full p-2 text-subtext hover:bg-white/5"
                  aria-label="Закрыть"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            {history.length === 0 ? (
              <p className="py-8 text-center text-sm text-subtext">История пуста</p>
            ) : (
              <div className="flex flex-col gap-2 overflow-y-auto">
                {history.map((h, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setExpr(h.expr);
                      setResult(h.result);
                      setHistoryOpen(false);
                    }}
                    className="rounded-xl bg-white/5 px-4 py-3 text-right active:bg-white/10"
                  >
                    <div className="break-all font-mono text-xs text-subtext">{h.expr} =</div>
                    <div className="break-all font-mono text-lg font-semibold text-white">{h.result}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SciKey({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="h-11 rounded-xl bg-card2 text-sm font-semibold text-accent2 transition active:scale-95"
    >
      {label}
    </button>
  );
}

function CalcKey({
  label,
  onClick,
  kind = 'num',
  wide,
}: {
  label: string;
  onClick: () => void;
  kind?: 'num' | 'op' | 'fn' | 'eq';
  wide?: boolean;
}) {
  const styles = {
    num: 'bg-card2 text-white',
    op: 'bg-card2 text-accent',
    fn: 'bg-card text-subtext',
    eq: 'bg-accent text-white shadow-lg shadow-accent/25',
  }[kind];
  return (
    <button
      onClick={onClick}
      className={`flex h-14 items-center justify-center rounded-2xl text-xl font-semibold transition active:scale-95 ${styles} ${
        wide ? 'col-span-2' : ''
      }`}
    >
      {label}
    </button>
  );
}

/* ===== Вычисление выражений ===== */

function toSin(mode: 'DEG' | 'RAD') {
  return (x: number) => (mode === 'DEG' ? Math.sin((x * Math.PI) / 180) : Math.sin(x));
}
function toCos(mode: 'DEG' | 'RAD') {
  return (x: number) => (mode === 'DEG' ? Math.cos((x * Math.PI) / 180) : Math.cos(x));
}
function toTan(mode: 'DEG' | 'RAD') {
  return (x: number) => {
    const r = mode === 'DEG' ? (x * Math.PI) / 180 : x;
    if (Math.abs(Math.cos(r)) < 1e-12) return NaN; // tan(90°) не определён
    return Math.tan(r);
  };
}
function toCot(mode: 'DEG' | 'RAD') {
  return (x: number) => {
    const r = mode === 'DEG' ? (x * Math.PI) / 180 : x;
    if (Math.abs(Math.sin(r)) < 1e-12) return NaN; // cot(0°) не определён
    return Math.cos(r) / Math.sin(r);
  };
}

/**
 * Рекурсивный спуск: expr -> term (+|-) term
 * term -> factor (*|/|%) factor
 * factor -> unary (^) unary
 * unary -> -unary | base
 * base -> number | π | ( expr ) | fn( expr )
 */
export function evaluateExpr(input: string, angleMode: 'DEG' | 'RAD'): string {
  try {
    const src = input.replace(/\s+/g, '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (!src) return '0';
    const parser = new Parser(src, angleMode);
    const val = parser.parseExpr();
    parser.expectEnd();
    if (isNaN(val)) return 'Не определено';
    if (!isFinite(val)) return 'Ошибка';
    return String(parseFloat(val.toFixed(10)));
  } catch {
    return 'Ошибка';
  }
}

class Parser {
  private pos = 0;
  constructor(private src: string, private angleMode: 'DEG' | 'RAD') {}

  parseExpr(): number {
    let val = this.parseTerm();
    for (;;) {
      const c = this.peek();
      if (c === '+') {
        this.pos++;
        val += this.parseTerm();
      } else if (c === '-') {
        this.pos++;
        val -= this.parseTerm();
      } else {
        return val;
      }
    }
  }

  private parseTerm(): number {
    let val = this.parseFactor();
    for (;;) {
      const c = this.peek();
      if (c === '*') {
        this.pos++;
        val *= this.parseFactor();
      } else if (c === '/') {
        this.pos++;
        val /= this.parseFactor();
      } else if (c === '%') {
        this.pos++;
        val = (val * this.parseFactor()) / 100;
      } else {
        return val;
      }
    }
  }

  private parseFactor(): number {
    const base = this.parseUnary();
    if (this.peek() === '^') {
      this.pos++;
      return Math.pow(base, this.parseFactor());
    }
    return base;
  }

  private parseUnary(): number {
    if (this.peek() === '-') {
      this.pos++;
      return -this.parseUnary();
    }
    if (this.peek() === '+') {
      this.pos++;
      return this.parseUnary();
    }
    return this.parseBase();
  }

  private parseBase(): number {
    // функции
    const fnMatch = /^(sq|cube|√|sin|cos|tan|cot|10\^)/.exec(this.src.slice(this.pos));
    if (fnMatch) {
      const name = fnMatch[0];
      this.pos += name.length;
      const arg = this.parseParen();
      let r: number;
      switch (name) {
        case 'sq':
          r = arg * arg;
          break;
        case 'cube':
          r = arg * arg * arg;
          break;
        case '√':
          r = Math.sqrt(arg);
          break;
        case 'sin':
          r = toSin(this.angleMode)(arg);
          break;
        case 'cos':
          r = toCos(this.angleMode)(arg);
          break;
        case 'tan':
          r = toTan(this.angleMode)(arg);
          break;
        case 'cot':
          r = toCot(this.angleMode)(arg);
          break;
        case '10^':
          r = Math.pow(10, arg);
          break;
        default:
          throw new Error('unknown fn');
      }
      if (isNaN(r)) throw new Error('not defined');
      return r;
    }

    if (this.peek() === '(') return this.parseParen();

    if (this.src.startsWith('π', this.pos)) {
      this.pos += 1;
      return Math.PI;
    }

    const numMatch = /^\d*\.?\d+/.exec(this.src.slice(this.pos));
    if (numMatch) {
      this.pos += numMatch[0].length;
      return parseFloat(numMatch[0]);
    }

    throw new Error(`unexpected at ${this.pos}`);
  }

  private parseParen(): number {
    this.expect('(');
    const val = this.parseExpr();
    this.expect(')');
    return val;
  }

  private peek(): string {
    return this.src[this.pos] ?? '';
  }

  private expect(ch: string) {
    if (this.src[this.pos] !== ch) throw new Error(`expected ${ch} at ${this.pos}`);
    this.pos++;
  }

  expectEnd() {
    if (this.pos < this.src.length) throw new Error(`unexpected trailing at ${this.pos}`);
  }
}
