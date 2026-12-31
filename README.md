# [필로소피 AI 교육] 캡처 도구

단축키로 화면을 찍고, 파일을 저장하거나 첨부하지 않고 쓰던 AI(ChatGPT·Claude·Gemini)에
바로 붙여넣는 프로그램입니다. AI에 직접 접속하지 않으므로 API 키가 필요 없습니다.

- 지원: Windows 10/11, macOS 13(Ventura) 이상 (Apple Silicon·Intel 겸용)
- 배포 방법: [docs/배포안내.md](docs/배포안내.md)

## 쓰는 방법

1. 단축키를 누르고 물어볼 곳을 드래그합니다. (취소는 Esc)
2. 학생 이름·성적·비밀번호가 보이면 [가리기]를 누르고 그 부분을 드래그해 검게 칠합니다.
3. Enter를 누르면 그림이 복사되고 고른 AI 사이트가 열립니다.
4. 대화창에서 Ctrl+V(Mac은 ⌘+V)를 누릅니다.
5. 앱에서 [질문 복사]를 누르고 대화창에 한 번 더 붙여넣습니다.

| 동작 | Windows | Mac |
|---|---|---|
| 영역 찍기 | Ctrl+Shift+Space | ⌘+Shift+Space |
| 전체 화면 찍기 | Ctrl+Shift+F11 | ⌘+Shift+1 |
| 다음 단계 (같은 곳 다시 찍기) | Ctrl+Shift+F12 | ⌘+Shift+2 |

단축키는 [설정]에서 바꿀 수 있습니다. 창을 닫아도 단축키는 계속 동작하며,
끝낼 때는 트레이(Windows) 또는 메뉴 막대(Mac) 아이콘의 [완전히 종료]를 누릅니다.

찍은 화면은 파일로 저장하지 않고, 이 프로그램이 따로 모으지도 않습니다.
[보내기]를 누르기 전에는 아무 데도 보내지 않으며, 보낸 뒤에는 고른 AI 서비스의 정책을 따릅니다.

## 안전하게 받으려면

- 다운로드 사이트나 이 저장소의 [Releases](../../releases)에서만 받으세요. 다른 곳에 올라온 파일은 바뀌었을 수 있습니다.
- 시험용 버전은 운영체제 개발자 인증(서명)을 받지 않아, 받은 파일이 원본인지 운영체제가 확인해 주지 않습니다.
  확인하고 싶다면 Releases 화면에서 각 파일 옆의 `sha256:` 값과 내 컴퓨터에서 계산한 값을 비교하세요.
  - Windows (PowerShell): `Get-FileHash .\ScreenAsk-Windows-1.0.0.exe`
  - Mac (터미널): `shasum -a 256 ScreenAsk-Mac-1.0.0.dmg`

## Windows

**설치**: 다운로드 사이트에서 [Windows용 다운로드] → 받은 `ScreenAsk-Windows-버전.exe`를 엽니다.
저절로 설치되고 켜집니다.

**첫 실행 경고**: 서명하지 않은 시험용 버전은 "Windows의 PC 보호"(SmartScreen) 창이 뜰 수 있습니다.
[추가 정보] → [실행]을 누르세요.

**삭제**: 트레이 아이콘 → [완전히 종료] → 시작 → 설정 → 앱 → 설치된 앱 → "[필로소피 AI 교육] 캡처 도구" → [제거]

## Mac

**설치**: [Mac용 다운로드] → 받은 `ScreenAsk-Mac-버전.dmg`를 열고 앱을 응용 프로그램 폴더로 끌어다 놓습니다.

**첫 실행 경고** (시험용 버전): 앱을 한 번 열어 경고가 뜨면 [완료] → 시스템 설정 → 개인정보 보호 및 보안 →
[그래도 열기] → [열기] → Mac 암호 입력.
([Apple 공식 안내](https://support.apple.com/ko-kr/102445)) 보안 기능을 끄거나 터미널 명령을 쓸 필요는 없습니다.

**화면 기록 권한**: 처음 찍을 때 나오는 안내에서 [설정 열기] → "화면 및 시스템 오디오 녹음"
(macOS 13·14는 "화면 기록")에서 앱 스위치 켜기 → [앱 다시 시작].
업데이트 뒤 다시 안 찍히면 목록에서 앱을 [−]로 지우고 다시 켜 주세요.

**삭제**: 메뉴 막대 아이콘 → [완전히 종료] → 응용 프로그램 폴더의 앱을 휴지통으로

## 직접 확인할 목록

자동 테스트로 확인할 수 없는 것들입니다. 새 버전을 공개하기 전에 확인하세요.

공통
- [ ] 모니터 2대: 각 모니터에서 고른 영역과 찍힌 그림이 같은지
- [ ] 한글로 질문을 쓰고 바로 Enter를 눌러도 마지막 글자가 깨지지 않는지
- [ ] ChatGPT·Claude·Gemini 대화창에 그림이 붙여넣어지는지
- [ ] [가리기]로 칠한 부분이 붙여넣은 그림에서도 검게 나오는지

Windows
- [ ] 화면 배율 100%와 150%에서 고른 영역과 찍힌 그림이 같은지
- [ ] 찍힌 그림에 이 앱의 창이 보이지 않는지
- [ ] 설치 → 실행 → 삭제가 되는지

Mac
- [ ] 화면 기록 거부 → 안내 표시 → 허용 → [앱 다시 시작] 후 찍히는지
- [ ] Retina 화면에서 그림이 선명한지
- [ ] 전체 화면으로 쓰는 앱 위에서도 영역 선택과 질문 창이 보이는지
- [ ] 다운로드 사이트에서 받은 `.dmg`로 처음 설치해 열리는지

---

## 운영자용

### 개발 환경에서 실행

[Node.js](https://nodejs.org) 22 LTS를 설치하고 이 폴더에서:

```
npm install
npm start
```

`npm run dev` 개발 실행 · `npm run typecheck` 타입 검사 · `npm test` 테스트 ·
`npm run build` 빌드 · `npm run dist` 내 컴퓨터용 설치 파일 만들기(`release/` 폴더)

### 새 버전 올리기

GitHub [Actions] → **설치 파일 만들기** → [Run workflow] → 버전 입력 → Releases 초안 확인 → [Publish release].
자세한 순서는 [docs/배포안내.md](docs/배포안내.md) 6번을 보세요.

### 보안 설정 요약

- 화면(렌더러)은 sandbox·contextIsolation을 켜고 Node 기능 없이 돌며, 정해진 기능만 preload로 엽니다. 들어오는 값은 모두 검사합니다.
- 설치 파일에는 Electron 퓨즈를 적용해 앱을 Node 실행기·디버거로 악용하지 못하게 했습니다(`electron-builder.yml`).
- 외부로 여는 주소는 ChatGPT·Claude·Gemini 세 곳과 Mac 시스템 설정뿐입니다. 사용 통계나 추적 코드는 없습니다.
- 맞춤법 사전 다운로드(Google 서버 접속)를 막았습니다.
- GitHub Actions의 외부 액션은 커밋 번호(SHA)로 고정했습니다. 버전을 올릴 때는 새 SHA로 바꾸세요.
- 설치 파일을 만드는 도구(electron-builder)의 하위 패키지에 알려진 취약점이 있지만, 빌드 컴퓨터에서만 쓰이고
  앱에는 들어가지 않습니다. electron-builder 새 버전이 나오면 `npm install -D electron-builder@latest`로 올리세요.

### Mac·Windows 서명 정보 등록

[docs/배포안내.md](docs/배포안내.md) 8번을 보세요. 인증서와 암호는 GitHub Secrets에만 넣고 저장소에는 올리지 않습니다.

### 구조

```
src/main/        앱 본체 (단축키, 캡처, 창, 트레이)
  platform/      Windows와 Mac의 차이 (권한, 창 높이)
src/preload/     화면에 허용한 기능만 열어 주는 다리
src/renderer/    질문 창(panel), 영역 선택(selector), 단축키 설정(settings)
src/shared/      좌표 계산, 가리기, 입력 검사 등 공통 코드
site/public/     다운로드 사이트 (빌드 없음)
scripts/         아이콘 만들기, release.json 갱신
.github/workflows/
  build-installers.yml   설치 파일 만들기 → Releases 초안
  update-site.yml        공개된 릴리스를 다운로드 버튼에 연결
```
