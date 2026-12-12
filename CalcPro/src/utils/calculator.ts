// CalcPro key handling — pure, no React
import { AngleMode, closeParens, evaluate, isPlainNumber, numberToExpr, sanitizePaste } from './math';

export type KeyAction =
  | { type: 'digit'; value: string }
  | { type: 'dot' }
  | { type: 'op'; value: '+' | '−' | '×' | '÷' | '^' | 'mod' }
  | { type: 'postfix'; value: '%' | '!' | '^2' }
  | { type: 'operand'; value: string } // sin( √( π e ( 10^ e^
  | { type: 'paren' }
  | { type: 'rparen' }
  | { type: 'negate' }
  | { type: 'reciprocal' }
  | { type: 'delete' }
  | { type: 'clear' }
  | { type: 'equals' }
  | { type: 'load'; value: number }
  | { type: 'paste'; text: string };

export type CalcState = {
  expr: string;
  lastExpr: string;
  result: number | null;
  evaluated: boolean;
  error: string | null;
};

export const INITIAL_STATE: CalcState = { expr: '', lastExpr: '', result: null, evaluated: false, error: null };

const OPERAND_END = /[\d.)!%πe]$/;
const OP_END = /(?:[+−×÷^]|mod)$/;
const MULTI_DELETE = /(?:sin\(|cos\(|tan\(|log\(|ln\(|√\(|∛\(|mod)$/;
const count = (s: string, ch: string) => s.split(ch).length - 1;
const edit = (expr: string): CalcState => ({ ...INITIAL_STATE, expr });

export type ReduceResult = { next: CalcState; commit?: { expression: string; result: number } };

export function reduce(s: CalcState, a: KeyAction, angle: AngleMode): ReduceResult {
  const same: ReduceResult = { next: s.error ? { ...s, error: null } : s };
  const fresh = s.evaluated;
  let expr = s.expr;

  switch (a.type) {
    case 'digit': {
      if (fresh) expr = '';
      const num = expr.match(/[\d.]+$/)?.[0] ?? '';
      if (num.replace('.', '').length >= 15) return same;
      if (num === '0') expr = expr.slice(0, -1);
      else if (!num && OPERAND_END.test(expr)) expr += '×';
      return { next: edit(expr + a.value) };
    }
    case 'dot': {
      if (fresh) expr = '';
      const num = expr.match(/[\d.]+$/)?.[0] ?? '';
      if (num.includes('.')) return same;
      if (num) return { next: edit(expr + '.') };
      if (OPERAND_END.test(expr)) expr += '×';
      return { next: edit(expr + '0.') };
    }
    case 'op': {
      const minus = a.value === '−';
      if (!expr) return minus ? { next: edit('−') } : same;
      if (OP_END.test(expr)) {
        if (minus && /(?:[×÷^]|mod)$/.test(expr)) return { next: edit(expr + '−') };
        expr = expr.replace(/(?:[+−×÷^]|mod)+$/, '');
        if (!expr) return { next: edit(minus ? '−' : '') };
      }
      if (expr.endsWith('(')) return minus ? { next: edit(expr + '−') } : { next: edit(expr) };
      return { next: edit(expr + a.value) };
    }
    case 'postfix':
      return OPERAND_END.test(expr) ? { next: edit(expr + a.value) } : same;
    case 'operand': {
      if (fresh) expr = '';
      if (OPERAND_END.test(expr)) expr += '×';
      return { next: edit(expr + a.value) };
    }
    case 'paren': {
      if (fresh) expr = '';
      const open = count(expr, '(') - count(expr, ')');
      if (open > 0 && OPERAND_END.test(expr)) return { next: edit(expr + ')') };
      if (OPERAND_END.test(expr)) expr += '×';
      return { next: edit(expr + '(') };
    }
    case 'rparen': {
      const open = count(expr, '(') - count(expr, ')');
      return open > 0 && OPERAND_END.test(expr) ? { next: edit(expr + ')') } : same;
    }
    case 'negate': {
      let m: RegExpMatchArray | null;
      if (!expr) return { next: edit('(−') };
      if (expr.endsWith('(−')) return { next: edit(expr.slice(0, -2)) };
      if ((m = expr.match(/\(−([\d.]+|π|e)\)?$/))) return { next: edit(expr.slice(0, -m[0].length) + m[1]) };
      if ((m = expr.match(/^−([\d.]+|π|e)$/))) return { next: edit(m[1]) };
      if ((m = expr.match(/([\d.]+|π|e)$/))) return { next: edit(expr.slice(0, -m[1].length) + '(−' + m[1]) };
      if (OP_END.test(expr) || expr.endsWith('(')) return { next: edit(expr + '(−') };
      return same;
    }
    case 'reciprocal':
      if (!OPERAND_END.test(expr)) return same;
      return { next: edit(`1÷(${closeParens(expr)})`) };
    case 'delete': {
      if (s.error) return same;
      const m = expr.match(MULTI_DELETE);
      return { next: edit(m ? expr.slice(0, -m[0].length) : expr.slice(0, -1)) };
    }
    case 'clear':
      return { next: INITIAL_STATE };
    case 'equals': {
      if (!expr || fresh || isPlainNumber(expr)) return same;
      try {
        const result = evaluate(expr, angle);
        const expression = closeParens(expr);
        return {
          next: { expr: numberToExpr(result), lastExpr: expression, result, evaluated: true, error: null },
          commit: { expression, result },
        };
      } catch (e) {
        return { next: { ...s, error: e instanceof Error ? e.message : 'Error' } };
      }
    }
    case 'load':
      return { next: { ...INITIAL_STATE, expr: numberToExpr(a.value), result: a.value, evaluated: true } };
    case 'paste': {
      const clean = sanitizePaste(a.text);
      if (!clean) return same;
      if (fresh) expr = '';
      if (OPERAND_END.test(expr) && /^[\d.(πe√∛]/.test(clean)) expr += '×';
      return { next: edit(expr + clean) };
    }
  }
}