/**
 * A tiny, safe spreadsheet formula evaluator (no eval).
 * Supports: numbers, + - * / ( ), cell references (B2), and the functions
 * SUM, AVERAGE, MIN, MAX over ranges (B2:B5), single cells, or expressions.
 */
export type Ctx = {
  fixed: Record<string, string | number>;
  inputs: Record<string, string>;
};

const REF = /^([A-Z]{1,2})([0-9]{1,3})$/;
const FN = /(SUM|AVERAGE|MIN|MAX)\(([^()]*)\)/;
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

function colToNum(c: string): number {
  let n = 0;
  for (const ch of c) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

function numToCol(n: number): string {
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function expandRange(a: string, b: string): string[] {
  const m1 = REF.exec(a);
  const m2 = REF.exec(b);
  if (!m1 || !m2) throw new Error(`Bad range ${a}:${b}`);
  const c1 = colToNum(m1[1]);
  const c2 = colToNum(m2[1]);
  const r1 = Number(m1[2]);
  const r2 = Number(m2[2]);
  const [cs, ce] = [Math.min(c1, c2), Math.max(c1, c2)];
  const [rs, re] = [Math.min(r1, r2), Math.max(r1, r2)];
  if ((ce - cs + 1) * (re - rs + 1) > 200) throw new Error('Range is too large');
  const out: string[] = [];
  for (let c = cs; c <= ce; c++) for (let r = rs; r <= re; r++) out.push(numToCol(c) + r);
  return out;
}

function readCell(ref: string, ctx: Ctx, stack: string[]): number | 'text' | 'blank' {
  if (stack.includes(ref)) throw new Error(`Circular reference at ${ref}`);
  if (has(ctx.inputs, ref)) {
    const raw = ctx.inputs[ref].trim();
    if (raw === '') return 'blank';
    return evaluateInput(raw, ctx, [...stack, ref]);
  }
  if (has(ctx.fixed, ref)) {
    const v = ctx.fixed[ref];
    if (typeof v === 'number') return v;
    const t = String(v).trim();
    if (t === '') return 'blank';
    const n = Number(t.replace(/,/g, ''));
    return Number.isFinite(n) ? n : 'text';
  }
  return 'blank';
}

export function evaluateInput(raw: string, ctx: Ctx, stack: string[] = []): number {
  const s = raw.trim();
  if (s === '') throw new Error('The cell is empty');
  if (s[0] !== '=') {
    const n = Number(s.replace(/,/g, ''));
    if (!Number.isFinite(n)) throw new Error('Enter a number, or a formula that starts with =');
    return n;
  }
  return evalExpression(s.slice(1), ctx, stack);
}

function applyFunction(fn: string, argStr: string, ctx: Ctx, stack: string[]): number {
  const nums: number[] = [];
  for (const part of argStr.split(',')) {
    const arg = part.trim();
    if (!arg) continue;
    const range = /^([A-Z]{1,2}[0-9]{1,3}):([A-Z]{1,2}[0-9]{1,3})$/.exec(arg);
    if (range) {
      for (const ref of expandRange(range[1], range[2])) {
        const v = readCell(ref, ctx, stack);
        if (typeof v === 'number') nums.push(v);
      }
    } else {
      nums.push(evalExpression(arg, ctx, stack));
    }
  }
  if (nums.length === 0) {
    if (fn === 'SUM') return 0;
    throw new Error(`${fn} needs at least one number`);
  }
  switch (fn) {
    case 'SUM':
      return nums.reduce((a, b) => a + b, 0);
    case 'AVERAGE':
      return nums.reduce((a, b) => a + b, 0) / nums.length;
    case 'MIN':
      return Math.min(...nums);
    default:
      return Math.max(...nums);
  }
}

function evalExpression(expr: string, ctx: Ctx, stack: string[]): number {
  let e = expr.toUpperCase();
  let guard = 0;
  for (;;) {
    const m = FN.exec(e);
    if (!m) break;
    if (++guard > 50) throw new Error('Formula is too complex');
    const value = applyFunction(m[1], m[2], ctx, stack);
    e = e.slice(0, m.index) + `(${value})` + e.slice(m.index + m[0].length);
  }
  e = e.replace(/\b[A-Z]{1,2}[0-9]{1,3}\b/g, (ref) => {
    const v = readCell(ref, ctx, stack);
    if (v === 'text') throw new Error(`${ref} contains text, not a number`);
    return `(${v === 'blank' ? 0 : v})`;
  });
  return parseArithmetic(e);
}

function parseArithmetic(input: string): number {
  const src = input.trim();
  if (!src) throw new Error('The formula is empty');
  const tokens: string[] = [];
  const re = /\s*(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[()+\-*/])\s*/y;
  let pos = 0;
  while (pos < src.length) {
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m) throw new Error('The formula contains something that is not supported');
    tokens.push(m[1]);
    pos = re.lastIndex;
  }
  let i = 0;
  const peek = () => tokens[i];

  function expr(): number {
    let v = term();
    while (peek() === '+' || peek() === '-') {
      const op = tokens[i++];
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = factor();
    while (peek() === '*' || peek() === '/') {
      const op = tokens[i++];
      const r = factor();
      if (op === '/') {
        if (r === 0) throw new Error('Division by zero');
        v = v / r;
      } else v = v * r;
    }
    return v;
  }
  function factor(): number {
    const t = tokens[i++];
    if (t === undefined) throw new Error('The formula ended unexpectedly');
    if (t === '-') return -factor();
    if (t === '+') return factor();
    if (t === '(') {
      const v = expr();
      if (tokens[i++] !== ')') throw new Error('Missing a closing bracket');
      return v;
    }
    const n = Number(t);
    if (!Number.isFinite(n)) throw new Error(`Unexpected "${t}" in the formula`);
    return n;
  }

  const result = expr();
  if (i < tokens.length) throw new Error('Unexpected input in the formula');
  return result;
}
