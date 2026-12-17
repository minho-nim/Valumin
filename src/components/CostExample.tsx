export function CostExample() {
  return (
    <figure className="example">
      <figcaption>예시 · 12만 원짜리 헤드폰</figcaption>
      <svg viewBox="0 0 340 196" aria-hidden="true">
        <defs>
          <linearGradient id="shell" x2="1" y2=".4">
            <stop stopColor="#6db69c"/><stop offset=".42" stopColor="#226954"/><stop offset="1" stopColor="#093f34"/>
          </linearGradient>
          <linearGradient id="pad" x2="1" y2="0">
            <stop stopColor="#102e28"/><stop offset=".6" stopColor="#35584e"/><stop offset="1" stopColor="#0a2822"/>
          </linearGradient>
        </defs>
        <path d="M20 40H320M20 100H320M20 160H320" stroke="#aecfc1" strokeDasharray="3 6"/>
        <path d="M26 40 Q65 130 170 146 T314 160" fill="none" stroke="#138064" strokeWidth="3"/>
        {[ [26,40],[170,146],[314,160] ].map(([cx,cy]) =>
          <circle key={cx} cx={cx} cy={cy} r="6" stroke="#138064" strokeWidth="3" fill="white"/>)}
        <g transform="translate(211 75) rotate(19)">
          <path d="M-60 22V-5a60 60 0 0 1 120 0v27" stroke="url(#shell)" strokeWidth="14" fill="none"/>
          <path d="M-65 -7a65 65 0 0 1 130 0" stroke="#91cfb5" strokeWidth="2" fill="none"/>
          {[-1,1].map(side => <g key={side} transform={'scale('+side+' 1) rotate(10 55 26)'}>
            <rect x="52" y="-12" width="15" height="39" rx="5" fill="#a6c8bc"/>
            <rect x="41" y="1" width="33" height="61" rx="16" fill="url(#shell)"/>
            <rect x="29" y="-2" width="25" height="68" rx="12" fill="url(#pad)"/>
            <path d="M57 9V52" stroke="#99d7bd" opacity=".55"/>
          </g>)}
        </g>
      </svg>
      <div className="flex justify-between">
        <span>1회 사용<b>120,000원</b></span><span>10회 사용<b>12,000원</b></span><span>100회 사용<b>1,200원</b></span>
      </div>
      <p className="mt-2 text-xs">1회당 비용</p>
    </figure>
  );
}
