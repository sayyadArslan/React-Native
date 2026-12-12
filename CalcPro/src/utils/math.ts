// CalcPro math engine — safe parser (no eval)
export type AngleMode = 'deg' | 'rad';

type FnName = 'sin' | 'cos' | 'tan' | 'log' | 'ln' | '√' | '∛';
type OpName = '+' | '−' | '×' | '÷' | '^' | 'mod';
type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; value: OpName }
  | { type: 'fn'; value: FnName }
  | { type: 'post'; value: '!' | '%' }
  | { type: 'lp' }
  | { type: 'rp' };
type Res = { value: number; percent: boolean };

const FUNCS: FnName[] = ['sin', 'cos', 'tan', 'log', 'ln', '√', '∛'];

export class CalcError extends Error {}

function tokenize(src: string): Token[] {
  const s = src.replace(/\s+/g, '').replace(/,/g, '');
  const out: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const raw = s.slice(i, j);
      if (raw === '.' || (raw.match(/\./g) || []).length > 1) throw new CalcError('Syntax error');
      out.push({ type: 'num', value: parseFloat(raw) });
      i = j;
      continue;
    }
    if (s.startsWith('mod', i)) {
      out.push({ type: 'op', value: 'mod' });
      i += 3;
      continue;
    }
    const fn = FUNCS.find((f) => s.startsWith(f, i));
    if (fn) {
      out.push({ type: 'fn', value: fn });
      i += fn.length;
      continue;
    }
    if (c === 'π') out.push({ type: 'num', value: Math.PI });
    else if (c === 'e') out.push({ type: 'num', value: Math.E });
    else if ('+−×÷^'.includes(c)) out.push({ type: 'op', value: c as OpName });
    else if (c === '-') out.push({ type: 'op', value: '−' });
    else if (c === '*') out.push({ type: 'op', value: '×' });
    else if (c === '/') out.push({ type: 'op', value: '÷' });
    else if (c === '!' || c === '%') out.push({ type: 'post', value: c });
    else if (c === '(') out.push({ type: 'lp' });
    else if (c === ')') out.push({ type: 'rp' });
    else throw new CalcError('Syntax error');
    i++;
  }
  return out;
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new CalcError('Math error');
  if (n > 170) throw new CalcError('Too large');
  let r = 1;
  for (let k = 2; k <= n; k++) r *= k;
  return r;
}

function applyFn(fn: FnName, x: number, angle: AngleMode): number {
  const rad = angle === 'deg' ? (x * Math.PI) / 180 : x;
  const clean = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
  switch (fn) {
    case 'sin':
      return clean(Math.sin(rad));
    case 'cos':
      return clean(Math.cos(rad));
    case 'tan':
      if (angle === 'deg' && Math.abs(x % 180) === 90) throw new CalcError('Math error');
      return clean(Math.tan(rad));
    case 'log':
      if (x <= 0) throw new CalcError('Math error');
      return Math.log10(x);
    case 'ln':
      if (x <= 0) throw new CalcError('Math error');
      return Math.log(x);
    case '√':
      if (x < 0) throw new CalcError('Math error');
      return Math.sqrt(x);
    case '∛':
      return Math.cbrt(x);
  }
}

class Parser {
  pos = 0;
  constructor(private t: Token[], private angle: AngleMode) {}

  private peek() {
    return this.t[this.pos];
  }

  parseExpression(): number {
    let left = this.parseTerm().value;
    for (;;) {
      const tk = this.peek();
      if (tk?.type !== 'op' || (tk.value !== '+' && tk.value !== '−')) break;
      this.pos++;
      const right = this.parseTerm();
      // 200 + 10%  →  200 + 20
      const r = right.percent ? left * right.value : right.value;
      left = tk.value === '+' ? left + r : left - r;
    }
    return left;
  }

  private parseTerm(): Res {
    const first = this.parseUnary();
    let value = first.value;
    let percent = first.percent;
    for (;;) {
      const tk = this.peek();
      if (tk?.type === 'op' && (tk.value === '×' || tk.value === '÷' || tk.value === 'mod')) {
        this.pos++;
        const r = this.parseUnary().value;
        if (tk.value === '×') value *= r;
        else {
          if (r === 0) throw new CalcError("Can't divide by 0");
          value = tk.value === '÷' ? value / r : value % r;
        }
        percent = false;
      } else if (tk && (tk.type === 'num' || tk.type === 'fn' || tk.type === 'lp')) {
        value *= this.parseUnary().value; // implicit multiply: 2π, 3(4)
        percent = false;
      } else break;
    }
    return { value, percent };
  }

  private parseUnary(): Res {
    const tk = this.peek();
    if (tk?.type === 'op' && (tk.value === '−' || tk.value === '+')) {
      this.pos++;
      const r = this.parseUnary();
      return { value: tk.value === '−' ? -r.value : r.value, percent: r.percent };
    }
    return this.parsePower();
  }

  private parsePower(): Res {
    const base = this.parsePostfix();
    const tk = this.peek();
    if (tk?.type === 'op' && tk.value === '^') {
      this.pos++;
      const exp = this.parseUnary();
      return { value: Math.pow(base.value, exp.value), percent: false };
    }
    return base;
  }

  private parsePostfix(): Res {
    let value = this.parsePrimary();
    let percent = false;
    for (let tk = this.peek(); tk?.type === 'post'; tk = this.peek()) {
      this.pos++;
      if (tk.value === '!') {
        value = factorial(value);
        percent = false;
      } else {
        value = value / 100;
        percent = true;
      }
    }
    return { value, percent };
  }

  private expectRp() {
    if (this.peek()?.type !== 'rp') throw new CalcError('Syntax error');
    this.pos++;
  }

  private parsePrimary(): number {
    const tk = this.t[this.pos++];
    if (!tk) throw new CalcError('Syntax error');
    if (tk.type === 'num') return tk.value;
    if (tk.type === 'lp') {
      const v = this.parseExpression();
      this.expectRp();
      return v;
    }
    if (tk.type === 'fn') {
      let arg: number;
      if (this.peek()?.type === 'lp') {
        this.pos++;
        arg = this.parseExpression();
        this.expectRp();
      } else arg = this.parseUnary().value;
      return applyFn(tk.value, arg, this.angle);
    }
    throw new CalcError('Syntax error');
  }
}

export function closeParens(expr: string): string {
  const open = expr.split('(').length - expr.split(')').length;
  return open > 0 ? expr + ')'.repeat(open) : expr;
}

export function evaluate(expr: string, angle: AngleMode): number {
  if (!expr.trim()) throw new CalcError('Syntax error');
  const tokens = tokenize(closeParens(expr));
  const p = new Parser(tokens, angle);
  const v = p.parseExpression();
  if (p.pos < tokens.length) throw new CalcError('Syntax error');
  if (!Number.isFinite(v)) throw new CalcError(Number.isNaN(v) ? 'Math error' : 'Too large');
  return parseFloat(v.toPrecision(14)); // 0.1 + 0.2 = 0.3
}

/** Live preview: ignores a trailing operator / open function. */
export function tryPreview(expr: string, angle: AngleMode): number | null {
  let s = expr;
  for (let k = 0; k < 8; k++) {
    const t = s.replace(/(?:mod|sin\(|cos\(|tan\(|log\(|ln\(|√\(|∛\(|[+−×÷^(.])$/, '');
    if (t === s) break;
    s = t;
  }
  if (!s) return null;
  try {
    return evaluate(s, angle);
  } catch {
    return null;
  }
}

export const isPlainNumber = (expr: string) => /^−?[\d.]*$/.test(expr);

const group = (int: string) => int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const trimZeros = (s: string) => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);

export function formatNumber(n: number, opts: { grouping: boolean; precision: number }): string {
  if (!Number.isFinite(n)) return 'Error';
  const abs = Math.abs(n);
  if (abs !== 0 && (abs >= 1e15 || abs < Math.pow(10, -opts.precision))) {
    const [m, e] = n.toExponential(Math.min(opts.precision, 9)).split('e');
    return `${trimZeros(m).replace('-', '−')}E${e.replace('+', '')}`;
  }
  let fixed = trimZeros(n.toFixed(opts.precision));
  if (Number(fixed) === 0) fixed = '0';
  const neg = fixed.startsWith('-');
  const [int, dec] = (neg ? fixed.slice(1) : fixed).split('.');
  return `${neg ? '−' : ''}${opts.grouping ? group(int) : int}${dec ? '.' + dec : ''}`;
}

/** Number → string usable inside an expression (never uses "e" notation). */
export function numberToExpr(n: number): string {
  const abs = Math.abs(n);
  let s: string;
  if (abs !== 0 && (abs >= 1e15 || abs < 1e-6)) {
    const [m, e] = n.toExponential().split('e');
    const exp = parseInt(e, 10);
    s = `${m}×10^${exp < 0 ? `(−${-exp})` : exp}`;
  } else s = String(n);
  return s.replace(/^-/, '−');
}

export function formatExpression(expr: string, grouping: boolean): string {
  if (!grouping) return expr;
  return expr.replace(/\d+(\.\d*)?/g, (m) => {
    const [i, d] = m.split('.');
    return group(i) + (d !== undefined ? '.' + d : '');
  });
}

export function sanitizePaste(text: string): string {
  return text
    .replace(/[,\s]/g, '')
    .replace(/\*/g, '×')
    .replace(/[xX]/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−')
    .replace(/[^0-9.+−×÷^%!()πe]/g, '');
}