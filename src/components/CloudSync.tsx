import { RecordDiff } from './RecordDiff';
import { useState } from 'react';
import { cloudFile } from '../utils/cloud';
import { sameRecords, type BackupData, type CurrentData } from '../utils/backup';
import { exportBackupData } from '../utils/storage';

type Remote = { data: BackupData; tag: string };
export function CloudSync({current, restore, uploaded}: {uploaded: () => void; current: CurrentData; restore: (data: BackupData) => void}) {
  const [remote, setRemote] = useState<Remote | null>();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  function reset() {
    setRemote(undefined);
    setConfirm(false);
    setNotice('');
    setError('');
  }
  async function sync(form: HTMLFormElement) {
    const fields = new FormData(form);
    const value = (key: string) => String(fields.get(key) ?? '');
    const password = value('key');
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const file = cloudFile(value('folder'), value('account'), value('token'));
      if (password === value('token')) throw new Error('앱 비밀번호와 다른 백업 암호를 사용하세요.');
      if (confirm) {
        if (value('repeat') !== password) throw new Error('백업 암호를 다시 확인해 주세요.');
        const json = exportBackupData();
        if (!sameRecords(current, JSON.parse(json))) throw new Error('기록이 바뀌었어요. 새로고침 후 확인하세요.');
        await file.write(json, password, remote?.tag ?? null);
        reset();
        form.reset();
        uploaded();
        setNotice('암호화한 기록을 올렸어요.');
      } else {
        setRemote(await file.read(password));
      }
    } catch (e) {
      reset();
      setError(e instanceof Error && e.constructor === Error ? e.message : '주소와 인터넷 연결, 서버의 CORS 설정을 확인하세요.');
    } finally {
      setBusy(false);
    }
  }
  const equal = remote && sameRecords(current, {
    ...remote.data, settings: {...remote.data.settings, lastBackupDate:current.settings.lastBackupDate}
  });
  return <details className="cloud">
    <summary>클라우드 동기화</summary>
    <p>개인 WebDAV 폴더에 사진과 기록을 암호화해 옮겨요. 직접 실행할 때만 연결하며 두 기기의 기록을 합치지 않아요.</p>
    <form autoComplete="off" onSubmit={e => { e.preventDefault(); void sync(e.currentTarget); }}>
      <fieldset disabled={busy} onChange={reset}>
        <label>WebDAV 폴더 주소<input required name="folder" type="url" placeholder="https://…" /></label>
        <label>계정<input required name="account" autoCapitalize="none" /></label>
        <label>앱 비밀번호<input required name="token" type="password" autoComplete="off"/></label>
        <label>백업 암호<input required name="key" type="password" minLength={12} autoComplete="new-password" placeholder="별도 암호 12자 이상"/></label>
      </fieldset>
      <p>신뢰하는 서버만 사용하세요. 백업 암호는 서버에 보내지 않으며 잊으면 복구할 수 없어요.</p>
      {remote === undefined && <button className="setting-link" disabled={busy}>클라우드 기록 확인</button>}
      {remote === null && <p>폴더에 백업이 없어요. valumin.vault 파일을 새로 만들 수 있어요.</p>}
      {remote && <>
        <p>클라우드 · {new Date(remote.data.exportedAt).toLocaleString('ko-KR')}<br/>
          소비 {remote.data.items.length}개 · 사용 {remote.data.usageRecords.length}건<br/>
          이 기기 · 소비 {current.items.length}개 · 사용 {current.usageRecords.length}건</p>
        {equal ? <p>두 기록이 같아요.</p> : !confirm && <button type="button" className="setting-link"
          onClick={() => restore(remote.data)}>이 기기로 가져오기</button>}
        {!remote.tag && <p>서버가 파일 버전(ETag)을 제공하지 않아 가져오기만 가능해요.</p>}
      </>}
      {remote !== undefined && !equal && (!remote || remote.tag) && current.items.length > 0 &&
        (confirm ? <>
          <p>{remote ? '클라우드의 기존 기록을 이 기기 기록으로 교체합니다.' : '새 백업에 사용할 암호를 다시 입력하세요.'}</p>
          {remote && <RecordDiff from={remote.data} to={current} destination="클라우드"/>}
          <label>백업 암호 확인<input name="repeat" type="password" required autoComplete="new-password"/></label>
          <button className="primary-entry" disabled={busy}>확인하고 올리기</button>
          <button className="setting-link" type="button" disabled={busy} onClick={reset}>취소</button>
        </> : <button type="button" className="setting-link" onClick={() => setConfirm(true)}>이 기기 기록 올리기</button>)}
      {busy && <p role="status">처리 중…</p>}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  </details>;
}
