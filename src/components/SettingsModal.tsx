import { RecordDiff } from './RecordDiff';
import { CloudSync } from './CloudSync';
import { readTheme, applyTheme, saveTheme, type Theme } from '../utils/theme';
import { useEffect, useState, useRef } from 'react';
import { X, Download, Upload, ArrowRight, Smartphone } from 'lucide-react';
import { Sheet } from './Sheet';
import {
  dataFootprint, markBackup, exportBackupData, restoreBackupData, clearAllData,
  isDemoMode, demoPageUrl, personalPageUrl,
} from '../utils/storage';
import { validateAndParseBackup, sameRecords, type BackupData, type CurrentData } from '../utils/backup';
import { getTodayDateString } from '../utils/calculator';

interface SettingsModalProps {
  current: CurrentData;
  initialFile?: File;
  isOpen: boolean;
  onClose: () => void;
  onDataChanged: () => void;
  showToast: (title: string, desc?: string, type?: 'success' | 'info' | 'warning') => void;
}

export function SettingsModal(props: SettingsModalProps) {
  return props.isOpen ? <SettingsContent {...props}/> : null;
}

function SettingsContent({current, initialFile, onClose, onDataChanged, showToast}: SettingsModalProps) {
  const [footprint, setFootprint] = useState(dataFootprint);
  const stamp = (date: string | null) => date && Number.isFinite(Date.parse(date))
    ? new Date(date).toLocaleString('ko-KR') : '기록 없음';
  const itemCount = current.items.length;
  const recordCount = current.usageRecords.length;
  const periodCount = current.billingPeriods.length;
  const [fileName, setFileName] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<BackupData | 'clear' | null>(null);
  const [reading, setReading] = useState(!!initialFile);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const hasData = itemCount + recordCount + periodCount > 0;

  const changed = '다른 탭에서 기록이 바뀌었어요. 새로고침한 뒤 다시 확인해 주세요.';
  useEffect(() => {
    if (initialFile) void readBackup(initialFile);
  }, [initialFile]);

  function download() {
    setError('');
    setNotice('');
    try {
      const json = exportBackupData();
      const check = validateAndParseBackup(json);
      if (!check.data || !sameRecords(current, check.data)) {
        setError(changed);
        return;
      }
      const url = URL.createObjectURL(new Blob([json], { type:'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `Valumin-backup-${getTodayDateString()}.json`;
      document.body.appendChild(link);
      link.click();
      setFootprint(markBackup('file'));
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setNotice('다운로드에서 백업 파일을 확인해 주세요.');
    } catch {
      setError('백업을 만들지 못했어요. 저장 권한과 기기 여유 공간을 확인해 주세요.');
    }
  }

  async function readBackup(file: File) {
    setError('');
    setNotice('');
    setReading(true);
    try {
      const parsed = validateAndParseBackup(await file.text());
      if (!parsed.success || !parsed.data) {
        setError(parsed.error ?? '다른 백업 파일을 선택해 주세요.');
        return;
      }
      setFileName(file.name);
      setPending(parsed.data);
    } catch {
      setError('파일을 읽지 못했어요. 기기에 저장된 파일을 다시 선택해 주세요.');
    } finally {
      setReading(false);
    }
  }

  function confirm() {
    if (!pending) return;
    try {
      if (!sameRecords(current, JSON.parse(exportBackupData()))) {
        setError(changed);
        return;
      }
    } catch {
      setError('기록을 읽지 못해 작업을 중단했어요. 새로고침한 뒤 다시 확인해 주세요.');
      return;
    }
    const clear = pending === 'clear';
    if (!(clear ? clearAllData() : restoreBackupData(pending))) return;
    onDataChanged();
    onClose();
    showToast(clear ? '이 브라우저의 기록을 삭제했어요.' : '백업을 복원했어요.');
  }

  const heading = pending === 'clear' ? '모든 기록 삭제' : pending ? '백업 복원 확인' : '설정';
  const cancel = () => { if (initialFile) return onClose(); setPending(null); setNotice(''); setError(''); };
  return <Sheet key={heading} className="settings-sheet" titleId="settings-heading" onClose={pending ? cancel : onClose}>
    <div className="settings-title">
      <h2 id="settings-heading" tabIndex={-1}>{heading}</h2>
      <button aria-label="닫기" onClick={pending ? cancel : onClose}><X size={20}/></button>
    </div>
    <div className="settings-body">
      {pending ? <>
        {pending === 'clear' ? <p>소비 {itemCount}개와 사용 기록 {recordCount}건, 결제 기간 {periodCount}건을 삭제합니다. 백업이 없으면 되돌릴 수 없어요.</p> :
          <>
            <h3 className="break-all">{fileName}</h3>
            {pending.exportedAt && <p>백업 시각 · {new Date(pending.exportedAt).toLocaleString('ko-KR')}</p>}
            <p>{hasData ? '기존 기록을 백업 내용으로 교체해요. 두 기록은 합쳐지지 않아요.' : '이 브라우저에 아래 기록을 불러와요.'}</p>
            <RecordDiff from={current} to={pending} destination="이 기기"/>
            <table>
              <caption className="sr-only">복원 전후 기록 수</caption>
              <thead><tr><th>항목</th><th>현재</th><th>복원 후</th></tr></thead>
              <tbody>
                <tr><th>내 소비</th><td>{itemCount}개</td><td>{pending.items.length}개</td></tr>
                <tr><th>사용 기록</th><td>{recordCount}건</td><td>{pending.usageRecords.length}건</td></tr>
                <tr><th>결제 기간</th><td>{periodCount}건</td><td>{pending.billingPeriods.length}건</td></tr>
                <tr><th>종료 정산</th><td>{current.items.filter(i => i.settlement).length}건</td><td>{pending.items.filter(i => i.settlement).length}건</td></tr>
                <tr><th>제품 사진</th><td>{current.items.filter(i => i.photo).length}장</td><td>{pending.items.filter(i => i.photo).length}장</td></tr>
              </tbody>
            </table>
          </>}
        {hasData && !isDemoMode && <button className="setting-link" onClick={download}><Download size={18}/>현재 기록 먼저 백업하기</button>}
        <div className="confirm-actions">
          <button onClick={cancel}>취소</button>
          <button className={pending === 'clear' ? 'erase' : 'primary-entry'} onClick={confirm}>
            {pending === 'clear' ? '영구 삭제' : '데이터 복원하기'}
          </button>
        </div>
      </> : <>
        <h3>{isDemoMode ? '샘플 체험 중' : '이 브라우저에 저장된 기록'}</h3>
        <p className="record-count">소비 {itemCount}개 · 사용 {recordCount}건 · 결제 기간 {periodCount}건</p>
        {isDemoMode ? <>
          <p>샘플은 새로고침하면 초기화돼요. 내 기록은 그대로 유지됩니다.</p>
          <a href={personalPageUrl} className="setting-link">내 소비 시작하기 <ArrowRight size={16}/></a>
        </> : <>
          {footprint && <div className="backup-stats">
            <p>기록 용량 {footprint.bytes < 1048576 ? Math.ceil(footprint.bytes / 1024) + ' KB' :
              (footprint.bytes / 1048576).toFixed(2) + ' MB'} · 사진 {current.items.filter(item => item.photo).length}장</p>
            <p>마지막 백업 파일 생성 · {stamp(footprint.file)}<br/>
              마지막 클라우드 업로드 · {stamp(footprint.cloud)}</p>
          </div>}
          <p>다른 기기와 자동으로 동기화되지 않아요. 브라우저 데이터를 지우거나 기기를 바꾸기 전에 백업하세요.</p>
          <button className="setting-link" disabled={!hasData || reading} onClick={download}><Download size={18}/>백업 파일 저장</button>
          <button className="setting-link" disabled={reading} onClick={() => fileInput.current?.click()}>
            <Upload size={18}/>{reading ? '파일 확인 중…' : '백업 파일로 복원'}
          </button>
          <input type="file" ref={fileInput} accept=".json,application/json" hidden onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void readBackup(file);
          }}/>
        </>}
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        {!isDemoMode && <CloudSync uploaded={() => setFootprint(markBackup('cloud'))} current={current} restore={data => {
          setFileName('클라우드 · valumin.vault');
          setNotice('');
          setError('');
          setPending(data);
        }}/>}
        <label className="appearance">화면 모드
          <select defaultValue={readTheme()} onChange={e => {
            try { (isDemoMode ? applyTheme : saveTheme)(e.target.value as Theme); }
            catch { setError('화면 모드를 이 기기에 저장하지 못했어요.'); }
          }}>
            <option value="system">기기 설정</option>
            <option value="light">라이트</option>
            <option value="dark">다크</option>
          </select>
        </label>
        <h3>사용 안내</h3>
        {!isDemoMode && <button className="setting-link" onClick={() => {
          onClose();
          window.dispatchEvent(new Event('worthit:show-install-guide'));
        }}><Smartphone size={18}/>홈 화면에 추가</button>}
        <details><summary>사용 단가는 어떻게 계산하나요?</summary>
          <p>구매 금액을 누적 사용량으로 나눠요. 예를 들어 12만 원짜리 헤드폰을 40번 쓰면 한 번에 3,000원이에요. 자동 계산은 구매일을 포함해 지난 일수를 사용해요. 중고로 판매하면 판매금을 빼고 종료일까지 계산해요.</p>
          <p>구독의 전체 단가는 결제한 금액의 합계를 누적 사용량으로 나눠요. 분석의 구독 점검에서는 이번 결제 기간에 남긴 기록만 사용해요.</p>
        </details>
        <details><summary>기기를 바꾸면 어떻게 옮기나요?</summary>
          <p>기존 기기에서 백업 파일을 저장한 뒤 새 기기로 옮기세요. 새 기기의 첫 화면이나 설정에서 ‘백업 파일로 복원’을 누르고 JSON 파일을 선택하세요.</p>
          <p>백업에는 사진, 구매 금액과 메모가 포함돼요. 암호화되지 않은 파일이므로 안전한 곳에 보관하세요.</p>
        </details>
        <details><summary>개인정보와 기록은 어떻게 관리하나요?</summary>
          <p>제품명, 구매 금액, 메모, 사용·결제·정산 기록은 단가와 통계를 계산하기 위해 이 브라우저에 저장해요. 클라우드에 직접 올릴 때만 사진과 기록을 암호화해 선택한 서버로 보내요.</p>
          <p>‘모든 기록 삭제’로 이 브라우저의 기록을 지울 수 있어요. 클라우드 백업은 해당 서버에서, 파일 백업과 영수증 파일은 기기에서 직접 삭제하세요.</p>
          <p>앱과 글꼴을 불러올 때 GitHub Pages와 jsDelivr에 IP 주소 등 접속 정보가 전달될 수 있어요.</p>
        </details>
        {!isDemoMode && <a className="setting-link" href={demoPageUrl}>샘플 둘러보기 <ArrowRight size={16}/></a>}
        <button disabled={reading || !hasData} className="delete-link" onClick={() => {
          setNotice(''); setError(''); setPending('clear');
        }}>{isDemoMode ? '샘플 기록 비우기' : '모든 기록 삭제'}</button>
      </>}
      {pending && error && <p role="alert">{error}</p>}
      {pending && notice && <p role="status">{notice}</p>}
    </div>
  </Sheet>;
}
