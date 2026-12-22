# 초원에 흐르는 말씀의 생수

초원교회 청년부 성경통독 사이트입니다. 정적 파일(GitHub Pages)과 Firebase 무료 요금제(실시간 데이터베이스, 로그인)로 돌아갑니다.

## 파일
- `index.html`, `app.js`: 화면
- `store.js`: 저장소 연결. `config.js`가 비어 있으면 이 브라우저 안에서만 저장되는 시험판으로 열립니다.
- `config.js`: Firebase 웹 앱 설정 (공개해도 되는 값)
- `database.rules.json`: Firebase 실시간 데이터베이스 보안 규칙. 콘솔의 규칙 탭에 붙여 넣습니다.
- `plan.js`: 2027 사역달력의 1년 통독표(365일, 개별통독의 날 22일). 달력에 빠진 디모데후서 4장은 12/14에 넣었습니다.
- `avatar.js`: 메타버스 캐릭터의 얼굴 그림과 머리·옷·소품.
- `bible/`: 성경전서 개역한글판 (대한성서공회, 저작재산권 보호기간 만료)
- `world.js`: 초원메타버스 (three.js)
- `church.js`: 초원교회 건물 안. 1층(거실, 로비, 옆문 로비, 엘리베이터, 계단, 교역자실)과 2층(로비, 복도, 기도실, Tube 2·3·4, Ark 1·2, 예배실, 사랑홀). 두 층은 옆으로 나란히 지어 두고 계단 층계참에서 자리를 옮겨 이어 붙입니다.
- `fb.js`: Firebase SDK 13.5.1을 묶은 파일

## 처음 설정
1. Firebase 콘솔에서 프로젝트를 만들고 Authentication의 익명, Google 로그인을 켭니다.
2. Realtime Database를 잠금 모드로 만들고 `database.rules.json`을 규칙 탭에 붙여 넣어 게시합니다.
3. 웹 앱을 추가해 받은 설정을 `config.js`에 넣습니다.
4. Authentication > 설정 > 승인된 도메인에 GitHub Pages 주소를 추가합니다.
5. 관리자는 보안 규칙에 적힌 강도사님 Google 계정(gopab2796@gmail.com)만 될 수 있습니다. 그 계정으로 로그인하면 바로 관리자가 됩니다.
