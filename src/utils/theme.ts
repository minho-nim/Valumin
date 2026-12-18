const preference = 'valumin:theme';
const system = matchMedia('(prefers-color-scheme: dark)');
export type Theme = 'system' | 'dark' | 'light';

export function readTheme(): Theme {
  try {
    const value = localStorage.getItem(preference);
    if (value === 'light' || value === 'dark') return value;
  } catch { /* 저장 권한이 없어도 기본 설정으로 실행 */ }
  return 'system';
}

export function applyTheme(value: Theme) {
  const dark = value === 'dark' || (value === 'system' && system.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#101915' : '#faf9f5');
}

export function saveTheme(value: Theme) {
  applyTheme(value);
  localStorage.setItem(preference, value);
}

applyTheme(readTheme());
system.addEventListener('change', () => applyTheme(readTheme()));
window.addEventListener('storage', e => {
  if (!e.key || e.key === preference) applyTheme(readTheme());
});
