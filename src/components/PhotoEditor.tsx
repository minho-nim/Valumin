import { useLayoutEffect, useRef, useState } from 'react';
import { center, drawCrop, productPhoto, type Crop } from '../utils/photo';
import { Sheet } from './Sheet';

export function PhotoEditor({source, initial, apply, close}: {
  source:ImageBitmap; initial:Crop; apply:(photo:string, crop:Crop)=>void; close:()=>void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [crop, setCrop] = useState(initial);
  const [error, setError] = useState('');
  const start = useRef<{x:number; y:number; crop:Crop} | null>(null);
  const edge = Math.min(source.width,source.height)/crop.zoom;
  useLayoutEffect(() => drawCrop(source,canvas.current!,crop), [source,crop]);
  return <Sheet titleId="crop-title" className="crop-sheet" onClose={close}>
    <h2 id="crop-title" tabIndex={-1}>사진 자르기</h2>
    <canvas ref={canvas} width="384" height="384" aria-label="잘라낼 영역 미리보기"
      onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = {x:e.clientX, y:e.clientY, crop};
      }}
      onLostPointerCapture={() => { start.current = null; }}
      onPointerMove={e => {
        const origin = start.current;
        if (!origin) return;
        const scale = edge / e.currentTarget.clientWidth;
        const shift = (value:number, delta:number, size:number) => size === edge ? 50 :
          Math.max(0, Math.min(100,value - delta*scale*100/(size-edge)));
        setCrop({...crop,x:shift(origin.crop.x,e.clientX-origin.x,source.width),
          y:shift(origin.crop.y,e.clientY-origin.y,source.height)});
      }}/>
    <p>사진을 끌거나 아래에서 위치를 조절하세요.</p>
    {(['zoom','x','y'] as const).map((key,i) => <label key={key}>
      {['확대','좌우','상하'][i]}
      <input type="range" min={i ? 0 : 1} max={i ? 100 : 4} step={i ? 1 : .05}
        disabled={i === 1 ? source.width === edge : i === 2 && source.height === edge}
        value={crop[key]} onChange={e => setCrop({...crop,[key]:Number(e.target.value)})}/>
    </label>)}
    {error && <p role="alert">{error}</p>}
    <div><button type="button" onClick={close}>취소</button>
      <button type="button" onClick={() => setCrop(center)}>중앙으로</button>
      <button type="button" onClick={() => {
        try { apply(productPhoto(source,crop),crop); }
        catch { setError('사진을 더 작게 잘라 주세요.'); }
      }}>적용</button></div>
  </Sheet>;
}
