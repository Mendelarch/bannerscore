import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
const COOKIE = 'bannerscore_teacher';
function sign(value: string) { return createHmac('sha256', process.env.TEACHER_SESSION_SECRET!).update(value).digest('hex'); }
export function makeTeacherToken() { const value = `${Date.now() + 8 * 60 * 60 * 1000}`; return `${value}.${sign(value)}`; }
export async function isTeacher() {
  const raw = (await cookies()).get(COOKIE)?.value; if (!raw) return false;
  const [expires, signature] = raw.split('.'); if (!expires || !signature || Number(expires) < Date.now()) return false;
  const expected = sign(expires); try { return timingSafeEqual(Buffer.from(signature), Buffer.from(expected)); } catch { return false; }
}
export { COOKIE };
