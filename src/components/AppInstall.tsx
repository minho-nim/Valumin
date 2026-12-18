import { useEffect, useState } from 'react';
import { Sheet } from './Sheet';
import { Download, RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { dismissInstallGuide, isInstallGuideDismissed } from '../utils/storage';

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function AppInstall() {
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [dismissed, setDismissed] = useState(isInstallGuideDismissed);
  const [installed, setInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW();

  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');
    const syncInstalled = () => setInstalled(media.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const capture = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    };
    const onInstalled = () => { setShowHelp(false); setInstalled(true); setInstallPrompt(null); };
    syncInstalled();
    media.addEventListener('change', syncInstalled);
    window.addEventListener('beforeinstallprompt', capture);
    const openGuide = () => {
      dismissInstallGuide();
      setDismissed(true);
      setShowHelp(true);
    };
    window.addEventListener('worthit:show-install-guide', openGuide);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      media.removeEventListener('change', syncInstalled);
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('worthit:show-install-guide', openGuide);
    };
  }, []);

  const rememberDismissal = () => {
    dismissInstallGuide();
    setDismissed(true);
  };
  const closeGuide = () => {
    rememberDismissal();
    setShowHelp(false);
  };
  const install = async () => {
    rememberDismissal();
    if (!installPrompt) { setShowHelp(!showHelp); return; }
    setInstalling(true);
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') setShowHelp(false);
    } catch {
      setShowHelp(true);
    } finally {
      setInstallPrompt(null);
      setInstalling(false);
    }
  };

  return (
    <div className="space-y-2">
      {!installed && !dismissed && <div className="install-shortcut">
        <button onClick={install} disabled={installing}><Download size={16}/>{installPrompt ? '앱 설치' : '홈 화면에 추가'}</button>
        <button onClick={closeGuide} aria-label="설치 안내 닫기"><X size={16}/></button>
      </div>}
      {showHelp && <Sheet titleId="install-heading" className="settings-sheet" onClose={closeGuide}>
        <div className="settings-title">
          <h2 id="install-heading" tabIndex={-1}>홈 화면에 추가</h2>
          <button aria-label="설치 안내 닫기" onClick={closeGuide}><X size={20}/></button>
        </div>
        <div className="settings-body">
          {installed ? <p>이미 설치된 앱에서 사용하고 있어요.</p> : <>
            <p>설치한 앱과 브라우저의 저장 공간이 다를 수 있어요. 기록이 있다면 먼저 설정에서 백업하세요.</p>
            {installPrompt && <button className="primary-entry" disabled={installing} onClick={install}>앱 설치</button>}
            <h3>아이폰 · 아이패드</h3>
            <p>Safari에서 Valumin을 열고 공유 메뉴에서 ‘홈 화면에 추가’를 선택하세요.</p>
            <h3>안드로이드 · PC</h3>
            <p>Chrome 또는 Edge의 메뉴에서 ‘앱 설치’나 ‘홈 화면에 추가’를 선택하세요. 기기에 따라 메뉴 이름이 다를 수 있어요.</p>
          </>}
        </div>
      </Sheet>}
      {needRefresh && <div role="status" className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center gap-3 text-xs">
        <span className="flex-1">새 버전이 준비됐어요. 입력을 마친 뒤 업데이트해 주세요.</span>
        <button type="button" onClick={() => updateServiceWorker(true)} className="font-bold text-emerald-700 flex items-center gap-1"><RefreshCw className="w-3.5 h-3.5" />업데이트</button>
        <button type="button" onClick={() => setNeedRefresh(false)} className="text-slate-500">나중에</button>
      </div>}
    </div>
  );
}
