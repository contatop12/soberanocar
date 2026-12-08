/**
 * Template HTML mínimo e seguro: tudo que é interpolado é escapado,
 * a não ser que venha de outro `html\`\`` ou de `raw()`.
 */
const RAW = Symbol('raw');

export interface Raw {
  readonly [RAW]: true;
  readonly value: string;
}

export const raw = (value: string): Raw => ({ [RAW]: true, value });

const isRaw = (v: unknown): v is Raw => typeof v === 'object' && v !== null && RAW in v;

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ESC[c]!);

function render(v: unknown): string {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (Array.isArray(v)) return v.map(render).join('');
  if (isRaw(v)) return v.value;
  return esc(String(v));
}

export function html(strings: TemplateStringsArray, ...values: unknown[]): Raw {
  let out = strings[0] ?? '';
  values.forEach((v, i) => {
    out += render(v) + (strings[i + 1] ?? '');
  });
  return raw(out);
}

export const toString = (v: Raw): string => v.value;

/** JSON seguro para <script type="application/ld+json"> */
export const jsonScript = (data: unknown): Raw =>
  raw(JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026'));
