import { cookies } from 'next/headers';
import { LANG_COOKIE_NAME, normalizeLang, type Lang } from './index';

export async function getServerLang(): Promise<Lang> {
  const store = await cookies();
  return normalizeLang(store.get(LANG_COOKIE_NAME)?.value);
}
