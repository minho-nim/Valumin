<p align="center">
  <img src="public/icon-192.png" width="88" alt="Valumin 아이콘">
</p>

<h1 align="center">Valumin · 벨류민</h1>

<p align="center">
  <b>이거 본전 뽑았나?</b><br>
  35만 원에 산 헤드폰을 140번 썼다면 한 번에 2,500원입니다.<br>
  벨류민은 사용 기록을 남길 때마다 이 값을 다시 계산합니다.
</p>

<p align="center">
  <a href="https://minho-nim.github.io/Valumin/?mode=demo"><b>샘플로 체험하기</b></a> ·
  <a href="https://minho-nim.github.io/Valumin/">내 소비 시작하기</a> ·
  <a href="#자주-묻는-것">자주 묻는 것</a>
</p>

<p align="center">
  <img src="docs/screenshots/home-desktop.png" width="840" alt="홈에서 헤드폰의 현재 단가 2,500원과 기록 버튼, 헬스장 회원권의 단가 변화 그래프를 보여 주는 화면">
</p>

## 한 번 더 쓰면

[샘플에서 헤드폰 아래 **+ 1회 기록하기**를 눌러 보세요.](https://minho-nim.github.io/Valumin/?mode=demo) 141번째 기록을 남기면 한 번에 드는 비용이 **2,482원**으로 내려갑니다. 목표를 2,000원으로 잡았다면 이제 34번 남았습니다.

샘플은 새로고침하면 초기화됩니다. 로그인 없이 써 볼 수 있고 내 기록과 섞이지 않습니다.

## 화면 둘러보기

| 홈 | 내 소비 | 기록 캘린더 | 예측·만족도 |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/home-mobile.png" width="195" alt="헤드폰 1회 기록과 구독 갱신 안내"> | <img src="docs/screenshots/items.png" width="195" alt="구매한 물건과 구독의 사용량과 단가"> | <img src="docs/screenshots/calendar.png" width="195" alt="날짜별 기록 건수와 선택한 날의 메모"> | <img src="docs/screenshots/value.png" width="195" alt="현재 단가와 30일 뒤 예상 단가 비교"> |

홈에서는 14일 이상 사용 기록이 없는 물건과 일주일 안에 결제 기간이 끝나는 구독을 확인할 수 있습니다. 다음 결제를 이미 기록한 구독은 안내에서 빠집니다.

<details>
<summary>컴퓨터에서 월간 리포트 보기</summary>

<p align="center">
  <img src="docs/screenshots/analysis-desktop.png" width="760" alt="월간 리포트의 날짜별 기록 수와 구독 점검">
</p>

</details>

## 내 소비 기록하기

[앱을 열고](https://minho-nim.github.io/Valumin/) **첫 소비 등록하기**에서 이름과 구매 금액을 입력하세요.

| 항목 | 기록 방법 | 확인할 수 있는 값 |
|---|---|---|
| 헬스장 회원권 | 다녀올 때마다 1회 추가 | 방문 한 번에 든 비용 |
| 영상 구독 | 결제 기간과 시청 시간 입력 | 한 시간에 든 구독료 |
| 스마트폰 | 구매일을 입력하고 자동 계산 선택 | 구매일을 포함한 하루 평균 비용 |

사용 목표는 횟수나 시간, 일수로 정합니다. 18만 원짜리 러닝화를 60번 신기로 했다면 목표 단가는 3,000원입니다. 원하는 단가를 직접 입력해도 됩니다. 금액은 화면에 표시할 때만 반올림합니다.

중고로 팔았다면 판매 금액과 날짜를 입력하세요. 구매가에서 판매금을 빼고 마지막 단가를 다시 계산합니다.

**업적**에서는 연속 기록 일수와 업적 12개의 달성 현황을 확인할 수 있습니다.

## 만들면서 고민한 것

### 기록 버튼을 홈에 둔 이유

헬스장에서 운동을 마치고 나올 때 남길 기록은 대개 ‘오늘 한 번’입니다. 매번 회원권을 찾고 날짜와 횟수를 입력하는 수고를 덜고 싶었습니다. 상세 화면에서 회원권을 홈 맨 위에 고정해 두면 다음부터는 **+ 1회 기록하기**만 누르면 됩니다.

### 매일 쓰는 헤드폰도 불편할 수 있으니까

35만 원짜리 헤드폰을 175번 쓰면 한 번에 2,000원이라는 목표를 달성합니다. 그래도 오래 끼면 귀가 아파서 다시 사고 싶지 않을 수 있습니다. 그래서 목표를 달성한 물건에도 ‘아쉬움’을 남길 수 있게 했습니다. **분석 → 예측·만족도**에서 두 결과를 나란히 볼 수 있습니다.

### 복원 전에도 1개, 복원 후에도 1개

백업 복원을 테스트할 때 기기에는 등산화가, 백업에는 러닝화가 있었습니다. 각각 한 번씩 사용했다고 입력했더니 비교표 양쪽에 똑같이 ‘소비 1개, 사용 기록 1건’이 떴습니다. 그대로 복원하면 등산화 기록이 사라진다는 걸 알 수 없었습니다.

지금은 개수를 보여 주기 전에 **사라질 항목과 새로 들어올 항목의 이름**부터 보여 줍니다. [건수가 같아도 두 항목을 구분하는 테스트](tests/next.test.mjs#L16)도 추가했습니다.

## 기술 스택

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · motion · lucide-react · vite-plugin-pwa · jsPDF · html-to-image · GitHub Pages 배포

## 자주 묻는 것

<details>
<summary><b>구독 단가가 갑자기 오른 이유가 뭔가요?</b></summary>

결제 금액을 추가하면 지금까지 낸 금액이 늘어납니다. 같은 목표 단가에 도달하려면 그만큼 더 써야 합니다. 전체 단가는 누적 결제액과 누적 사용량으로 계산합니다. 월간 리포트의 구독 점검에서는 이번 결제 기간에 남긴 기록을 따로 봅니다.

갱신 안내는 직접 입력한 날짜를 기준으로 합니다. 앱에 해지를 기록해도 구독은 취소되지 않으니 실제 해지는 해당 서비스에서 진행하세요.

</details>

<details>
<summary><b>30일 뒤 예상 단가는 어떻게 계산하나요?</b></summary>

최근 최대 28일 동안의 사용 속도로 30일 뒤 누적 사용량을 예상합니다. 지금까지 낸 금액을 이 사용량으로 나눕니다. 앞으로 낼 구독료는 계산에 넣지 않습니다.

직접 기록하는 항목은 구매 후 7일째부터 최근 28일 중 이틀 이상 기록이 있어야 예측합니다. 처음 입력한 누적량은 사용 속도에서 제외합니다. 자동 계산은 실제 사용 여부와 관계없이 보유 일수에 30일을 더합니다.

</details>

<details>
<summary><b>휴대폰에 설치하거나 오프라인에서 쓸 수 있나요?</b></summary>

실제 사용 화면에서 **설정 → 홈 화면에 추가**를 열고 기기별 안내를 따르세요. 처음 온라인으로 접속해 앱 파일이 저장되면 오프라인에서도 기록할 수 있습니다. 외부 글꼴을 불러오지 못하면 기본 글꼴로 표시합니다. 새 버전 안내가 뜨면 작성 중인 내용을 먼저 저장하세요.

이전 이름은 WorthIt입니다. 예전 `/worthit/` 북마크나 설치 앱을 쓰고 있다면 [현재 주소](https://minho-nim.github.io/Valumin/)에서 기록을 확인하세요. 설치 ID와 저장 키, 기존 백업 형식은 유지합니다.

</details>

<details>
<summary><b>사진과 작성 중인 내용은 어디까지 남나요?</b></summary>

새 소비 등록 창을 닫아도 새로고침 전까지 입력한 내용과 사진이 남습니다. 16MB 이하의 JPG, PNG, WebP를 선택한 뒤 확대하거나 끌어서 위치를 조절하세요. 저장하면 한 변이 최대 256px인 정사각형 사진만 남습니다. 사진이 많으면 브라우저 저장 공간이 부족해질 수 있습니다.

설정에서 기록 용량과 마지막 백업 시각을 확인할 수 있습니다. 화면 모드는 기기 설정, 라이트, 다크 중에서 선택하며 다른 기기로 옮기지 않습니다.

</details>

## 백업과 기기 이전

**기록은 기본적으로 지금 쓰는 브라우저에 저장됩니다.** 다른 기기와 자동으로 동기화되지 않습니다. 기기를 바꾸거나 브라우저 데이터를 지우기 전에 백업하세요.

1. 기존 기기에서 **설정 → 백업 파일 저장**을 누르고 다운로드 폴더에 JSON 파일이 있는지 확인하세요.
2. 새 기기에서 **백업 파일로 복원**을 누르고 파일을 선택하세요.
3. 사라질 항목과 추가될 항목을 확인한 뒤 복원하세요. 복원하면 **새 기기의 기존 기록 전체를 교체합니다.**

JSON 파일에는 사진과 메모도 암호화 없이 들어 있습니다. 안전한 곳에 보관하세요. 설정에서는 다운로드를 요청한 시각을 파일 생성 시각으로 표시합니다.

<details>
<summary><b>개인 WebDAV에 암호화해서 옮기기</b></summary>


1. 설정 › 클라우드 동기화에서 내가 관리하는 HTTPS 폴더 주소와 계정, 앱 비밀번호를 적습니다. 다른 파일이 없는 전용 폴더를 권합니다.
2. 12자 이상의 백업 암호를 따로 정하고 클라우드 기록을 확인합니다. 처음에는 ‘이 기기 기록 올리기’를 누르고 암호를 한 번 더 적습니다.
3. 다른 기기에서도 같은 정보로 확인한 뒤 ‘이 기기로 가져오기’를 누릅니다. 비교표를 보고 복원하면 그 기기의 기록 전체가 바뀝니다. 양쪽을 다 고쳤다면 각각 JSON으로 먼저 보관하세요. 자동 합치기는 없습니다.

**서버 설정**

- 브라우저의 OPTIONS·GET·PUT 요청과 Basic 인증을 받아야 합니다.
- CORS에서 앱 출처(`https://minho-nim.github.io`)와 `Authorization`, `Content-Type`, `If-Match`, `If-None-Match` 헤더를 허용하고 `ETag`를 노출해야 합니다.
- 파일 이름은 `valumin.vault`입니다. 서버가 조건부 PUT을 지켜야 다른 기기의 변경을 덮어쓰지 않습니다. 강한 ETag가 없으면 기존 파일을 바꿀 수 없습니다.

직접 올릴 때만 암호화한 기록을 선택한 서버에 보냅니다. 앱은 계정과 비밀번호를 저장하지 않습니다. 암호화는 PBKDF2-SHA256 60만 회와 AES-256-GCM입니다. 백업 암호를 잊으면 암호화한 기록을 복구할 수 없습니다. 기기에서 지워도 서버의 파일은 남습니다.

</details>

<details>
<summary>업데이트 이력</summary>


| PR | 바뀐 것 |
|---|---|
| [#37](https://github.com/minho-nim/Valumin/pull/37) | 백업 교체 전 비교, 사진 편집, 홈 알림, 단가 예측·만족도, 기록 달력 |
| [#36](https://github.com/minho-nim/Valumin/pull/36) | 제품 사진, 화면 모드, WebDAV 암호화 백업과 기기 간 복원 |
| [#35](https://github.com/minho-nim/Valumin/pull/35) | 첫 사용 안내와 백업 복원, 저장 오류 보호, 구독 종료 안내 |
| [#34](https://github.com/minho-nim/Valumin/pull/34) | 판매·해지 정산, 월간 결산, 홈 추천과 업적 개선 |
| [#33](https://github.com/minho-nim/Valumin/pull/33) | 내 소비 목록의 단가·목표 표시와 기록 동작 개선 |
| [#32](https://github.com/minho-nim/Valumin/pull/32) | 홈 사용 일지 정리, 기록 직후 단가 변화 표시 |
| [#31](https://github.com/minho-nim/Valumin/pull/31) | 제품별 그림, 업적 12개, 휴대폰 하단 메뉴 |
| [#30](https://github.com/minho-nim/Valumin/pull/30) | 월간 리포트, 구독·안 쓰는 항목 점검 |

</details>

<details>
<summary>로컬 실행과 테스트</summary>

개발 서버에는 Node.js 20.19 이상 또는 22.12 이상이 필요합니다. 아래 명령은 테스트까지 실행할 수 있는 Node.js 24 기준입니다.

```bash
git clone https://github.com/minho-nim/Valumin.git
cd Valumin
npm ci
npm run dev
```

[로컬 앱](http://localhost:3000/Valumin/) · [로컬 샘플](http://localhost:3000/Valumin/?mode=demo)

포트가 이미 사용 중이면 Vite가 출력한 주소를 확인하세요.

```bash
npm run lint
node --test tests/*.mjs
npm run build
```

`main`에 병합하면 GitHub Actions가 검사와 빌드를 거쳐 GitHub Pages에 배포합니다.

</details>

---

**만든 사람** [min](https://github.com/minho-nim) · [MinLab에서 다른 프로젝트 보기](https://minho-nim.github.io/MinLab/)

[Valumin 열기](https://minho-nim.github.io/Valumin/) · [샘플로 체험하기](https://minho-nim.github.io/Valumin/?mode=demo)
