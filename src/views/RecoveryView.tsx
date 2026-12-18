import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { validateAndParseBackup, type BackupData } from '../utils/backup';
import { restoreBackupData } from '../utils/storage';
import type { ReadResult } from '../utils/storedRecords';

type Failure = Exclude<ReadResult, {kind:'ready'}>;

export function RecoveryView({failure}: {failure: Failure}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{name:string; data:BackupData}>();
  const [reading, setReading] = useState(false);
  const [message, setMessage] = useState('');
  function download() {
    if (failure.kind !== 'damaged') return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(failure.snapshot, null, 2)], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Valumin-original-' + Date.now() + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    setMessage('다운로드 폴더에서 원본 파일을 확인하세요. 구매 정보와 메모가 포함될 수 있어요.');
  }
  async function select(file: File) {
    setReading(true);
    setMessage('');
    try {
      const {data,error} = validateAndParseBackup(await file.text());
      if (data) setPending({name:file.name, data});
      else setMessage(error || '다른 백업을 선택하세요.');
    } catch {
      setMessage('파일을 열지 못했어요. 기기에 저장된 백업을 다시 선택하세요.');
    } finally {
      setReading(false);
    }
  }
  return <main className="recovery">
    <div>Valumin</div>
    <h1 className="page-title">기록을 불러오지 못했어요</h1>
    <p>기존 기록을 보호하기 위해 저장을 멈췄어요. 브라우저 데이터를 지우지 마세요.</p>
    {failure.kind === 'unavailable' ?
      <p>브라우저의 사이트 데이터 저장 권한을 확인한 뒤 다시 시도해 주세요.</p> :
      <>
        <p>저장된 내용 일부를 읽을 수 없어요. 복원 전에 원본을 따로 보관하세요. 원본은 손상된 내용도 포함해 그대로 저장되며 앱에서 바로 복원할 수 없어요.</p>
        <button className="setting-link" onClick={download}><Download size={18}/>원본 파일 저장</button>
        {pending ? <section aria-live="polite">
          <h2 className="font-bold break-all">{pending.name}</h2>
          <p>소비 {pending.data.items.length}개 · 사용 {pending.data.usageRecords.length}건 · 결제 기간 {pending.data.billingPeriods.length}건</p>
          <p>현재 기록 전체가 이 백업으로 교체돼요. 백업 이후의 기록은 사라집니다.</p>
          <button className="primary-entry" onClick={() => {
            if (restoreBackupData(pending.data, failure.snapshot)) window.location.reload();
          }}>백업으로 교체하기</button>
          <button onClick={() => setPending(undefined)}>취소</button>
        </section> : <>
          <button className="setting-link" disabled={reading} onClick={() => input.current?.click()}>
            <Upload size={18}/>{reading ? '확인 중…' : '기존 백업 파일 선택'}
          </button>
          <input hidden ref={input} type="file" accept=".json,application/json" onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void select(file);
          }}/>
        </>}
        {message && <p role="status">{message}</p>}
      </>}
    {!pending && <button className="primary-entry" onClick={() => window.location.reload()}>다시 불러오기</button>}
  </main>;
}
