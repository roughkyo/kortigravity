# Kortigravity v1.0.0 — Google Antigravity 동적 한글 패치 & `yangphago` 테마

Google Antigravity 데스크톱 앱을 위한 **원샷(One-Shot) 동적 한글 패치**입니다.  
기존 커뮤니티 오픈소스 한글 패치들의 훌륭한 기반 위에, **백그라운드 상주 제거 · 업데이트 내성 강화 · 한영 병기 복원 · `yangphago` 테마**를 목적으로 직접 커스터마이징·재구성한 파생 프로젝트입니다.

---

## 원저작자 · 선행 수정자 · 본 수정자

| 역할 | 저작자 / 출처 | 기여 및 역할 | 라이선스 |
|---|---|---|---|
| **원저작자 (Original Author)** | **hermits-diner** ([antigravity-korean](https://github.com/hermits-diner/antigravity-korean)) | Google Antigravity 비침습적 오픈소스 한글 패치 최초 설계, 한영 병기(Bilingual) 모드, 번역 사전 및 DOM 인젝터 기반 구축 | MIT License |
| **1차 확장 수정자 (Upstream Maintainer)** | **cordmin** ([Hantigravity](https://github.com/cordmin/Hantigravity)) | 순수 JS 동적 `app.asar` 패처, Pretendard Variable 폰트 내장, 모델 사용량 위젯, 확장 번역 사전(1,400+ 항목) 및 정교한 DOM 번역 엔진 고도화 | MIT License |
| **본 수정자 (Kortigravity Maintainer)** | **yangphago** ([roughkyo/kortigravity](https://github.com/roughkyo/kortigravity)) | 백그라운드 상주 제거(원샷 실행 구조), 버전 독립적 동적 패치 엔진 v4 재설계, 한영 병기·순수 한글·영문 3모드 통합, `yangphago` 테마 및 미번역 UI 스캐너 추가 | MIT License |
| **내장 폰트 원저작자** | **Kil Hyung-jin (orioncactus)** ([Pretendard](https://github.com/orioncactus/pretendard)) | 한글 UI용 가변 폰트(`PretendardVariable.woff2`) 제공 | SIL OFL 1.1 |

---

## 수정 의도 (Why Kortigravity?)

이 프로젝트는 기존 한글 패치들을 실제로 사용하며 느낀 불편과 보안·유지보수 관점의 요구를 해결하기 위해 수정·제작되었습니다.

1. **백그라운드 상주 없는 투명한 원샷(One-Shot) 구조**
   - 한글 패치 도구가 PC에 상주하며 백그라운드 프로세스나 Windows 시작 프로그램으로 계속 실행되거나, 외부 저장소에서 자동으로 파일을 받아 덮어쓰는 방식은 바람직하지 않다고 판단했습니다.
   - `kortigravity.bat`을 **실행할 때만** 현재 설치된 버전에 맞춰 패치·업데이트를 수행하고 **즉시 종료**되는 투명한 구조를 채택했습니다.
2. **Antigravity 버전 업데이트에 강한 동적 패치 최적화**
   - Antigravity는 업데이트가 잦고, 업데이트할 때마다 내부 파일(`dist/utils.js` 등)의 함수 위치나 변수명이 달라져 기존 문자열 치환 방식의 패치가 어긋날 수 있습니다(실제로 v2.38.0에서 기존 `dist/utils.js` 앵커 오매칭 확인).
   - 내부 구현에 의존하는 대신 `package.json` 진입점 부트스트랩 + `preload.js` 자동 탐지 방식의 동적 패치 엔진(v4)으로 재설계하고, 호환성 사전 진단(`--diagnose`)과 미번역 UI 스캐너(`Ctrl+Shift+U`)를 더해 버전이 올라가도 한글화를 지속적으로 유지할 수 있도록 최적화했습니다.
3. **두 오픈소스 프로젝트의 장점 결합**
   - `hermits-diner/antigravity-korean`의 강점(**한영 병기 모드**, `Ctrl+Shift+L` 전환, 선택형 전역 규칙)과 `cordmin/Hantigravity`의 강점(**동적 ASAR 패치**, **Pretendard 내장**, **모델 사용량 위젯**, **방대한 번역 사전**)을 한곳에 통합했습니다.
4. **시인성을 개선한 `yangphago` 커스텀 테마 반영**
   - 기본 UI에서 사이드바 `Projects` 목록의 프로젝트 폴더명이 연한 회색으로 표시되어 하위 대화 제목보다 오히려 흐리게 보이는 점을 개선해, 프로젝트 글꼴을 **완전한 검은색(`#000000`) + 볼드(`700`)**(다크 모드에서는 순수 흰색 `#ffffff` + 볼드)로 강조했습니다.
   - 대화창에서 내가 입력한 프롬프트 말풍선을 **메신저 대화 스타일의 연한 파란색(`#D8E9FF`, 테두리 `#9CC2FF`)**(다크 모드에서는 은은한 코발트 틴트)으로 구분해 AI 응답과 한눈에 구분되도록 개선했습니다.

---

## 주요 특징

1. **백그라운드 상주 ZERO (원샷 실행 → 완료 즉시 종료)**
   - 백그라운드 감시 프로세스, Windows 시작 프로그램 레지스트리 등록, 타인 저장소 원격 자동 덮어쓰기를 모두 제거했습니다.
   - Antigravity가 업데이트되어 한글 패치가 풀리면 `kortigravity.bat`을 한 번 실행해 재패치하고 바로 종료됩니다.
   - 빠른 원샷 커맨드도 지원합니다: `kortigravity.bat -Quick` (또는 `-Quick -Mode bilingual`)

2. **버전 업데이트에 강한 동적 패치 엔진 v4 (`patch_asar.js`)**
   - 기존 방식처럼 `dist/utils.js`, `dist/tray.js`, `dist/updater.js`, `dist/ipcHandlers.js` 내부의 특정 줄/변수명(`electron_1`, `const hubContents = ...`)에 의존하지 않습니다.
   - `package.json`의 `main` 진입점을 부트스트랩(`dist/__kortigravity_boot.js`)으로 감싸 Electron 표준 API(`Menu`, `dialog`, `Notification`, `ipcMain`)를 래핑하고, `preload.js`에서 보내는 `__kg_i18n:preload-ready` 신호로 정확한 Hub `WebContents`에만 번역기를 주입합니다.
   - 덕분에 **Antigravity v2.38.0에서 발생하던 `dist/utils.js` 앵커 오매칭 버그를 해결**했고, 향후 업데이트에서도 높은 호환성을 유지합니다.
   - `--diagnose` 명령으로 패치 전 `app.asar`를 수정하지 않고 호환성을 미리 점검할 수 있습니다.

3. **3가지 언어 모드 실시간 전환 (`한글` · `한영 병기` · `English`)**
   - 좌측 하단 사이드바 위젯 `[한글 | 병기 | EN]`, 상단 메뉴바 `언어`, 또는 단축키 **`Ctrl + Shift + L`**로 즉시 순환 전환할 수 있습니다.
   - 통합 사전(`korean_dict.json`: 1,490+ 번역 항목, 290+ 병기 항목)과 Pretendard Variable 폰트를 내장합니다.

4. **`yangphago` 커스텀 테마**
   - **사이드바 프로젝트 강조**: 왼쪽 네비게이터의 프로젝트 폴더 이름을 라이트 모드에서 **완전한 검은색(`#000000`) + 볼드(`700`)**, 다크 모드에서 **순수 흰색(`#ffffff`) + 볼드(`700`)**으로 즉시 적용합니다(`data-sidebar-section-drop-id` 기반 순수 CSS + 폴백 감지로 가상 스크롤 시에도 지연 없음).
   - **메신저형 프롬프트 말풍선**: 내가 입력한 프롬프트(`[data-testid="user-message-bubble"]`)를 연한 스카이블루(`#D8E9FF`, 테두리 `#9CC2FF`, 텍스트 `#0B1F44`) 말풍선으로 강조해 AI 응답과 확실하게 구분합니다.
   - 상단 메뉴바 `언어 → 테마: yangphago / 기본`으로 언제든 즉시 전환할 수 있습니다.

5. **업데이트 유지보수용 미번역 UI 스캐너 (`Ctrl + Shift + U`)**
   - 새 버전 업데이트 후 미번역 영문 버튼·메뉴가 보이면 앱 안에서 **`Ctrl + Shift + U`**를 누르세요.
   - 현재 화면의 미번역 UI 후보를 JSON 형태로 자동 추출해 클립보드와 DevTools 콘솔에 출력합니다.

---

## 사용 방법 (Windows)

1. **`kortigravity.bat`**을 실행합니다.
   - Node.js가 없어도 설치된 `Antigravity.exe` 런타임을 자동 재활용합니다.
   - **다중 드라이브·사용자 지정 경로 자동 탐지**: `C:` 드라이브 기본 경로뿐 아니라 **`D:` 등 다른 드라이브**, `Program Files`, 레지스트리·바로가기·실행 중인 프로세스에서 Antigravity 설치 위치를 자동으로 찾습니다.
   - 특수한 폴더에 설치되어 자동 탐지가 되지 않거나 여러 설치본 중 선택해야 할 경우 메뉴 **`[P]`**에서 탐색기 폴더 선택 창 또는 경로 붙여넣기로 바로 지정할 수 있습니다.
   - `Program Files` 등 쓰기 권한이 필요한 폴더에 설치된 경우 자동으로 권한을 점검하고 관리자 권한(UAC) 재실행을 안내합니다.
2. 원하는 메뉴를 선택합니다:
   - `[1]` 한글 패치 적용 / 업데이트 (`순수 한글 + yangphago 테마`)
   - `[2]` 한영 병기 패치 적용 / 업데이트 (`한영 병기 + yangphago 테마`)
   - `[3]` 세부 옵션 선택 적용 (언어 · 테마 · 모델 사용량 위젯 · 선택형 `GEMINI.md`)
   - `[4]` 현재 Antigravity 호환성 진단 (읽기 전용)
   - `[5]` 영문 원본 복원 (`app.asar.original.bak` 복구)
   - `[P]` Antigravity 설치 경로 변경 / 직접 지정 (`D:\...` 등)

### 원샷 CLI 옵션 (빠른 재패치용)
```bat
kortigravity.bat -Quick
kortigravity.bat -Quick -Mode bilingual -Theme yangphago
kortigravity.bat -Quick -AppDir "D:\Programs\Antigravity"
kortigravity.bat -Diagnose
kortigravity.bat -Restore
```

---

## 참고 자료 (References)

본 프로젝트 제작 시 아래 오픈소스 및 커뮤니티 자료를 참고했습니다.

1. [hermits-diner/antigravity-korean](https://github.com/hermits-diner/antigravity-korean) — 원조 오픈소스 한글 패치 (MIT License)
2. [Antigravity App v2.31.0 한글화 - BESTTECH](https://besttech.tistory.com/entry/Antigravity-App-v2300)
3. [구글 안티그래비티 비공식 한글패치 · DoRms](https://dorms.school/apps/3947b982-e500-43b2-83bb-7f663a84cc55?c=d2b3953d-cb81-45a5-98b4-ef14e18b8f95)

## 라이선스 및 출처

본 프로젝트는 MIT 라이선스를 따르며, 아래 오픈소스 프로젝트들의 기여를 바탕으로 제작되었습니다.

- **원 저작자**: [hermits-diner/antigravity-korean](https://github.com/hermits-diner/antigravity-korean) — MIT License
- **상위 확장 프로젝트**: [cordmin/Hantigravity](https://github.com/cordmin/Hantigravity) — MIT License
- **내장 폰트**: [Pretendard Variable](https://github.com/orioncactus/pretendard) — SIL OFL 1.1 ([OFL.txt](patch_files/fonts/OFL.txt))
- **본 프로젝트**: [roughkyo/kortigravity](https://github.com/roughkyo/kortigravity) (yangphago) — MIT License ([LICENSE](LICENSE))
