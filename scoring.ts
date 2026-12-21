export const criteria = [
  { key: 'js', label: 'JavaScript interactivity', max: 3 },
  { key: 'resp', label: 'Responsive web design', max: 3 },
  { key: 'web', label: 'Web development & programming', max: 3 },
  { key: 'ui', label: 'Interactive user interfaces', max: 3 },
  { key: 'icons', label: 'Icons, symbols & diagrams', max: 3 },
  { key: 'creative', label: 'Creativity & originality', max: 2 },
  { key: 'layout', label: 'Layout, colour & readability', max: 3 },
] as const;
export type ScoreKey = typeof criteria[number]['key'];
export function normalizeScore(input: any) {
  const scores: Record<ScoreKey, number> = {} as any;
  for (const c of criteria) { const n = Number(input?.scores?.[c.key]); scores[c.key] = Number.isFinite(n) ? Math.max(0, Math.min(c.max, Math.round(n))) : 0; }
  const is_banner = input?.is_banner === true;
  if (!is_banner) for (const k of Object.keys(scores) as ScoreKey[]) scores[k] = 0;
  return { is_banner, scores, total: Object.values(scores).reduce((a,b)=>a+b,0), strengths: String(input?.strengths || 'Keep developing your ideas.').slice(0,600), improve: String(input?.improve || 'Add more visible technical detail.').slice(0,600), comment: String(input?.comment || 'Keep up the effort.').slice(0,600) };
}
