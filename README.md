# HOLIDAY SALE EVENT – 모바일 전자 카탈로그

> **이 저장소는 회원 시연용 샘플입니다.** 관리자 페이지의 게시 기능(토큰)은 숨겨져 있습니다. 아래의 토큰 설치 방법은 이전 방식이며, 회원용은 로그인 방식으로 따로 만들 예정입니다.

매장 창문의 QR 코드를 스캔하면 고객 스마트폰에서 **실제 책처럼 페이지를 넘기며** 세일 상품을 보는 전자 카탈로그입니다.
서버·데이터베이스 없이 **GitHub Pages(무료)** 만으로 운영되며, 회원 가게마다 이 저장소를 복사해 **각자의 카탈로그 사이트**를 만들 수 있습니다.

- 고객용 카탈로그: `https://<내 계정>.github.io/<저장소 이름>/`
- 관리자 페이지: `https://<내 계정>.github.io/<저장소 이름>/admin.html`

---

## 회원 가게 설치 방법 (약 10분, 최초 1회)

준비물: GitHub 계정 (무료, https://github.com/signup)

### 1. 내 저장소로 복사
1. 이 저장소 페이지 오른쪽 위 **Use this template → Create a new repository** 를 누릅니다.
   (버튼이 없으면 **Fork** 를 눌러도 됩니다.)
2. Repository name: 예) `holiday-sale` → **Public** 선택 → **Create repository**.

### 2. 웹사이트 켜기 (GitHub Pages)
1. 새 저장소 → **Settings → Pages**
2. Source: **Deploy from a branch**, Branch: **main** / **(root)** → **Save**
3. 1~2분 후 `https://<내 계정>.github.io/<저장소 이름>/` 에 샘플 카탈로그가 보이면 성공입니다.

### 3. 게시용 Access Token 만들기
관리자 페이지에서 버튼 한 번으로 카탈로그를 올리기 위한 열쇠입니다.
1. GitHub 오른쪽 위 프로필 → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
2. Repository access: **Only select repositories** → 방금 만든 저장소만 선택
3. Permissions → Repository permissions → **Contents: Read and write**
4. 생성된 `github_pat_...` 토큰을 복사해 둡니다. (다른 사람에게 알려주지 마세요)

### 4. 관리자 페이지에서 내 카탈로그 만들기
`https://<내 계정>.github.io/<저장소 이름>/admin.html` 을 엽니다.
1. **⚙️ 행사 설정**: 매장 이름, 행사 제목, 세일 종료 날짜, 주소·전화번호 입력
2. **🛍️ 상품 페이지**: 샘플 상품을 삭제하고 내 상품 추가 (사진, 상품명, 설명, 정가, 할인가, BOGO 문구 등)
3. **📖 미리보기** 로 확인
4. **☁️ 게시 · 백업**: 토큰 붙여넣기 → **🚀 지금 게시하기** (1~2분 후 고객 화면에 반영)
5. **🔳 QR · 전단지**: **현재 사이트 주소 사용** → 휴대폰으로 QR 스캔 확인 → **🖨️ 전단지 인쇄**
   (인쇄창: 용지 **Letter**, 여백 **없음**, **배경 그래픽** 체크)

---

## 기능

**고객 화면**
- 한 페이지에 한 상품, 손가락으로 드래그/스와이프하면 종이가 말리며 넘어가는 책 넘김 효과
- 표지(카운트다운) → 상품 페이지 → 뒷표지(매장 정보). 상품을 추가하면 페이지 수가 자동으로 늘어남
- 할인율 배지, 정가 취소선, 할인가, 절약액, Buy One Get One 등 특별 할인 문구
- ALL ITEMS: 전체 상품 격자 보기 → 눌러서 바로 이동
- 세일 종료 시각이 지나면 자동으로 "세일 종료" 안내 화면

**관리자 (코딩 불필요)**
- 상품 사진 업로드/촬영 (자동 축소), 상품명·설명·REGULAR PRICE·DISCOUNT PRICE·단위·특별 할인 문구
- 상품 페이지 추가·수정·복제·삭제·숨기기, 순서 변경
- 세일 시작/종료 날짜·시각 설정
- QR 코드 생성·PNG 다운로드, Letter Size (8.5×11in) 광고 전단지 인쇄
- GitHub 자동 게시, 전체 백업/복원(사진 포함 JSON), CSV(엑셀) 내보내기·일괄 등록

---

## 알아두세요

- **관리자 작업 내용은 작업한 기기의 브라우저에 저장됩니다.** 다른 사람이 admin.html 을 열어도 빈 화면이고,
  토큰이 없으면 게시할 수 없습니다. 기기를 바꿀 때는 **💾 전체 백업 → 📂 백업 불러오기**, 또는
  **🌐 게시된 카탈로그 불러오기** 를 사용하세요.
- 토큰은 그 기기 브라우저에만 저장됩니다. 공용 컴퓨터에서는 작업 후 **토큰 지우기** 를 누르세요.
- 한 GitHub 계정으로 여러 매장을 운영하려면 매장마다 저장소를 하나씩 만드세요. 저장소(주소)별로 데이터가 따로 저장됩니다.

## 데이터 흐름

```
[admin.html] --편집--> 브라우저 IndexedDB (자동 저장)
      |  🚀 지금 게시하기 (GitHub API, 한 번의 commit)
      v
[내 GitHub 저장소] catalog.json + images/*.jpg
      |  GitHub Pages (1~2분)
      v
[고객 스마트폰] index.html 이 catalog.json 을 읽어 책으로 표시
```

## 파일 구조

```
index.html          고객용 카탈로그
admin.html          관리자
catalog.json        카탈로그 데이터 (처음엔 샘플, 게시하면 교체됨)
images/             상품 사진 (게시할 때 자동 관리)
js/common.js        데이터 구조·저장·포맷 공통 코드
vendor/page-flip.browser.js   StPageFlip 2.0.7 (MIT) – 책 넘김 효과 (세로 화면 드래그 임계값만 수정)
vendor/qrcode.js              qrcode-generator 2.0.4 (MIT) – QR 코드
```
