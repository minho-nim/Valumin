import { validateAndParseBackup } from './backup.ts';

const encoder = new TextEncoder();
const prefix = 'Valumin-1.';
const limit = 16 * 1024 * 1024;

function encode(bytes: Uint8Array) {
  let raw = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(raw);
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'}, base,
    {name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt']
  );
}

export async function seal(json: string, password: string) {
  if (!validateAndParseBackup(json).data) throw new Error('저장할 기록을 확인해 주세요.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const data = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, encoder.encode(json));
  const result = prefix + encode(salt) + encode(iv) + encode(new Uint8Array(data));
  if (result.length > limit) throw new Error('기록이 너무 커요. 파일로 백업해 주세요.');
  return result;
}

export async function unseal(body: string, password: string) {
  if (!body.startsWith(prefix) || body.length > limit) throw new Error('지원하지 않는 클라우드 파일이에요.');
  const text = body.slice(prefix.length);
  const decode = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  try {
    const key = await derive(password, decode(text.slice(0,24)));
    const iv = decode(text.slice(24,40));
    const data = await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, decode(text.slice(40)));
    const parsed = validateAndParseBackup(new TextDecoder().decode(data));
    if (parsed.data) return parsed.data;
  } catch { /* 암호 오류와 파일 손상은 구별하지 않는다. */ }
  throw new Error('백업 암호가 다르거나 파일이 손상됐어요.');
}

export function cloudFile(folder: string, user: string, token: string) {
  let url: URL;
  try { url = new URL(folder); } catch { throw new Error('폴더 주소를 확인해 주세요.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('계정과 쿼리를 제외한 HTTPS 폴더 주소를 입력해 주세요.');
  }
  url.pathname = url.pathname.replace(/\/*$/, '/valumin.vault');
  if (!user.trim() || user.includes(':') || !token) throw new Error('계정과 앱 비밀번호를 확인해 주세요.');
  const authorization = 'Basic ' + encode(encoder.encode(user.trim() + ':' + token));
  async function request(body?: string, etag?: string) {
    const headers = new Headers({authorization});
    if (body) {
      if (etag && !/^"[^"]+"$/.test(etag)) throw new Error('서버에서 파일 버전을 확인할 수 없어요.');
      headers.set(etag ? 'If-Match' : 'If-None-Match', etag || '*');
    }
    const response = await fetch(url, {
      method:body ? 'PUT' : 'GET', headers, body, cache:'no-store', credentials:'omit',
      redirect:'error', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(20000)
    });
    if (response.status === 412) throw new Error('다른 기기에서 파일이 바뀌었어요. 다시 확인해 주세요.');
    if ([401,403].includes(response.status)) throw new Error('계정과 폴더 권한을 확인해 주세요.');
    if (!body && response.status === 404) return null;
    if (!response.ok || response.status === 206) throw new Error('저장소 요청 실패 (' + response.status + ')');
    return response;
  }
  return {
    async read(password: string) {
      const response = await request();
      if (!response) return null;
      if (Number(response.headers.get('content-length')) > limit) throw new Error('파일이 너무 커요.');
      const data = await unseal(await response.text(), password);
      const tag = response.headers.get('etag') || '';
      return {data, tag:/^"[^"]+"$/.test(tag) ? tag : ''};
    },
    async write(json: string, password: string, tag: string | null) {
      if (tag === '') throw new Error('버전을 알 수 없어 덮어쓸 수 없어요.');
      await request(await seal(json, password), tag ?? undefined);
    }
  };
}
