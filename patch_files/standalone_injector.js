(function () {
  'use strict';

  if (window.__ag_i18n_v3_installed) return;
  window.__ag_i18n_v3_installed = true;

  // ---------------------------------------------------------------------------
  // 1. Language Mode & Theme State (Kortigravity: korean | bilingual | off + yangphago)
  // ---------------------------------------------------------------------------
  const MODES = {
    KOREAN: 'korean',
    BILINGUAL: 'bilingual',
    OFF: 'off',
  };
  const THEMES = {
    YANGPHAGO: 'yangphago',
    DEFAULT: 'default',
  };
  const STORAGE_MODE_KEY = 'antigravity_i18n_mode';
  const STORAGE_THEME_KEY = 'kortigravity_theme';
  const STORAGE_USAGE_KEY = 'ag_model_usage_cache_v3';

  function normalizeMode(raw) {
    if (raw === MODES.OFF || raw === 'english' || raw === 'en') return MODES.OFF;
    if (raw === MODES.BILINGUAL || raw === 'bi') return MODES.BILINGUAL;
    return MODES.KOREAN;
  }

  function normalizeTheme(raw) {
    if (raw === THEMES.DEFAULT || raw === 'off' || raw === 'none') return THEMES.DEFAULT;
    return THEMES.YANGPHAGO;
  }

  function isTranslationActive() {
    return currentMode === MODES.KOREAN || currentMode === MODES.BILINGUAL;
  }

  function readStoredMode() {
    try {
      const saved = localStorage.getItem(STORAGE_MODE_KEY);
      if (saved) return normalizeMode(saved);
    } catch (_e) {}
    const cfg = window.__ag_i18n_config;
    if (cfg && cfg.mode) return normalizeMode(cfg.mode);
    if (window.__default_lang_mode) return normalizeMode(window.__default_lang_mode);
    return MODES.KOREAN;
  }

  function readStoredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved) return normalizeTheme(saved);
    } catch (_e) {}
    const cfg = window.__ag_i18n_config;
    if (cfg && cfg.theme) return normalizeTheme(cfg.theme);
    if (cfg && cfg.dict && cfg.dict.theme) return normalizeTheme(cfg.dict.theme);
    return THEMES.YANGPHAGO;
  }

  let currentMode = readStoredMode();
  let currentTheme = readStoredTheme();
  const SHOW_USAGE_WIDGET = !(
    window.__ag_i18n_config &&
    window.__ag_i18n_config.dict &&
    window.__ag_i18n_config.dict.showUsageWidget === false
  );

  // ---------------------------------------------------------------------------
  // 2. Dictionary (korean_dict.json merged over built-in core defaults)
  // ---------------------------------------------------------------------------
  const BUILTIN_EXACT = {
    'File': '파일',
    'Edit': '편집',
    'View': '보기',
    'Window': '창',
    'Help': '도움말',
    'Workspace': '워크스페이스',
    'New Window': '새 창',
    'Toggle Sidebar': '사이드바 전환',
    'Collapse sidebar': '사이드바 접기',
    'Expand sidebar': '사이드바 펼치기',
    'Command Palette': '명령 팔레트',
    'View Usage': '사용량 보기',
    'Usage': '사용량',
    'New Conversation': '새 대화',
    'Projects': '프로젝트',
    'Not in Project': '프로젝트 외',
    'Scheduled Tasks': '예약된 작업',
    'Automations': '자동화',
    'Skills & Customizations': '스킬 및 커스터마이징',
    'Customizations': '커스터마이징',
    'Plugins': '플러그인',
    'Marketplace': '마켓플레이스',
    'Settings': '설정',
    'Conversations': '대화',
    'General': '일반',
    'Application': '앱 설정',
    'Appearance': '화면 및 테마',
    'Chat Settings': '채팅 설정',
    'Shortcuts': '단축키',
    'Feedback': '피드백',
    'Account': '계정',
    'Model & Usage': '모델 및 사용량',
    'Models & Usage': '모델 및 사용량',
    'Daily limit': '5시간 한도',
    'Weekly limit': '주간 한도',
    'Save': '저장',
    'Cancel': '취소',
    'Close': '닫기',
    'Delete': '삭제',
    'Confirm': '확인',
    'Approve': '승인',
    'Reject': '거절',
    'Proceed': '진행',
    'Send': '전송',
    'Copy': '복사',
    'Copied': '복사됨',
    'Search': '검색',
    'Thinking': '생각하는 중',
    'Thinking...': '생각하는 중...',
    'Thinking…': '생각하는 중...',
    'Working': '작업 중',
    'Working...': '작업 중...',
    'See all': '모두 보기',
    'See less': '접기',
    'Maximize Pane': '패널 최대화',
    'Restore Pane': '패널 복원',
    'Minimize Pane': '패널 최소화',
    'Close Pane': '패널 닫기',
    'Split': '분할',
    'Split Right': '오른쪽으로 분할',
    'Split Down': '아래로 분할',
    'Split Left': '왼쪽으로 분할',
    'Split Up': '위로 분할',
    'Replace with New': '새 항목으로 교체',
    'Customize Sections': '섹션 사용자 지정',
    'Pull Requests': '풀 리퀘스트',
    'Copy Project Name': '프로젝트 이름 복사',
    'Project Settings': '프로젝트 설정',
    'Show in File Explorer': '파일 탐색기에서 보기',
    "How loud Antigravity's voice is.": 'Antigravity 음성의 크기입니다.',
    'Code Preview': '코드 미리보기',
    'Enter always submits. This adds a second shortcut.': 'Enter 키는 항상 전송됩니다. 추가 단축키를 설정합니다.',
    'Search shortcuts...': '단축키 검색...',
    'Search shortcuts…': '단축키 검색...',
    'Search or enter a URL': '검색 또는 URL 입력',
    'Search or enter a URL...': '검색 또는 URL 입력...',
    'Permissions': '권한',
    'Configure what the agent can do in local and remote conversations.': '로컬 및 원격 대화에서 에이전트가 수행할 수 있는 작업을 설정합니다.',
    'Controls permissions for remote conversations.': '원격 대화의 권한을 제어합니다.',
    'Create New Project': '새 프로젝트 생성',
    'Create a project on this computer or remotely.': '이 컴퓨터 또는 원격에서 프로젝트를 생성합니다.',
    "Create a project on a machine you reach over SSH. It opens in that host's own window.": 'SSH로 연결하는 머신에 프로젝트를 생성합니다. 해당 호스트의 별도 창에서 열립니다.',
    'Customize Sidebar': '사이드바 사용자 지정',
    'Updated': '업데이트됨',
    'Seasonal touches': '시즌 효과',
    'Small holiday details through Jan 1': '1월 1일까지 소소한 연말연시 디테일을 표시합니다',
    'API Keys': 'API 키',
    'API Key': 'API 키',
    'Gemini API Key': 'Gemini API 키',
    'Change...': '변경...',
    'Change…': '변경...',
    'Select a folder.': '폴더를 선택합니다.',
    'Select a folder': '폴더 선택',
    'Status': '상태',
    'Last Updated': '최근 업데이트',
    'Archived Only': '보관된 항목만',
    'None': '없음',
    'Auto Pin': '자동 고정',
    'Any time': '전체 기간',
    'Show Automations': '자동화 표시',
    'Show Plugins': '플러그인 표시',
    'Mark All as Read': '모두 읽음으로 표시',
    'Project + Worktree': '프로젝트 + 워크트리',
    'Worktree': '워크트리',
    'Upload to Agent': '에이전트에 업로드',
    'Mark Unread': '읽지 않음으로 표시',
    'Mark Read': '읽음으로 표시',
    'Mark as Unread': '읽지 않음으로 표시',
    'Mark as Read': '읽음으로 표시',
    'Fork in Current Folder': '현재 폴더에서 분기',
    'Fork in New Worktree': '새 워크트리에서 분기',
    'Are you sure you want to delete this conversation? This action cannot be undone.': '이 대화를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    'Project already exists': '프로젝트가 이미 존재합니다',
    'Create New': '새로 만들기',
    'Use Existing': '기존 항목 사용',
    'already exists for this folder. Would you like to continue using it or make a new one?': '프로젝트가 이 폴더에 이미 존재합니다. 기존 프로젝트를 계속 사용하시겠습니까, 아니면 새 프로젝트를 만드시겠습니까?',
    'Automatically pin conversations when you send a message. Unpin as needed to keep your Pinned list focused.': '메시지를 보내면 대화를 자동으로 고정합니다. 고정 목록을 깔끔하게 유지하려면 필요에 따라 고정을 해제하세요.',
    'Repo': '저장소',
    'Configure global network secrets and environment variables for your remote environments.': '원격 환경에서 사용할 전역 네트워크 보안 키와 환경 변수를 설정합니다.',
    'Network secrets': '네트워크 보안 키',
    '+ Add secret': '+ 보안 키 추가',
    'Add secret': '보안 키 추가',
    'Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.': '환경 내부에는 노출되지 않으며, 허용된 호스트로의 요청에만 프록시를 통해 주입됩니다.',
    'No global network secrets saved yet.': '저장된 전역 네트워크 보안 키가 아직 없습니다.',
    'No project network secrets saved yet.': '저장된 프로젝트 네트워크 보안 키가 아직 없습니다.',
    'No network secrets saved yet.': '저장된 네트워크 보안 키가 아직 없습니다.',
    'Environment variables': '환경 변수',
    '+ Add variable': '+ 변수 추가',
    'Add variable': '변수 추가',
    'Available directly inside your environment. Code running in the environment can read these values.': '환경 내부에서 직접 사용할 수 있으며, 환경에서 실행되는 코드가 이 값을 읽을 수 있습니다.',
    'No global environment variables saved yet.': '저장된 전역 환경 변수가 아직 없습니다.',
    'No project environment variables saved yet.': '저장된 프로젝트 환경 변수가 아직 없습니다.',
    'No environment variables saved yet.': '저장된 환경 변수가 아직 없습니다.',
    'Welcome to Antigravity!': 'Antigravity에 오신 것을 환영합니다!',
    'Welcome to Antigravity': 'Antigravity에 오신 것을 환영합니다',
    'Copy sign-in link': '로그인 링크 복사',
    'Trouble signing in? Enter authorization code': '로그인에 문제가 있나요? 인증 코드 입력',
    'Use Business Account': '비즈니스 계정 사용',
    'Having trouble signing in?': '로그인에 문제가 있나요?',
    'There was an unexpected issue setting up your account.': '계정을 설정하는 중 예기치 않은 문제가 발생했습니다.',
    'Continue with different account': '다른 계정으로 계속',
    'Invalid Media': '잘못된 미디어',
    'Maximum number of attachments reached': '최대 첨부 파일 개수에 도달했습니다',
    'Maximum number of attachments reached.': '최대 첨부 파일 개수에 도달했습니다.',
  };

  const BUILTIN_PLACEHOLDERS = {
    'Ask a question, describe a task, or use / for commands': '질문하거나 작업을 설명하세요 (명령어: /)',
    'Ask anything, @ to mention, / for actions': '무엇이든 물어보세요 (@ 멘션, / 명령어)',
    'Ask anything, @ to mention, / for commands': '무엇이든 물어보세요 (@ 멘션, / 명령어)',
    'Search...': '검색...',
    'Search shortcuts...': '단축키 검색...',
    'Search shortcuts…': '단축키 검색...',
    'Search or enter a URL': '검색 또는 URL 입력',
    'Search or enter a URL...': '검색 또는 URL 입력...',
    'Enter API key': 'API 키 입력',
    'Enter API key...': 'API 키 입력...',
    'Filter...': '필터...',
    'Type a message...': '메시지를 입력하세요...',
  };

  const PLACEHOLDERS = Object.assign(
    Object.create(null),
    BUILTIN_PLACEHOLDERS,
    (window.__ag_i18n_config && window.__ag_i18n_config.dict && window.__ag_i18n_config.dict.placeholders) || {}
  );
  const EXACT = Object.assign(
    Object.create(null),
    BUILTIN_EXACT,
    PLACEHOLDERS,
    (window.__ag_i18n_config && window.__ag_i18n_config.dict && window.__ag_i18n_config.dict.exact) || {}
  );

  const PLACEHOLDERS_LOWER = Object.create(null);
  for (const pk in PLACEHOLDERS) {
    if (!Object.prototype.hasOwnProperty.call(PLACEHOLDERS, pk)) continue;
    const pv = PLACEHOLDERS[pk];
    if (typeof pv === 'string') {
      PLACEHOLDERS_LOWER[pk.toLowerCase()] = pv;
    }
  }

  const BILINGUAL_OVERRIDES = Object.assign(
    Object.create(null),
    (window.__ag_i18n_config && window.__ag_i18n_config.dict && window.__ag_i18n_config.dict.bilingualOverrides) || {}
  );
  const BILINGUAL_LOWER = Object.create(null);
  const EXACT_LOWER = Object.create(null);
  const TRANSLATED_VALUES = new Set();

  for (const bk in BILINGUAL_OVERRIDES) {
    if (!Object.prototype.hasOwnProperty.call(BILINGUAL_OVERRIDES, bk)) continue;
    const bv = BILINGUAL_OVERRIDES[bk];
    if (typeof bv !== 'string') continue;
    TRANSLATED_VALUES.add(bv);
    const lbk = bk.toLowerCase();
    if (!(lbk in BILINGUAL_LOWER)) BILINGUAL_LOWER[lbk] = bv;
  }

  for (const k in EXACT) {
    if (!Object.prototype.hasOwnProperty.call(EXACT, k)) continue;
    const val = EXACT[k];
    if (typeof val !== 'string') continue;
    TRANSLATED_VALUES.add(val);
    const lk = k.toLowerCase();
    if (!(lk in EXACT_LOWER)) EXACT_LOWER[lk] = val;
  }

  function formatBilingualIfAppropriate(orig, ko) {
    if (currentMode !== MODES.BILINGUAL) return ko;
    if (!ko || !orig || ko === orig) return ko;
    if (orig.length > 28) return ko;
    if (/[.?!\r\n]/.test(orig) || /[()]/.test(ko) || /[()]/.test(orig)) return ko;
    if (!/[A-Za-z]/.test(orig)) return ko;
    return ko + ' (' + orig + ')';
  }

  function lookupExact(text) {
    if (!text) return null;
    const lk = text.toLowerCase();
    if (currentMode === MODES.BILINGUAL) {
      if (Object.prototype.hasOwnProperty.call(BILINGUAL_OVERRIDES, text)) return BILINGUAL_OVERRIDES[text];
      if (Object.prototype.hasOwnProperty.call(BILINGUAL_LOWER, lk)) return BILINGUAL_LOWER[lk];
    }
    if (Object.prototype.hasOwnProperty.call(EXACT, text)) return formatBilingualIfAppropriate(text, EXACT[text]);
    if (Object.prototype.hasOwnProperty.call(EXACT_LOWER, lk)) return formatBilingualIfAppropriate(text, EXACT_LOWER[lk]);
    const cleaned = text.replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/[\u00A0\s]+/g, ' ').trim();
    if (cleaned && cleaned !== text) {
      const clk = cleaned.toLowerCase();
      if (currentMode === MODES.BILINGUAL) {
        if (Object.prototype.hasOwnProperty.call(BILINGUAL_OVERRIDES, cleaned)) return BILINGUAL_OVERRIDES[cleaned];
        if (Object.prototype.hasOwnProperty.call(BILINGUAL_LOWER, clk)) return BILINGUAL_LOWER[clk];
      }
      if (Object.prototype.hasOwnProperty.call(EXACT, cleaned)) return formatBilingualIfAppropriate(cleaned, EXACT[cleaned]);
      if (Object.prototype.hasOwnProperty.call(EXACT_LOWER, clk)) return formatBilingualIfAppropriate(cleaned, EXACT_LOWER[clk]);
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // 3. Dynamic Pattern Translators (UI + Quota + Live Agent Activity)
  // ---------------------------------------------------------------------------
  function formatTimeKo(str) {
    if (!str) return '';
    return str
      .replace(/<\s*1\s*m\b/gi, '1분 이내')
      .replace(/(\d+)\s*weeks?/gi, '$1주')
      .replace(/(\d+)\s*days?/gi, '$1일')
      .replace(/(\d+)\s*hours?/gi, '$1시간')
      .replace(/(\d+)\s*hrs?/gi, '$1시간')
      .replace(/(\d+)\s*minutes?/gi, '$1분')
      .replace(/(\d+)\s*mins?/gi, '$1분')
      .replace(/(\d+)\s*seconds?/gi, '$1초')
      .replace(/(\d+)\s*secs?/gi, '$1초')
      .replace(/(\d+)d\b/gi, '$1일')
      .replace(/(\d+)h\b/gi, '$1시간')
      .replace(/(\d+)m\b/gi, '$1분')
      .replace(/(\d+)s\b/gi, '$1초')
      .replace(/,\s*/g, ' ')
      .replace(/\band\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  const SHORTCUT_SUFFIX_RE = /^(.+?)\s*\(((?:Ctrl|Cmd|Command|Alt|Opt|Option|Shift|Meta|⌘|⌃|⌥|⇧|Esc|Tab|Enter|Space|F\d+)(?:[\s+][^+)]+)*)\)$/i;

  const DYNAMIC_PATTERNS = [
    {
      regex: /^You have used some of your weekly limit, it will fully refresh in (.*?)\.?$/i,
      replacer: (_, time) => `주간 한도를 일부 사용했습니다. ${formatTimeKo(time)} 후 완전히 초기화됩니다.`,
    },
    {
      regex: /^You have used some of your (?:5-hour|daily) limit, it will fully refresh in (.*?)\.?$/i,
      replacer: (_, time) => `5시간 한도를 일부 사용했습니다. ${formatTimeKo(time)} 후 완전히 초기화됩니다.`,
    },
    {
      regex: /^You have used all of your weekly limit, it will refresh in (.*?)\.?$/i,
      replacer: (_, time) => `주간 한도를 모두 사용했습니다. ${formatTimeKo(time)} 후 초기화됩니다.`,
    },
    {
      regex: /^You have used all of your (?:5-hour|daily) limit, it will refresh in (.*?)\.?$/i,
      replacer: (_, time) => `5시간 한도를 모두 사용했습니다. ${formatTimeKo(time)} 후 초기화됩니다.`,
    },
    {
      regex: /^Daily limit,\s*resets in\s*(.*?)\.?$/i,
      replacer: (_, time) => `5시간 한도 · ${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^Weekly limit,\s*resets in\s*(.*?)\.?$/i,
      replacer: (_, time) => `주간 한도 · ${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^(\d+)([smhd])\s+limit,\s*resets in\s*(.*?)\.?$/i,
      replacer: (_, n, u, time) => `${formatTimeKo(n + u)} 한도 · ${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^(\d+)([smhd])\s+limit$/i,
      replacer: (_, n, u) => `${formatTimeKo(n + u)} 한도`,
    },
    {
      regex: /^(?:Fully\s+)?(?:refreshes|resets)\s+in\s+<\s*1m\.?$/i,
      replacer: () => '1분 이내 초기화',
    },
    {
      regex: /^(?:Fully\s+)?(?:refreshes|resets)\s+in\s+(.*?)\.?$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^(?:Refreshes|Resets)\s+at\s+(.*?)\.?$/i,
      replacer: (_, time) => `${time}에 초기화`,
    },
    {
      regex: /^([\d.]+)%\s*of the customization budget is available\.?$/i,
      replacer: (_, pct) => `커스터마이징 용량의 ${pct}%를 사용할 수 있습니다.`,
    },
    {
      regex: /^([\d.]+)%\s*(?:left|remaining)$/i,
      replacer: (_, pct) => `${pct}% 남음`,
    },
    {
      regex: /^([\d.]+)%\s*used$/i,
      replacer: (_, pct) => `${pct}% 사용됨`,
    },
    {
      regex: /^([\d.]+)%\s*available$/i,
      replacer: (_, pct) => `${pct}% 사용 가능`,
    },
    {
      regex: /^Your plan:\s*(.*)$/i,
      replacer: (_, plan) => `현재 플랜: ${plan}`,
    },
    {
      regex: /^Version\s+([\d.]+.*)$/i,
      replacer: (_, ver) => `버전 ${ver}`,
    },
    {
      regex: /^Plugin:\s*(.*)$/i,
      replacer: (_, plugin) => `플러그인: ${plugin}`,
    },
    {
      regex: /^Show (\d+) breakdowns?$/i,
      replacer: (_, num) => `세부 내역 ${num}개 보기`,
    },
    {
      regex: /^([\d,]+)\s*\/\s*([\d,]+)\s+tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, used, total, pct) => `${used} / ${total} 토큰 (${pct}%)`,
    },
    {
      regex: /^([\d,]+)\s*\/\s*([\d,]+)\s+tokens?$/i,
      replacer: (_, used, total) => `${used} / ${total} 토큰`,
    },
    {
      regex: /^\/\s*([\d,]+)\s+tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, total, pct) => `/ ${total} 토큰 (${pct}%)`,
    },
    {
      regex: /^\/\s*([\d,]+)\s+tokens?$/i,
      replacer: (_, total) => `/ ${total} 토큰`,
    },
    {
      regex: /^([\d,]+)\s+tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, num, pct) => `${num} 토큰 (${pct}%)`,
    },
    {
      regex: /^([\d,]+)\s+tokens?$/i,
      replacer: (_, num) => `${num} 토큰`,
    },
    {
      regex: /^tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, pct) => `토큰 (${pct}%)`,
    },
    {
      regex: /^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+active\s+conversations?\.?$/i,
      replacer: (_, proj, count) => `${proj} (활성 대화 ${count}개 포함)을(를) 영구적으로 삭제합니다.`,
    },
    {
      regex: /^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+conversations?\.?$/i,
      replacer: (_, proj, count) => `${proj} (대화 ${count}개 포함)을(를) 영구적으로 삭제합니다.`,
    },
    {
      regex: /^Permanently delete (.*?)\.?$/i,
      replacer: (_, proj) => `${proj}을(를) 영구적으로 삭제합니다.`,
    },
    {
      regex: /^Thought for (.*?)$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 동안 생각함`,
    },
    {
      regex: /^Thinking for (.*?)$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 동안 생각하는 중`,
    },
    {
      regex: /^See all\s*\((\d+)\)$/i,
      replacer: (_, n) => `모두 보기 (${n})`,
    },
    {
      regex: /^Maximize Pane\s+(.+)$/i,
      replacer: (_, shortcut) => `패널 최대화 ${shortcut}`,
    },
    {
      regex: /^Restore Pane\s+(.+)$/i,
      replacer: (_, shortcut) => `패널 복원 ${shortcut}`,
    },
    {
      regex: /^Ran command:\s*(.+)$/i,
      replacer: (_, cmd) => `명령어 실행 완료: ${cmd}`,
    },
    {
      regex: /^Running command:\s*(.+)$/i,
      replacer: (_, cmd) => `명령어 실행 중: ${cmd}`,
    },
    {
      regex: /^Used MCP tool:\s*(.+)$/i,
      replacer: (_, tool) => `MCP 도구 사용: ${tool}`,
    },
    {
      regex: /^Read resource:\s*(.+)$/i,
      replacer: (_, res) => `리소스 읽기: ${res}`,
    },
    {
      regex: /^Pressing\s+(.+)$/i,
      replacer: (_, key) => `${key} 키 입력 중`,
    },
    {
      regex: /^Found references to\s+(.+)$/i,
      replacer: (_, sym) => `${sym} 참조 검색 완료`,
    },
    {
      regex: /^Captured DOM tree for\s+(.+)$/i,
      replacer: (_, tgt) => `${tgt} DOM 트리 캡처 완료`,
    },
    {
      regex: /^(\d+)\s+files?\s+changed$/i,
      replacer: (_, n) => `변경된 파일 ${n}개`,
    },
    {
      regex: /^(\d+)\s+agents?\s+running$/i,
      replacer: (_, n) => `에이전트 ${n}개 실행 중`,
    },
    {
      regex: /^No agents running$/i,
      replacer: () => '실행 중인 에이전트 없음',
    },
    {
      regex: /^(\d+)\s+(seconds?|minutes?|hours?|days?|weeks?|months?)\s+ago$/i,
      replacer: (_, n, unit) => `${formatTimeKo(n + ' ' + unit)} 전`,
    },
    {
      regex: /^Updated\s+(just now|today|yesterday|어제|오늘|방금\s*전|\d+\s*(?:초|분|시간|일|주|개월)\s*전|(?:오전|오후)\s*\d{1,2}:\d{2}(?::\d{2})?|\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?|\d{4}[./-]\s*\d{1,2}[./-]\s*\d{1,2}\.?|\d{1,2}월\s*\d{1,2}일|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?|\d+\s*(?:[smhdw]|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?)\s*ago)$/i,
      replacer: (_, rawTime) => {
        const t = rawTime.trim();
        if (/^just now$/i.test(t)) return '방금 업데이트됨';
        if (/^today$/i.test(t)) return '오늘 업데이트됨';
        if (/^yesterday$/i.test(t)) return '어제 업데이트됨';
        if (/^(?:어제|오늘|방금\s*전|\d+\s*(?:초|분|시간|일|주|개월)\s*전)$/.test(t)) return `${t} 업데이트됨`;
        const agoMatch = /^(\d+)\s*([smhdw]|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?)\s*ago$/i.exec(t);
        if (agoMatch) return `${formatTimeKo(agoMatch[1] + ' ' + agoMatch[2])} 전 업데이트됨`;
        return `업데이트: ${t}`;
      },
    },
    {
      regex: /^(\d+)\s+tools?$/i,
      replacer: (_, n) => `도구 ${n}개`,
    },
    {
      regex: /^(\d+)\s+skills?$/i,
      replacer: (_, n) => `스킬 ${n}개`,
    },
    {
      regex: /^(\d+)\s+rules?$/i,
      replacer: (_, n) => `규칙 ${n}개`,
    },
    {
      regex: /^(\d+)\s+plugins?$/i,
      replacer: (_, n) => `플러그인 ${n}개`,
    },
    {
      regex: /^(\d+)\s+servers?$/i,
      replacer: (_, n) => `서버 ${n}개`,
    },
    {
      regex: /^(\d+)\s+results?$/i,
      replacer: (_, n) => `결과 ${n}개`,
    },
    {
      regex: /^(\d+)\s+selected$/i,
      replacer: (_, n) => `${n}개 선택됨`,
    },
    {
      regex: /^(\d+d\s+\d+h(?:\s+\d+m)?|\d+h\s+\d+m(?:\s+\d+s)?|\d+m\s+\d+s|\d+s)$/i,
      replacer: (m) => formatTimeKo(m),
    },
    {
      regex: /^<\s*1s$/i,
      replacer: () => '1초 미만',
    },
    // Welcome / empty chat greeting patterns (all 3 rotating home-greeting variants)
    {
      regex: /^Hey\s+there,\s*what should we build today\??$/i,
      replacer: () => '안녕하세요. 오늘은 무엇을 만들어 볼까요?',
    },
    {
      regex: /^Hey\s+(.+?),\s*what should we build today\??$/i,
      replacer: (_, name) => `안녕하세요, ${name.trim()}님. 오늘은 무엇을 만들어 볼까요?`,
    },
    {
      regex: /^Welcome back,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `다시 오셨군요, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Welcome back\.?\s*Where should we pick up\??$/i,
      replacer: () => '다시 오셨군요. 어디서부터 이어갈까요?',
    },
    {
      regex: /^Good to see you,\s*(.+?)\.\s*What(?:'s| is) next\??$/i,
      replacer: (_, name) => `반갑습니다, ${name.trim()}님. 다음은 무엇을 할까요?`,
    },
    {
      regex: /^Good to see you\.?\s*What(?:'s| is) next\??$/i,
      replacer: () => '반갑습니다. 다음은 무엇을 할까요?',
    },
    {
      regex: /^Welcome back,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `다시 오셨군요, ${name.trim()}님.`,
    },
    {
      regex: /^Welcome back[.!]?$/i,
      replacer: () => '다시 오셨군요.',
    },
    {
      regex: /^Where should we pick up\??$/i,
      replacer: () => '어디서부터 이어갈까요?',
    },
    {
      regex: /^Good morning,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `좋은 아침입니다, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Good afternoon,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `좋은 오후입니다, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Good evening,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `좋은 저녁입니다, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Good morning,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `좋은 아침입니다, ${name.trim()}님.`,
    },
    {
      regex: /^Good afternoon,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `좋은 오후입니다, ${name.trim()}님.`,
    },
    {
      regex: /^Good evening,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `좋은 저녁입니다, ${name.trim()}님.`,
    },
    // Feedback page dynamic patterns
    {
      regex: /^Send feedback as\s+(.+)$/i,
      replacer: (_, email) => `${email.trim()} 계정으로 피드백 보내기`,
    },
    {
      regex: /^Visit\s+(?:Legal Help|법적 도움말)\s+to ask for content changes for legal reasons\.?$/i,
      replacer: () => '법적 도움말에서 법적 사유에 따른 콘텐츠 변경을 요청할 수 있습니다.',
    },
    {
      regex: /^(?:Add|추가)\s+(?:your Google AI Studio key|Google AI Studio 키)\s+to use Gemini models at API pricing for chats on this computer\.?$/i,
      replacer: () => 'Google AI Studio 키를 추가하여 이 컴퓨터의 채팅에서 API 요금으로 Gemini 모델을 사용할 수 있습니다.',
    },
    {
      regex: /^(?:Project|프로젝트)\s+(.+?)\s+already exists for this folder\.\s*Would you like to continue using it or make a new one\??$/i,
      replacer: (_, name) => `이 폴더에 ${name.trim()} 프로젝트가 이미 존재합니다. 기존 프로젝트를 계속 사용하시겠습니까, 아니면 새 프로젝트를 만드시겠습니까?`,
    },
    // Network / DNS error dynamic patterns
    {
      regex: /^(?:failed to get load code assist response:\s*)?(?:Get|Post|Put|Delete|Patch|Head)\s+"([^"]+)":\s*dial tcp:\s*lookup\s+([^:\s]+):\s*(?:getaddrinfow:\s*The requested name is valid, but no data of the requested type was found\.?|no such host\.?)$/i,
      replacer: (_, _url, host) => `서버(${host})에 연결할 수 없습니다. 인터넷 연결 또는 DNS 설정을 확인해 주세요.`,
    },
    {
      regex: /^failed to get load code assist response:\s*(.+)$/i,
      replacer: (_, detail) => `코드 어시스트 응답을 불러오지 못했습니다: ${detail}`,
    },
    // Marketplace dynamic patterns
    {
      regex: /^\+?\s*See\s+(\d+)\s+more$/i,
      replacer: (_, n) => `${n}개 더 보기`,
    },
    {
      regex: /^Build applications and shell workflows with the Gemini Interactions API,[\s\S]*$/i,
      replacer: () => 'Gemini Interactions API, Decisions API, Live API, Genie 4 및 Gemini API CLI로 텍스트·이미지·동영상·음성·음악 생성과 에이전트 앱을 구축합니다.',
    },
    {
      regex: /^Robotics skills for any robot: 3D perception,[\s\S]*$/i,
      replacer: () => '3D 인식, 충돌 없는 모션 플래닝, 비주얼 서보잉, sim2real, MuJoCo 시뮬레이션 등 로봇 개발을 위한 스킬을 제공합니다.',
    },
  ];

  // Live agent activity / focus status patterns (applied only to concise single-line UI status labels)
  const ACTIVITY_VERB_PATTERNS = [
    { regex: /^Waiting for\s+(.+)$/, replacer: (_, t) => `${t} 대기 중` },
    { regex: /^Reading\s+(.+)$/, replacer: (_, t) => `${t} 읽는 중` },
    { regex: /^Editing\s+(.+)$/, replacer: (_, t) => `${t} 편집 중` },
    { regex: /^Edited\s+(.+)$/, replacer: (_, t) => `${t} 편집 완료` },
    { regex: /^Writing\s+(.+)$/, replacer: (_, t) => `${t} 작성 중` },
    { regex: /^Wrote\s+(.+)$/, replacer: (_, t) => `${t} 작성 완료` },
    { regex: /^Creating\s+(.+)$/, replacer: (_, t) => `${t} 생성 중` },
    { regex: /^Created\s+(.+)$/, replacer: (_, t) => `${t} 생성 완료` },
    { regex: /^Deleting\s+(.+)$/, replacer: (_, t) => `${t} 삭제 중` },
    { regex: /^Deleted\s+(.+)$/, replacer: (_, t) => `${t} 삭제 완료` },
    { regex: /^Running\s+(.+)$/, replacer: (_, t) => `${t} 실행 중` },
    { regex: /^Executing\s+(.+)$/, replacer: (_, t) => `${t} 실행 중` },
    { regex: /^Executed\s+(.+)$/, replacer: (_, t) => `${t} 실행 완료` },
    { regex: /^Searching\s+(.+)$/, replacer: (_, t) => `${t} 검색 중` },
    { regex: /^Searched\s+(.+)$/, replacer: (_, t) => `${t} 검색 완료` },
    { regex: /^Analyzing\s+(.+)$/, replacer: (_, t) => `${t} 분석 중` },
    { regex: /^Analyzed\s+(.+)$/, replacer: (_, t) => `${t} 분석 완료` },
    { regex: /^Inspecting\s+(.+)$/, replacer: (_, t) => `${t} 확인 중` },
    { regex: /^Checking\s+(.+)$/, replacer: (_, t) => `${t} 점검 중` },
    { regex: /^Verifying\s+(.+)$/, replacer: (_, t) => `${t} 검증 중` },
    { regex: /^Updating\s+(.+)$/, replacer: (_, t) => `${t} 업데이트 중` },
    { regex: /^Modifying\s+(.+)$/, replacer: (_, t) => `${t} 수정 중` },
    { regex: /^Fixing\s+(.+)$/, replacer: (_, t) => `${t} 수정 중` },
    { regex: /^Refactoring\s+(.+)$/, replacer: (_, t) => `${t} 리팩토링 중` },
    { regex: /^Rewriting\s+(.+)$/, replacer: (_, t) => `${t} 재작성 중` },
    { regex: /^Listing\s+(.+)$/, replacer: (_, t) => `${t} 목록 조회 중` },
    { regex: /^Loading\s+(.+)$/, replacer: (_, t) => `${t} 불러오는 중` },
    { regex: /^Installing\s+(.+)$/, replacer: (_, t) => `${t} 설치 중` },
    { regex: /^Downloading\s+(.+)$/, replacer: (_, t) => `${t} 다운로드 중` },
    { regex: /^Fetching\s+(.+)$/, replacer: (_, t) => `${t} 가져오는 중` },
    { regex: /^Extracting\s+(.+)$/, replacer: (_, t) => `${t} 추출 중` },
    { regex: /^Building\s+(.+)$/, replacer: (_, t) => `${t} 빌드 중` },
    { regex: /^Compiling\s+(.+)$/, replacer: (_, t) => `${t} 컴파일 중` },
    { regex: /^Testing\s+(.+)$/, replacer: (_, t) => `${t} 테스트 중` },
    { regex: /^Planning\s+(.+)$/, replacer: (_, t) => `${t} 계획 수립 중` },
    { regex: /^Exploring\s+(.+)$/, replacer: (_, t) => `${t} 탐색 중` },
    { regex: /^Diagnosing\s+(.+)$/, replacer: (_, t) => `${t} 진단 중` },
    { regex: /^Reviewing\s+(.+)$/, replacer: (_, t) => `${t} 검토 중` },
    { regex: /^Summarizing\s+(.+)$/, replacer: (_, t) => `${t} 요약 중` },
    { regex: /^Generating\s+(.+)$/, replacer: (_, t) => `${t} 생성 중` },
    { regex: /^Opening\s+(.+)$/, replacer: (_, t) => `${t} 여는 중` },
    { regex: /^Finding\s+(.+)$/, replacer: (_, t) => `${t} 찾는 중` },
    { regex: /^Locating\s+(.+)$/, replacer: (_, t) => `${t} 위치 확인 중` },
    { regex: /^Adding\s+(.+)$/, replacer: (_, t) => `${t} 추가 중` },
    { regex: /^Removing\s+(.+)$/, replacer: (_, t) => `${t} 제거 중` },
    { regex: /^Cleaning\s+(.+)$/, replacer: (_, t) => `${t} 정리 중` },
    { regex: /^Applying\s+(.+)$/, replacer: (_, t) => `${t} 적용 중` },
    { regex: /^Expanding\s+(.+)$/, replacer: (_, t) => `${t} 확장 중` },
    { regex: /^Bundling\s+(.+)$/, replacer: (_, t) => `${t} 번들링 중` },
    { regex: /^Rebuilding\s+(.+)$/, replacer: (_, t) => `${t} 재구성 중` },
  ];

  function translateString(trimmed, allowActivityVerbs) {
    if (!trimmed) return null;
    if (TRANSLATED_VALUES.has(trimmed)) return null;

    const exact = lookupExact(trimmed);
    if (exact) return exact;

    const shortcutMatch = SHORTCUT_SUFFIX_RE.exec(trimmed);
    if (shortcutMatch) {
      const baseTranslated = lookupExact(shortcutMatch[1].trim());
      if (baseTranslated) {
        return `${baseTranslated} (${shortcutMatch[2]})`;
      }
    }

    const prefixCmdMatch = /^(Terminal|Browser|Editor|Chat|Conversation|Sidebar|Panel):\s*(.+)$/.exec(trimmed);
    if (prefixCmdMatch) {
      const prefixKo = lookupExact(prefixCmdMatch[1]);
      const restKo = lookupExact(prefixCmdMatch[2].trim());
      if (prefixKo && restKo) {
        return `${prefixKo}: ${restKo}`;
      }
    }

    const showMoreMatch = /^Show\s+(\d+)\s+More$/i.exec(trimmed);
    if (showMoreMatch) {
      return currentMode === MODES.BILINGUAL
        ? showMoreMatch[1] + '개 더 보기 (' + trimmed + ')'
        : showMoreMatch[1] + '개 더 보기';
    }
    const showLessMatch = /^Show\s+(\d+)\s+Less$/i.exec(trimmed);
    if (showLessMatch) {
      return currentMode === MODES.BILINGUAL
        ? showLessMatch[1] + '개 접기 (' + trimmed + ')'
        : showLessMatch[1] + '개 접기';
    }

    for (let i = 0; i < DYNAMIC_PATTERNS.length; i++) {
      const pat = DYNAMIC_PATTERNS[i];
      if (pat.regex.test(trimmed)) {
        return trimmed.replace(pat.regex, pat.replacer);
      }
    }

    // Concise live agent activity / focus text (never touch multi-line prose or long strings)
    if (allowActivityVerbs && trimmed.length >= 6 && trimmed.length <= 96 && !/[\r\n]/.test(trimmed)) {
      for (let i = 0; i < ACTIVITY_VERB_PATTERNS.length; i++) {
        const ap = ACTIVITY_VERB_PATTERNS[i];
        if (ap.regex.test(trimmed)) {
          return trimmed.replace(ap.regex, ap.replacer);
        }
      }
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // 4. Async Pretendard Variable Font Loader & Crisp Typography Styling
  // ---------------------------------------------------------------------------
  let fontLoadStarted = false;

  function loadBundledFontAsync() {
    if (fontLoadStarted) return;
    fontLoadStarted = true;
    try {
      if (
        window.__agI18nBridge &&
        typeof window.__agI18nBridge.getFontBytes === 'function' &&
        typeof FontFace !== 'undefined' &&
        document.fonts
      ) {
        window.__agI18nBridge
          .getFontBytes()
          .then((bytes) => {
            if (!bytes || !bytes.byteLength) return;
            const face = new FontFace('AGPretendard', bytes, {
              weight: '45 920',
              style: 'normal',
              display: 'swap',
            });
            return face.load().then((loaded) => {
              document.fonts.add(loaded);
              if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
                syncStyleFromSettingsButton(cachedSettingsBtn);
              }
            });
          })
          .catch(() => {});
      }
    } catch (_e) {}
  }

  function ensureFontStylesheet() {
    const head = document.head || document.documentElement;
    if (!head) return;
    if (!document.getElementById('ag-i18n-font-style')) {
      const style = document.createElement('style');
      style.id = 'ag-i18n-font-style';
      style.textContent = `
        html.ag-ko-font {
          --font-sans: "AGPretendard", "Pretendard Variable", "Pretendard", "SUIT Variable", "Apple SD Gothic Neo", "Malgun Gothic", -apple-system, BlinkMacSystemFont, sans-serif;
          --font-ui: "AGPretendard", "Pretendard Variable", "Pretendard", "SUIT Variable", "Apple SD Gothic Neo", "Malgun Gothic", -apple-system, BlinkMacSystemFont, sans-serif;
          font-family: var(--font-sans);
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          text-rendering: optimizeLegibility;
          font-synthesis: none;
        }
        html.ag-ko-font body,
        html.ag-ko-font button,
        html.ag-ko-font input,
        html.ag-ko-font select,
        html.ag-ko-font textarea,
        html.ag-ko-font nav,
        html.ag-ko-font aside {
          font-family: var(--font-sans);
          letter-spacing: -0.012em;
          font-synthesis: none;
        }
        html.ag-ko-font body {
          font-weight: 430;
        }
        html.ag-ko-font h1,
        html.ag-ko-font h2,
        html.ag-ko-font h3,
        html.ag-ko-font h4,
        html.ag-ko-font strong,
        html.ag-ko-font b {
          font-weight: 600;
          letter-spacing: -0.018em;
        }
        html.ag-ko-font button,
        html.ag-ko-font a,
        html.ag-ko-font nav,
        html.ag-ko-font aside,
        html.ag-ko-font label,
        html.ag-ko-font [role="menuitem"],
        html.ag-ko-font [role="tab"] {
          word-break: keep-all;
        }
        html.ag-ko-font code,
        html.ag-ko-font pre,
        html.ag-ko-font kbd,
        html.ag-ko-font samp,
        html.ag-ko-font .font-mono,
        html.ag-ko-font [class*="font-mono"],
        html.ag-ko-font .monaco-editor,
        html.ag-ko-font .monaco-editor *,
        html.ag-ko-font .xterm,
        html.ag-ko-font .xterm * {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          letter-spacing: normal;
          word-break: normal;
        }
      `;
      head.appendChild(style);
    }
    syncFontClass();
  }

  function ensureYangphagoStylesheet() {
    const head = document.head || document.documentElement;
    if (!head) return;
    if (!document.getElementById('kg-yangphago-theme-style')) {
      const style = document.createElement('style');
      style.id = 'kg-yangphago-theme-style';
      const projSel =
        '[data-sidebar-section-drop-id]:not([data-sidebar-row-id]):not([data-sidebar-section-drop-id="main-section-header"]):not([data-sidebar-section-drop-id="all"]):not([data-sidebar-section-drop-id="standalone"]):not(:has([data-testid="section-header"])):not(:has(> span.opacity-30))';
      style.textContent = `
        /* =====================================================================
           Kortigravity yangphago theme
           1) Sidebar project names: pure black (#000000) & bold (700)
           2) User prompt bubbles: soft messenger sky-blue (KakaoTalk style)
           ===================================================================== */

        /* 1. Sidebar Project Headers — Light Mode (Pure Black + Bold) */
        html.kg-theme-yangphago ${projSel},
        html.kg-theme-yangphago ${projSel} div,
        html.kg-theme-yangphago ${projSel} p,
        html.kg-theme-yangphago ${projSel} a,
        html.kg-theme-yangphago ${projSel} button,
        html.kg-theme-yangphago ${projSel} span:not([class*="material-"]):not(.material-icons),
        html.kg-theme-yangphago [data-kg-project-row="true"],
        html.kg-theme-yangphago [data-kg-project-row="true"] div,
        html.kg-theme-yangphago [data-kg-project-row="true"] p,
        html.kg-theme-yangphago [data-kg-project-row="true"] a,
        html.kg-theme-yangphago [data-kg-project-row="true"] button,
        html.kg-theme-yangphago [data-kg-project-row="true"] span:not([class*="material-"]):not(.material-icons) {
          color: #000000 !important;
          font-weight: 700 !important;
          opacity: 1 !important;
        }
        html.kg-theme-yangphago ${projSel} svg,
        html.kg-theme-yangphago ${projSel} [class*="material-"],
        html.kg-theme-yangphago [data-kg-project-row="true"] svg,
        html.kg-theme-yangphago [data-kg-project-row="true"] [class*="material-"] {
          color: #000000 !important;
          opacity: 0.92 !important;
        }

        /* 1b. Sidebar Project Headers — Dark Mode (Pure White + Bold) */
        html.kg-theme-yangphago.kg-surface-dark ${projSel},
        html.kg-theme-yangphago.kg-surface-dark ${projSel} div,
        html.kg-theme-yangphago.kg-surface-dark ${projSel} p,
        html.kg-theme-yangphago.kg-surface-dark ${projSel} a,
        html.kg-theme-yangphago.kg-surface-dark ${projSel} button,
        html.kg-theme-yangphago.kg-surface-dark ${projSel} span:not([class*="material-"]):not(.material-icons),
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"],
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"] div,
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"] p,
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"] a,
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"] button,
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"] span:not([class*="material-"]):not(.material-icons) {
          color: #ffffff !important;
          font-weight: 700 !important;
          opacity: 1 !important;
        }
        html.kg-theme-yangphago.kg-surface-dark ${projSel} svg,
        html.kg-theme-yangphago.kg-surface-dark ${projSel} [class*="material-"],
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"] svg,
        html.kg-theme-yangphago.kg-surface-dark [data-kg-project-row="true"] [class*="material-"] {
          color: #ffffff !important;
          opacity: 0.95 !important;
        }

        /* 2. User Prompt Bubble — Light Mode (Soft Messenger Sky-Blue) */
        html.kg-theme-yangphago [data-testid="user-input-step"] :has(> [data-testid="user-message-bubble"]) {
          background: #9CC2FF !important;
          border-radius: 14px !important;
          box-shadow: 0 1px 3px rgba(59, 130, 246, 0.14) !important;
        }
        html.kg-theme-yangphago [data-testid="user-message-bubble"] {
          background-color: #D8E9FF !important;
          color: #0B1F44 !important;
          border-radius: 13px !important;
          padding: 8px 12px !important;
        }
        html.kg-theme-yangphago [data-testid="user-message-bubble"] p,
        html.kg-theme-yangphago [data-testid="user-message-bubble"] .whitespace-pre-wrap {
          color: #0B1F44 !important;
        }

        /* 2b. User Prompt Bubble — Dark Mode (Soft Muted Cobalt Tint) */
        html.kg-theme-yangphago.kg-surface-dark [data-testid="user-input-step"] :has(> [data-testid="user-message-bubble"]) {
          background: rgba(96, 165, 250, 0.45) !important;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25) !important;
        }
        html.kg-theme-yangphago.kg-surface-dark [data-testid="user-message-bubble"] {
          background-color: rgba(59, 130, 246, 0.24) !important;
          color: #EFF6FF !important;
        }
        html.kg-theme-yangphago.kg-surface-dark [data-testid="user-message-bubble"] p,
        html.kg-theme-yangphago.kg-surface-dark [data-testid="user-message-bubble"] .whitespace-pre-wrap {
          color: #EFF6FF !important;
        }
      `;
      head.appendChild(style);
    }
  }

  function markSidebarProjectRows() {
    if (!document.body) return;
    ensureYangphagoStylesheet();
    const isDark = typeof detectThemeIsDark === 'function' ? detectThemeIsDark(document.body) : false;
    if (document.documentElement) {
      document.documentElement.classList.toggle('kg-surface-dark', Boolean(isDark));
    }
    if (currentTheme !== THEMES.YANGPHAGO) return;

    // Primary: Antigravity sidebar virtualized project headers (already styled via CSS, also tag for scanner exclusion)
    const dropHeaders = document.querySelectorAll('[data-sidebar-section-drop-id]:not([data-sidebar-row-id])');
    if (dropHeaders.length > 0) {
      for (let i = 0; i < dropHeaders.length; i++) {
        const el = dropHeaders[i];
        const dropId = el.getAttribute('data-sidebar-section-drop-id') || '';
        if (dropId === 'main-section-header' || dropId === 'all' || dropId === 'standalone') continue;
        if (el.querySelector('[data-testid="section-header"]')) continue;
        if (el.querySelector(':scope > span.opacity-30')) continue;
        if (el.getAttribute('data-kg-project-row') !== 'true') {
          el.setAttribute('data-kg-project-row', 'true');
        }
      }
      return;
    }

    // Fallback for future versions if data-sidebar-section-drop-id is ever renamed:
    // Locate left-icon rows inside the sidebar below the Projects header
    const icons = document.querySelectorAll('aside svg, nav svg, aside [class*="material-"], nav [class*="material-"]');
    for (let i = 0; i < icons.length; i++) {
      const icon = icons[i];
      if (icon.closest('#ag-sidebar-native-widget, [role="dialog"], [data-testid="section-header"]')) continue;
      const iRect = icon.getBoundingClientRect();
      if (iRect.width === 0 || iRect.height === 0 || iRect.left > 70 || iRect.width > 24) continue;
      const row = icon.closest('div, button, a');
      if (!row || row.closest('#ag-sidebar-native-widget')) continue;
      const rRect = row.getBoundingClientRect();
      if (rRect.height < 20 || rRect.height > 46 || rRect.width > 340 || iRect.left - rRect.left > 32) continue;
      const txt = (row.textContent || '').trim();
      if (!txt || txt.length > 100) continue;
      if (/^(?:Projects|프로젝트|Settings|설정|New Conversation|새 대화|Show \d+ More|\d+개 더 보기)$/i.test(txt)) continue;
      if (row.getAttribute('data-kg-project-row') !== 'true') {
        row.setAttribute('data-kg-project-row', 'true');
      }
    }
  }

  function syncFontClass() {
    const root = document.documentElement;
    if (!root) return;
    if (isTranslationActive()) {
      root.classList.add('ag-ko-font');
    } else {
      root.classList.remove('ag-ko-font');
    }
    root.classList.toggle('kg-theme-yangphago', currentTheme === THEMES.YANGPHAGO);
  }

  ensureFontStylesheet();
  ensureYangphagoStylesheet();
  loadBundledFontAsync();

  // ---------------------------------------------------------------------------
  // 5. Daily & Weekly Quota Reader (Redux Store Read-Only + Official Panel Only)
  //    Supports per-model / per-group automatic switching when active model changes.
  //    Zero window.fetch interception, Zero opening Settings, Zero body scraping!
  // ---------------------------------------------------------------------------
  const QUOTA_SOURCE_PRIORITY = {
    'redux-models': 1,
    'dom-panel': 2,
    'redux-summary': 3,
  };

  const MODEL_NAME_REGEX = /(?:gemini|claude|gpt|opus|sonnet|haiku|deepseek|grok|llama|qwen|mistral|\bo[134](?:-mini|-pro)?\b)/i;

  let quotaState = loadCachedQuota();
  let reduxStoreRef = null;
  let reduxUnsub = null;
  let lastActiveModelSig = '';
  const quotaListeners = new Set();

  function detectModelFamily(text) {
    if (!text) return null;
    const s = String(text).toLowerCase();
    if (/claude|sonnet|opus|haiku/.test(s)) return 'claude';
    if (/\bgpt\b|gpt-|openai|chatgpt|\bo1\b|\bo3\b|\bo4\b|codex/.test(s)) return 'gpt';
    if (/gemini|neon/.test(s)) return 'gemini';
    if (/deepseek/.test(s)) return 'deepseek';
    if (/grok/.test(s)) return 'grok';
    if (/llama/.test(s)) return 'llama';
    if (/qwen/.test(s)) return 'qwen';
    if (/mistral/.test(s)) return 'mistral';
    return null;
  }

  function extractModelTokens(text) {
    if (!text) return [];
    const cleaned = String(text)
      .toLowerCase()
      .replace(/[()[\]{},/|]+/g, ' ')
      .replace(/[^a-z0-9.\-+_\s]/g, ' ');
    const stop = new Set(['model', 'models', 'limit', 'quota', 'usage', 'low', 'medium', 'high', 'default', 'preview', 'new', 'beta', 'thinking']);
    return cleaned
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !stop.has(t));
  }

  function formatShortModelBadge(rawLabel) {
    if (!rawLabel) return '';
    let s = String(rawLabel)
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) return '';
    // Keep concise readable name for sidebar header badge
    if (s.length > 18) {
      const parts = s.split(/\s+/);
      if (parts.length >= 2) {
        const two = parts.slice(0, 2).join(' ');
        if (two.length <= 18) return two;
      }
      return s.slice(0, 17).trim() + '…';
    }
    return s;
  }

  function sanitizeQuotaEntry(entry, now) {
    if (!entry || typeof entry.pct !== 'number' || !Number.isFinite(entry.pct)) return null;
    const pct = Math.max(0, Math.min(100, Math.round(entry.pct)));
    let resetAt = typeof entry.resetAt === 'number' && Number.isFinite(entry.resetAt) ? entry.resetAt : null;
    if (resetAt !== null && resetAt < now - 60000) {
      resetAt = null;
    }
    return { pct, resetAt };
  }

  function sanitizeQuotaGroup(g, now, age) {
    if (!g || typeof g !== 'object') return null;
    const dailyRaw = age < 6 * 3600000 ? sanitizeQuotaEntry(g.daily, now) : null;
    let weeklyRaw = sanitizeQuotaEntry(g.weekly, now);
    if (weeklyRaw && !weeklyRaw.resetAt && age > 24 * 3600000) {
      weeklyRaw = null;
    }
    if (!dailyRaw && !weeklyRaw) return null;
    const label = typeof g.label === 'string' ? g.label.trim() : '';
    const key = typeof g.key === 'string' && g.key ? g.key : (label ? label.toLowerCase() : 'default');
    const modelIds = Array.isArray(g.modelIds)
      ? g.modelIds.filter((x) => typeof x === 'string' && x.trim()).slice(0, 40)
      : [];
    return {
      key,
      label,
      modelIds,
      daily: dailyRaw,
      weekly: weeklyRaw,
    };
  }

  function parseCachedQuotaObj(parsed, now) {
    if (!parsed || typeof parsed !== 'object' || !parsed.updatedAt) return null;
    const age = now - parsed.updatedAt;
    if (!Number.isFinite(age) || age < -300000 || age > 7 * 86400000) return null;
    const dailyRaw = age < 6 * 3600000 ? sanitizeQuotaEntry(parsed.daily, now) : null;
    let weeklyRaw = sanitizeQuotaEntry(parsed.weekly, now);
    // Keep weekly cache while its reset window hasn't expired (or within 24h if no resetAt)
    if (weeklyRaw && !weeklyRaw.resetAt && age > 24 * 3600000) {
      weeklyRaw = null;
    }
    const groups = Array.isArray(parsed.groups)
      ? parsed.groups.map((g) => sanitizeQuotaGroup(g, now, age)).filter(Boolean)
      : [];
    if (!dailyRaw && !weeklyRaw && groups.length === 0) return null;
    return {
      daily: dailyRaw,
      weekly: weeklyRaw,
      groups,
      activeGroupKey: typeof parsed.activeGroupKey === 'string' ? parsed.activeGroupKey : null,
      activeModelLabel: typeof parsed.activeModelLabel === 'string' ? parsed.activeModelLabel : null,
      updatedAt: parsed.updatedAt,
      source: parsed.source || null,
    };
  }

  function loadCachedQuota() {
    const now = Date.now();
    let best = null;
    try {
      const injected = window.__ag_i18n_config && window.__ag_i18n_config.quotaCache;
      const fromInjected = parseCachedQuotaObj(injected, now);
      if (fromInjected) best = fromInjected;
    } catch (_e) {}
    try {
      const raw = localStorage.getItem(STORAGE_USAGE_KEY);
      if (raw) {
        const fromLs = parseCachedQuotaObj(JSON.parse(raw), now);
        if (fromLs && (!best || fromLs.updatedAt > best.updatedAt)) {
          best = fromLs;
        }
      }
    } catch (_e) {}
    return best || {
      daily: null,
      weekly: null,
      groups: [],
      activeGroupKey: null,
      activeModelLabel: null,
      updatedAt: 0,
      source: null,
    };
  }

  function hydrateQuotaFromBridgeAsync() {
    if (!SHOW_USAGE_WIDGET) return;
    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.getQuotaCache === 'function') {
        window.__agI18nBridge
          .getQuotaCache()
          .then((cached) => {
            const parsed = parseCachedQuotaObj(cached, Date.now());
            if (!parsed) return;
            const needDaily = !quotaState.daily && parsed.daily;
            const needWeekly = !quotaState.weekly && parsed.weekly;
            const needGroups = (!quotaState.groups || quotaState.groups.length === 0) && parsed.groups && parsed.groups.length > 0;
            if (needDaily || needWeekly || needGroups) {
              const nextGroups = (quotaState.groups && quotaState.groups.length > 0) ? quotaState.groups : parsed.groups;
              quotaState = {
                daily: quotaState.daily || parsed.daily,
                weekly: quotaState.weekly || parsed.weekly,
                groups: nextGroups || [],
                activeGroupKey: quotaState.activeGroupKey || parsed.activeGroupKey || null,
                activeModelLabel: quotaState.activeModelLabel || parsed.activeModelLabel || null,
                updatedAt: Math.max(quotaState.updatedAt || 0, parsed.updatedAt || 0),
                source: quotaState.source || parsed.source,
              };
              if (quotaState.groups.length > 0) {
                recomputeActiveQuotaForCurrentModel(reduxStoreRef, true);
              } else {
                quotaListeners.forEach((fn) => {
                  try { fn(quotaState); } catch (_e) {}
                });
              }
            }
          })
          .catch(() => {});
      }
    } catch (_e) {}
  }

  function mergeQuotaEntry(incoming, existing, allowClearReset, now) {
    if (!incoming) return existing || null;
    const pct = Math.max(0, Math.min(100, Math.round(incoming.pct)));
    let resetAt = typeof incoming.resetAt === 'number' && Number.isFinite(incoming.resetAt) ? incoming.resetAt : null;
    if (resetAt !== null && resetAt < now - 60000) {
      resetAt = null;
    }
    if (resetAt === null && existing && existing.resetAt && existing.resetAt > now && !allowClearReset && pct < 100) {
      resetAt = existing.resetAt;
    } else if (resetAt !== null && existing && existing.resetAt && Math.abs(resetAt - existing.resetAt) < 90000) {
      // Stabilize minor clock / relative-duration parsing jitter (< 90s)
      resetAt = existing.resetAt;
    }
    return { pct, resetAt };
  }

  function isQuotaEntryEquivalent(a, b) {
    if (!a && !b) return true;
    if (!a || !b) return false;
    if (a.pct !== b.pct) return false;
    if (!a.resetAt && !b.resetAt) return true;
    if (!a.resetAt || !b.resetAt) return false;
    return Math.abs(a.resetAt - b.resetAt) < 60000;
  }

  function mergeQuotaGroups(incomingGroups, existingGroups, allowClearReset, now) {
    if (!Array.isArray(incomingGroups) || incomingGroups.length === 0) {
      return Array.isArray(existingGroups) ? existingGroups : [];
    }
    const existingByKey = new Map();
    if (Array.isArray(existingGroups)) {
      for (let i = 0; i < existingGroups.length; i++) {
        const eg = existingGroups[i];
        if (eg && eg.key) existingByKey.set(eg.key, eg);
      }
    }
    const merged = [];
    for (let i = 0; i < incomingGroups.length; i++) {
      const g = incomingGroups[i];
      if (!g) continue;
      const prev = existingByKey.get(g.key) || null;
      const daily = mergeQuotaEntry(g.daily, prev ? prev.daily : null, allowClearReset, now);
      const weekly = mergeQuotaEntry(g.weekly, prev ? prev.weekly : null, allowClearReset, now);
      if (!daily && !weekly) continue;
      const idSet = new Set();
      if (prev && Array.isArray(prev.modelIds)) prev.modelIds.forEach((id) => idSet.add(id));
      if (Array.isArray(g.modelIds)) g.modelIds.forEach((id) => idSet.add(id));
      merged.push({
        key: g.key || (g.label ? g.label.toLowerCase() : 'group-' + i),
        label: g.label || (prev && prev.label) || '',
        modelIds: Array.from(idSet).slice(0, 40),
        daily,
        weekly,
      });
    }
    return merged;
  }

  function aggregateTightestAcrossGroups(groups) {
    let daily = null;
    let weekly = null;
    if (!Array.isArray(groups)) return { daily: null, weekly: null };
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (!g) continue;
      if (g.daily) daily = pickTighter(daily, g.daily);
      if (g.weekly) weekly = pickTighter(weekly, g.weekly);
    }
    return { daily, weekly };
  }

  function collectModelLabelMapFromState(st) {
    const map = new Map();
    if (!st || typeof st !== 'object') return map;
    const sliceValues = Object.values(st);
    for (let i = 0; i < sliceValues.length; i++) {
      const sl = sliceValues[i];
      const configs =
        (sl && sl.cascadeModelConfigData && sl.cascadeModelConfigData.clientModelConfigs) ||
        (sl && sl.userStatus && sl.userStatus.cascadeModelConfigData && sl.userStatus.cascadeModelConfigData.clientModelConfigs);
      if (!Array.isArray(configs)) continue;
      for (let j = 0; j < configs.length; j++) {
        const c = configs[j];
        if (!c || typeof c !== 'object') continue;
        const label = c.label || c.displayName || c.display_name || c.name || '';
        const ids = [
          c.modelOrAlias && c.modelOrAlias.model,
          c.modelOrAlias && c.modelOrAlias.alias,
          c.model,
          c.modelId,
          c.model_id,
          c.id,
        ].filter((v) => v !== undefined && v !== null && String(v).trim() !== '');
        if (label) {
          for (let k = 0; k < ids.length; k++) {
            map.set(String(ids[k]), String(label));
          }
        }
      }
    }
    return map;
  }

  function extractModelStringFromValue(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'string') {
      const t = val.trim();
      return t && t.length <= 120 ? t : null;
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      return String(val);
    }
    if (typeof val === 'object') {
      const cand =
        val.model ||
        val.alias ||
        val.modelId ||
        val.model_id ||
        val.id ||
        val.label ||
        val.displayName ||
        val.display_name ||
        val.name ||
        val.value;
      if (typeof cand === 'string' && cand.trim()) return cand.trim();
      if (typeof cand === 'number' && Number.isFinite(cand)) return String(cand);
    }
    return null;
  }

  function detectActiveModelFromRedux(store) {
    if (!store || typeof store.getState !== 'function') return null;
    try {
      const st = store.getState();
      if (!st || typeof st !== 'object') return null;
      const labelMap = collectModelLabelMapFromState(st);
      const TARGET_KEYS = [
        'selectedModel',
        'activeModel',
        'currentModel',
        'requestedModel',
        'modelSelection',
        'selectedModelId',
        'activeModelId',
        'cascadeModel',
        'modelOrAlias',
        'defaultModel',
      ];
      const visited = new Set();
      let bestRawId = null;
      let bestLabel = null;

      function scan(obj, depth) {
        if (!obj || typeof obj !== 'object' || depth > 3 || visited.has(obj)) return;
        visited.add(obj);
        if (Array.isArray(obj)) return;
        for (let k = 0; k < TARGET_KEYS.length; k++) {
          const key = TARGET_KEYS[k];
          if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key]) {
            const v = obj[key];
            const raw = extractModelStringFromValue(v);
            if (!raw) continue;
            const mapped = labelMap.get(raw) || null;
            const objLabel =
              v && typeof v === 'object'
                ? v.label || v.displayName || v.display_name || v.name || null
                : null;
            const resolvedLabel = mapped || objLabel || (MODEL_NAME_REGEX.test(raw) ? raw : null);
            if (resolvedLabel) {
              bestRawId = raw;
              bestLabel = String(resolvedLabel);
              return;
            }
            if (!bestRawId) bestRawId = raw;
          }
        }
        const keys = Object.keys(obj);
        for (let i = 0; i < keys.length && i < 50; i++) {
          const k = keys[i];
          if (k === 'queries' || k === 'mutations' || k === 'subscriptions' || k === 'clientModelConfigs') continue;
          const child = obj[k];
          if (child && typeof child === 'object' && !Array.isArray(child)) {
            scan(child, depth + 1);
            if (bestLabel) return;
          }
        }
      }

      scan(st, 0);
      if (!bestRawId && !bestLabel) return null;
      const displayName = bestLabel || bestRawId || '';
      return {
        rawId: bestRawId || displayName,
        displayName,
        family: detectModelFamily(displayName) || detectModelFamily(bestRawId),
        source: 'redux',
      };
    } catch (_e) {
      return null;
    }
  }

  function detectActiveModelFromDom() {
    if (!document.body) return null;
    try {
      const candidates = document.querySelectorAll(
        'button, [role="button"], [role="combobox"], [aria-haspopup="listbox"], [aria-haspopup="menu"]'
      );
      let bestText = null;
      let bestScore = 0;
      const vh = window.innerHeight || 800;

      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (!el || el.offsetParent === null) continue;
        if (
          el.closest(
            '#ag-sidebar-native-widget, [data-testid="model-quota-panel"], [role="menu"], [role="listbox"], [role="option"], [role="menuitem"], nav, aside'
          )
        ) {
          continue;
        }
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt || txt.length < 3 || txt.length > 52) continue;
        if (!MODEL_NAME_REGEX.test(txt)) continue;

        let score = 10;
        const meta = [
          el.getAttribute('data-testid') || '',
          el.getAttribute('aria-label') || '',
          el.getAttribute('title') || '',
        ]
          .join(' ')
          .toLowerCase();
        if (/model|모델/.test(meta)) score += 50;
        if (el.hasAttribute('aria-haspopup') || el.getAttribute('role') === 'combobox') score += 25;

        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        if (rect.top > vh * 0.45) score += 35;

        // Strong signal: button lives inside or next to the chat composer (textarea / contenteditable)
        let p = el.parentElement;
        for (let step = 0; step < 5 && p && p !== document.body; step++) {
          if (p.querySelector('textarea, [contenteditable="true"]')) {
            score += 45;
            break;
          }
          p = p.parentElement;
        }

        if (txt.length <= 36) score += 10;

        if (score > bestScore) {
          bestScore = score;
          bestText = txt;
        }
      }

      if (bestText && bestScore >= 40) {
        return {
          rawId: bestText,
          displayName: bestText,
          family: detectModelFamily(bestText),
          source: 'dom',
          score: bestScore,
        };
      }
    } catch (_e) {}
    return null;
  }

  function detectActiveModel(store) {
    const domModel = detectActiveModelFromDom();
    const reduxModel = detectActiveModelFromRedux(store || reduxStoreRef);

    if (domModel && reduxModel) {
      // Prefer the visible composer DOM selector (always tracks current active conversation),
      // while attaching Redux rawId if both belong to the same model family.
      const sameFamily = !domModel.family || !reduxModel.family || domModel.family === reduxModel.family;
      return {
        rawId: sameFamily ? reduxModel.rawId : domModel.rawId,
        displayName: domModel.displayName,
        family: domModel.family || reduxModel.family,
      };
    }
    return domModel || reduxModel || null;
  }

  function scoreGroupMatch(group, activeModel) {
    if (!group || !activeModel) return 0;
    const rawIdLower = (activeModel.rawId || '').toLowerCase();
    const displayLower = (activeModel.displayName || '').toLowerCase();
    const activeFamily = activeModel.family || detectModelFamily(displayLower) || detectModelFamily(rawIdLower);

    const groupLabelLower = (group.label || '').toLowerCase();
    const groupIdsLower = Array.isArray(group.modelIds) ? group.modelIds.map((x) => String(x).toLowerCase()) : [];
    const groupSearch = [group.key || '', groupLabelLower, ...groupIdsLower].join(' ');
    const groupFamily = detectModelFamily(groupSearch);

    let score = 0;

    // 1. Exact ID / model name match inside group.modelIds
    for (let i = 0; i < groupIdsLower.length; i++) {
      const gid = groupIdsLower[i];
      if (!gid) continue;
      if (rawIdLower && gid === rawIdLower) {
        score += 120;
        break;
      }
      if (displayLower && (gid === displayLower || gid.includes(displayLower) || displayLower.includes(gid))) {
        score += 90;
        break;
      }
    }

    // 2. Direct label containment
    if (groupLabelLower && displayLower) {
      if (groupLabelLower === displayLower) score += 100;
      else if (displayLower.includes(groupLabelLower) || groupLabelLower.includes(displayLower)) score += 70;
    }

    // 3. Family match / mismatch
    if (activeFamily && groupFamily) {
      if (activeFamily === groupFamily) {
        score += 50;
      } else {
        // Group explicitly mentions multiple families (e.g. "Claude / GPT")? Check substring directly
        if (groupSearch.includes(activeFamily)) {
          score += 50;
        } else {
          return -100;
        }
      }
    } else if (activeFamily && groupSearch.includes(activeFamily)) {
      score += 50;
    }

    // 4. Token overlap (pro vs flash vs neon vs opus vs sonnet vs oss, version numbers)
    const activeTokens = extractModelTokens(displayLower);
    const groupTokens = new Set(extractModelTokens(groupSearch));
    for (let i = 0; i < activeTokens.length; i++) {
      if (groupTokens.has(activeTokens[i])) {
        score += 20;
      }
    }

    // 5. Penalize conflicting sub-tier within the same family (e.g. Flash active vs Pro-only group)
    if (activeFamily === 'gemini') {
      const activeIsFlash = /\bflash\b/.test(displayLower);
      const activeIsPro = /\bpro\b/.test(displayLower);
      const groupHasFlash = /\bflash\b/.test(groupSearch);
      const groupHasPro = /\bpro\b/.test(groupSearch);
      if (activeIsFlash && groupHasPro && !groupHasFlash) score -= 35;
      if (activeIsPro && groupHasFlash && !groupHasPro) score -= 35;
    } else if (activeFamily === 'claude') {
      const activeIsOpus = /\bopus\b/.test(displayLower);
      const activeIsSonnet = /\bsonnet\b/.test(displayLower);
      const groupHasOpus = /\bopus\b/.test(groupSearch);
      const groupHasSonnet = /\bsonnet\b/.test(groupSearch);
      if (activeIsOpus && groupHasSonnet && !groupHasOpus) score -= 25;
      if (activeIsSonnet && groupHasOpus && !groupHasSonnet) score -= 25;
    }

    return score;
  }

  function resolveActiveQuotaFromGroups(groups, activeModel) {
    if (!Array.isArray(groups) || groups.length === 0) return null;

    if (activeModel && groups.length > 0) {
      let bestGroup = null;
      let bestScore = 0;
      for (let i = 0; i < groups.length; i++) {
        const sc = scoreGroupMatch(groups[i], activeModel);
        if (sc > bestScore) {
          bestScore = sc;
          bestGroup = groups[i];
        }
      }
      if (bestGroup && bestScore > 0) {
        const badgeSource = activeModel.displayName || bestGroup.label || '';
        return {
          daily: bestGroup.daily || null,
          weekly: bestGroup.weekly || null,
          activeGroupKey: bestGroup.key || null,
          activeModelLabel: groups.length > 1 || badgeSource ? formatShortModelBadge(badgeSource) : null,
        };
      }
    }

    // Fallback when no active model is detected or no group matches
    const agg = aggregateTightestAcrossGroups(groups);
    return {
      daily: agg.daily,
      weekly: agg.weekly,
      activeGroupKey: null,
      activeModelLabel: activeModel && activeModel.displayName ? formatShortModelBadge(activeModel.displayName) : null,
    };
  }

  function persistQuotaState(stateObj) {
    try {
      localStorage.setItem(STORAGE_USAGE_KEY, JSON.stringify(stateObj));
    } catch (_e) {}
    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.saveQuotaCache === 'function') {
        window.__agI18nBridge.saveQuotaCache(stateObj).catch(() => {});
      }
    } catch (_e) {}
  }

  function recomputeActiveQuotaForCurrentModel(store, forceNotify) {
    if (!SHOW_USAGE_WIDGET) return false;
    const activeModel = detectActiveModel(store || reduxStoreRef);
    const sig = activeModel ? `${activeModel.rawId || ''}|${activeModel.displayName || ''}` : '';
    if (!forceNotify && sig === lastActiveModelSig) return false;
    lastActiveModelSig = sig;

    if (!quotaState.groups || quotaState.groups.length === 0) {
      const nextLabel = activeModel && activeModel.displayName ? formatShortModelBadge(activeModel.displayName) : quotaState.activeModelLabel;
      if (nextLabel !== quotaState.activeModelLabel) {
        quotaState = { ...quotaState, activeModelLabel: nextLabel || null };
        quotaListeners.forEach((fn) => {
          try { fn(quotaState); } catch (_e) {}
        });
        return true;
      }
      return false;
    }

    const resolved = resolveActiveQuotaFromGroups(quotaState.groups, activeModel);
    if (!resolved) return false;

    const sameDaily = isQuotaEntryEquivalent(resolved.daily, quotaState.daily);
    const sameWeekly = isQuotaEntryEquivalent(resolved.weekly, quotaState.weekly);
    const sameLabel = (resolved.activeModelLabel || null) === (quotaState.activeModelLabel || null);
    const sameKey = (resolved.activeGroupKey || null) === (quotaState.activeGroupKey || null);

    if (sameDaily && sameWeekly && sameLabel && sameKey && !forceNotify) {
      return false;
    }

    quotaState = {
      ...quotaState,
      daily: resolved.daily,
      weekly: resolved.weekly,
      activeGroupKey: resolved.activeGroupKey,
      activeModelLabel: resolved.activeModelLabel,
    };
    persistQuotaState(quotaState);
    quotaListeners.forEach((fn) => {
      try { fn(quotaState); } catch (_e) {}
    });
    return true;
  }

  function saveQuotaState(daily, weekly, source, groups) {
    const hasGroups = Array.isArray(groups) && groups.length > 0;
    if (!daily && !weekly && !hasGroups) return;
    const now = Date.now();
    const incomingPriority = QUOTA_SOURCE_PRIORITY[source] || 0;
    const currentPriority = QUOTA_SOURCE_PRIORITY[quotaState.source] || 0;

    // Never allow a lower-priority fallback source (e.g. per-model configs) to overwrite
    // authoritative summary quota data that was recently synced.
    if (
      currentPriority > incomingPriority &&
      quotaState.updatedAt &&
      now - quotaState.updatedAt < 30 * 60000
    ) {
      return;
    }

    const allowClearReset = source === 'redux-summary';
    const nextGroups = hasGroups
      ? mergeQuotaGroups(groups, quotaState.groups, allowClearReset, now)
      : (quotaState.groups || []);

    const activeModel = detectActiveModel(reduxStoreRef);
    if (activeModel) {
      lastActiveModelSig = `${activeModel.rawId || ''}|${activeModel.displayName || ''}`;
    }

    let nextDaily;
    let nextWeekly;
    let nextGroupKey = quotaState.activeGroupKey || null;
    let nextModelLabel = quotaState.activeModelLabel || null;

    if (nextGroups.length > 0) {
      const resolved = resolveActiveQuotaFromGroups(nextGroups, activeModel);
      nextDaily = resolved ? resolved.daily : mergeQuotaEntry(daily, quotaState.daily, allowClearReset, now);
      nextWeekly = resolved ? resolved.weekly : mergeQuotaEntry(weekly, quotaState.weekly, allowClearReset, now);
      nextGroupKey = resolved ? resolved.activeGroupKey : null;
      nextModelLabel = resolved ? resolved.activeModelLabel : null;
    } else {
      nextDaily = mergeQuotaEntry(daily, quotaState.daily, allowClearReset, now);
      nextWeekly = mergeQuotaEntry(weekly, quotaState.weekly, allowClearReset, now);
      if (activeModel && activeModel.displayName) {
        nextModelLabel = formatShortModelBadge(activeModel.displayName);
      }
    }

    const sameDaily = isQuotaEntryEquivalent(nextDaily, quotaState.daily);
    const sameWeekly = isQuotaEntryEquivalent(nextWeekly, quotaState.weekly);
    const sameLabel = (nextModelLabel || null) === (quotaState.activeModelLabel || null);

    quotaState = {
      daily: nextDaily,
      weekly: nextWeekly,
      groups: nextGroups,
      activeGroupKey: nextGroupKey,
      activeModelLabel: nextModelLabel,
      updatedAt: now,
      source: source || quotaState.source,
    };

    persistQuotaState(quotaState);

    if (!sameDaily || !sameWeekly || !sameLabel) {
      quotaListeners.forEach((fn) => {
        try { fn(quotaState); } catch (_e) {}
      });
    }
  }

  function parseTimestampMs(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'bigint') {
      const n = Number(val);
      if (!Number.isFinite(n) || n <= 0) return null;
      return n > 1e12 ? n : n * 1000;
    }
    if (typeof val === 'number') {
      if (!Number.isFinite(val) || val <= 0) return null;
      return val > 1e12 ? val : val * 1000;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return null;
      if (/^\d+$/.test(trimmed)) {
        const n = Number(trimmed);
        return n > 1e12 ? n : n * 1000;
      }
      const t = Date.parse(trimmed);
      return Number.isFinite(t) ? t : null;
    }
    if (val instanceof Date) {
      const t = val.getTime();
      return Number.isFinite(t) ? t : null;
    }
    if (typeof val === 'object' && (val.seconds !== undefined || val.Seconds !== undefined)) {
      const sec = Number(val.seconds ?? val.Seconds);
      if (Number.isFinite(sec) && sec > 0) return sec * 1000;
    }
    return null;
  }

  function parseRelativeDurationMs(text) {
    if (!text) return null;
    if (/<\s*1\s*m|1분 이내|곧 초기화/i.test(text)) return Date.now() + 45000;
    let totalMs = 0;
    let matched = false;
    const add = (re, mult) => {
      const m = re.exec(text);
      if (m) {
        totalMs += parseInt(m[1], 10) * mult;
        matched = true;
      }
    };
    add(/(\d+)\s*(?:weeks?|주)/i, 7 * 86400000);
    add(/(\d+)\s*(?:days?|d\b|일)/i, 86400000);
    add(/(\d+)\s*(?:hours?|hrs?|h\b|시간)/i, 3600000);
    add(/(\d+)\s*(?:minutes?|mins?|m\b|분)/i, 60000);
    add(/(\d+)\s*(?:seconds?|secs?|s\b|초)/i, 1000);
    return matched && totalMs > 0 ? Date.now() + totalMs : null;
  }

  function pickTighter(cur, candidate) {
    if (!candidate) return cur;
    if (!cur) return candidate;
    if (candidate.pct !== cur.pct) {
      return candidate.pct < cur.pct ? candidate : cur;
    }
    // Deterministic tie-breaker when percentages match
    if (candidate.resetAt && !cur.resetAt) return candidate;
    if (!candidate.resetAt && cur.resetAt) return cur;
    if (candidate.resetAt && cur.resetAt && candidate.resetAt < cur.resetAt) return candidate;
    return cur;
  }

  function collectStringsFromModelList(arr, outSet) {
    if (!Array.isArray(arr)) return;
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (!item) continue;
      if (typeof item === 'string') {
        const t = item.trim();
        if (t) outSet.add(t);
      } else if (typeof item === 'number' && Number.isFinite(item)) {
        outSet.add(String(item));
      } else if (typeof item === 'object') {
        const fields = [
          item.label,
          item.displayName,
          item.display_name,
          item.name,
          item.model,
          item.alias,
          item.modelId,
          item.model_id,
          item.id,
          item.modelOrAlias && item.modelOrAlias.model,
          item.modelOrAlias && item.modelOrAlias.alias,
        ];
        for (let f = 0; f < fields.length; f++) {
          if (fields[f] !== undefined && fields[f] !== null && String(fields[f]).trim()) {
            outSet.add(String(fields[f]).trim());
          }
        }
      }
    }
  }

  function extractDailyWeeklyFromBuckets(buckets, now) {
    let daily = null;
    let weekly = null;
    if (!Array.isArray(buckets)) return { daily, weekly };

    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
      if (!b || b.disabled) continue;

      let frac = null;
      if (b.remaining && b.remaining.case === 'remainingFraction' && typeof b.remaining.value === 'number') {
        frac = b.remaining.value;
      } else if (typeof b.remainingFraction === 'number') {
        frac = b.remainingFraction;
      } else if (typeof b.remaining_fraction === 'number') {
        frac = b.remaining_fraction;
      }
      if (frac === null || !Number.isFinite(frac)) continue;

      const pct = Math.max(0, Math.min(100, Math.round(frac * 100)));
      const resetAt = parseTimestampMs(b.resetTime || b.reset_time);
      const kindStr = [
        b.window,
        b.displayName,
        b.display_name,
        b.refreshWindowLabel,
        b.refresh_window_label,
        b.bucketId,
        b.bucket_id,
        b.description,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (/week|주간|7\s*d|7\s*day|1\s*w|168\s*h/.test(kindStr)) {
        weekly = pickTighter(weekly, { pct, resetAt });
      } else if (/daily|일일|5\s*h|five\s*hour|5시간|24\s*h|1\s*d|hour/.test(kindStr)) {
        daily = pickTighter(daily, { pct, resetAt });
      } else if (resetAt && resetAt - now > 36 * 3600000) {
        weekly = pickTighter(weekly, { pct, resetAt });
      } else {
        daily = pickTighter(daily, { pct, resetAt });
      }
    }

    return { daily, weekly };
  }

  function extractDailyWeeklyFromQuotaData(data, modelLabelMap) {
    if (!data || typeof data !== 'object') return null;
    const now = Date.now();
    const groups = [];

    if (Array.isArray(data.groups) && data.groups.length > 0) {
      for (let i = 0; i < data.groups.length; i++) {
        const g = data.groups[i];
        if (!g || !Array.isArray(g.buckets) || g.buckets.length === 0) continue;
        const { daily, weekly } = extractDailyWeeklyFromBuckets(g.buckets, now);
        if (!daily && !weekly) continue;

        const idSet = new Set();
        collectStringsFromModelList(g.modelIds || g.model_ids, idSet);
        collectStringsFromModelList(g.models, idSet);
        collectStringsFromModelList(g.modelConfigs || g.model_configs || g.clientModelConfigs, idSet);
        for (let b = 0; b < g.buckets.length; b++) {
          const bk = g.buckets[b];
          if (!bk) continue;
          collectStringsFromModelList(bk.modelIds || bk.model_ids || bk.models, idSet);
          if (bk.modelId || bk.model_id) idSet.add(String(bk.modelId || bk.model_id));
        }

        // Enrich opaque model IDs with human-readable labels from clientModelConfigs
        if (modelLabelMap && modelLabelMap.size > 0) {
          Array.from(idSet).forEach((id) => {
            const mapped = modelLabelMap.get(id);
            if (mapped) idSet.add(mapped);
          });
        }

        const rawLabel =
          g.displayName ||
          g.display_name ||
          g.title ||
          g.name ||
          g.label ||
          g.groupName ||
          g.group_name ||
          '';
        let label = String(rawLabel || '').trim();
        if (!label && idSet.size > 0) {
          const readable = Array.from(idSet).find((x) => MODEL_NAME_REGEX.test(x));
          if (readable) label = readable;
        }
        const rawKey = g.groupId || g.group_id || g.id || label || ('group-' + i);
        groups.push({
          key: String(rawKey).toLowerCase(),
          label,
          modelIds: Array.from(idSet).slice(0, 40),
          daily,
          weekly,
        });
      }
    }

    if (groups.length === 0 && Array.isArray(data.buckets) && data.buckets.length > 0) {
      // Group flat buckets by model/group metadata when present, otherwise single default group
      const byBucketGroup = new Map();
      for (let j = 0; j < data.buckets.length; j++) {
        const bk = data.buckets[j];
        if (!bk || bk.disabled) continue;
        const gLabel =
          bk.groupDisplayName ||
          bk.group_display_name ||
          bk.groupName ||
          bk.group_name ||
          bk.modelDisplayName ||
          bk.model_display_name ||
          bk.modelName ||
          bk.model_name ||
          '';
        const gKey = String(bk.groupId || bk.group_id || bk.modelId || bk.model_id || gLabel || 'default').toLowerCase();
        if (!byBucketGroup.has(gKey)) {
          byBucketGroup.set(gKey, { key: gKey, label: String(gLabel || '').trim(), buckets: [], ids: new Set() });
        }
        const rec = byBucketGroup.get(gKey);
        rec.buckets.push(bk);
        collectStringsFromModelList(bk.modelIds || bk.model_ids || bk.models, rec.ids);
        if (bk.modelId || bk.model_id) rec.ids.add(String(bk.modelId || bk.model_id));
      }
      byBucketGroup.forEach((rec) => {
        const { daily, weekly } = extractDailyWeeklyFromBuckets(rec.buckets, now);
        if (!daily && !weekly) return;
        if (modelLabelMap && modelLabelMap.size > 0) {
          Array.from(rec.ids).forEach((id) => {
            const mapped = modelLabelMap.get(id);
            if (mapped) rec.ids.add(mapped);
          });
        }
        groups.push({
          key: rec.key,
          label: rec.label,
          modelIds: Array.from(rec.ids).slice(0, 40),
          daily,
          weekly,
        });
      });
    }

    if (groups.length === 0) return null;
    const agg = aggregateTightestAcrossGroups(groups);
    return { daily: agg.daily, weekly: agg.weekly, groups };
  }

  function findReduxStoreFromReactFiber() {
    if (reduxStoreRef) return reduxStoreRef;
    try {
      const roots = [document.getElementById('root'), document.getElementById('react-app'), document.body];
      for (const el of roots) {
        if (!el) continue;
        const key = Object.keys(el).find(
          (k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$')
        );
        if (!key) continue;
        const startFiber = el[key];
        const stack = [startFiber];
        let visited = 0;
        while (stack.length > 0 && visited < 400) {
          const f = stack.pop();
          if (!f) continue;
          visited++;
          const val = f.memoizedProps && f.memoizedProps.value;
          if (val && val.store && typeof val.store.getState === 'function' && typeof val.store.subscribe === 'function') {
            reduxStoreRef = val.store;
            return reduxStoreRef;
          }
          if (f.memoizedProps && f.memoizedProps.store && typeof f.memoizedProps.store.getState === 'function') {
            reduxStoreRef = f.memoizedProps.store;
            return reduxStoreRef;
          }
          if (f.child) stack.push(f.child);
          if (f.sibling) stack.push(f.sibling);
        }
      }
    } catch (_e) {}
    return null;
  }

  function syncQuotaFromReduxStore() {
    if (!SHOW_USAGE_WIDGET) return false;
    try {
      const store = findReduxStoreFromReactFiber();
      if (!store) {
        recomputeActiveQuotaForCurrentModel(null, false);
        return false;
      }

      if (!reduxUnsub && typeof store.subscribe === 'function') {
        let subTimer = null;
        reduxUnsub = store.subscribe(() => {
          if (subTimer) return;
          subTimer = setTimeout(() => {
            subTimer = null;
            if (!readReduxQuotaSlice(store)) {
              recomputeActiveQuotaForCurrentModel(store, false);
            }
          }, 220);
        });
      }

      const ok = readReduxQuotaSlice(store);
      if (!ok) {
        recomputeActiveQuotaForCurrentModel(store, false);
      }
      return ok;
    } catch (_e) {
      return false;
    }
  }

  function readReduxQuotaSlice(store) {
    try {
      const st = store.getState();
      if (!st || typeof st !== 'object') return false;
      const modelLabelMap = collectModelLabelMapFromState(st);

      // 1. Primary source: latest fulfilled RTK Query entry across modelQuotaApi or any query slice with groups/buckets
      const queryEntries = [];
      const sliceValues = Object.values(st);
      for (let s = 0; s < sliceValues.length; s++) {
        const sl = sliceValues[s];
        if (!sl || typeof sl !== 'object') continue;
        if (sl.queries && typeof sl.queries === 'object') {
          const qs = Object.values(sl.queries);
          for (let q = 0; q < qs.length; q++) {
            const entry = qs[q];
            if (entry && entry.data && (Array.isArray(entry.data.groups) || Array.isArray(entry.data.buckets))) {
              queryEntries.push(entry);
            }
          }
        } else if (Array.isArray(sl.groups) || Array.isArray(sl.buckets)) {
          queryEntries.push({ data: sl, fulfilledTimeStamp: 1 });
        }
      }

      if (queryEntries.length > 0) {
        queryEntries.sort((a, b) => (b.fulfilledTimeStamp || 0) - (a.fulfilledTimeStamp || 0));
        for (let i = 0; i < queryEntries.length; i++) {
          const parsed = extractDailyWeeklyFromQuotaData(queryEntries[i].data, modelLabelMap);
          if (parsed) {
            saveQuotaState(parsed.daily, parsed.weekly, 'redux-summary', parsed.groups);
            return true;
          }
        }
      }

      // 2. Fallback (only when no summary quota exists): scan clientModelConfigs[].quotaInfo per model
      const now = Date.now();
      for (let i = 0; i < sliceValues.length; i++) {
        const sl = sliceValues[i];
        const configs =
          (sl && sl.cascadeModelConfigData && sl.cascadeModelConfigData.clientModelConfigs) ||
          (sl && sl.userStatus && sl.userStatus.cascadeModelConfigData && sl.userStatus.cascadeModelConfigData.clientModelConfigs);
        if (Array.isArray(configs) && configs.length > 0) {
          const modelGroups = [];
          for (let j = 0; j < configs.length; j++) {
            const cfg = configs[j];
            const qi = cfg && cfg.quotaInfo;
            if (!qi) continue;
            const frac = qi.remainingFraction ?? qi.remaining_fraction;
            if (typeof frac === 'number' && Number.isFinite(frac)) {
              const entry = {
                pct: Math.max(0, Math.min(100, Math.round(frac * 100))),
                resetAt: parseTimestampMs(qi.resetTime || qi.reset_time),
              };
              const isWeekly = Boolean(entry.resetAt && entry.resetAt - now > 36 * 3600000);
              const label = String(cfg.label || cfg.displayName || cfg.display_name || cfg.name || '').trim();
              const ids = [
                label,
                cfg.modelOrAlias && cfg.modelOrAlias.model,
                cfg.modelOrAlias && cfg.modelOrAlias.alias,
                cfg.model,
                cfg.modelId,
                cfg.id,
              ]
                .filter((x) => x !== undefined && x !== null && String(x).trim() !== '')
                .map((x) => String(x).trim());
              const key = (ids[1] || ids[0] || ('model-' + j)).toLowerCase();
              modelGroups.push({
                key,
                label: label || ids[0] || '',
                modelIds: Array.from(new Set(ids)),
                daily: isWeekly ? null : entry,
                weekly: isWeekly ? entry : null,
              });
            }
          }
          if (modelGroups.length > 0) {
            const agg = aggregateTightestAcrossGroups(modelGroups);
            saveQuotaState(agg.daily, agg.weekly, 'redux-models', modelGroups);
            return true;
          }
        }
      }
    } catch (_e) {}
    return false;
  }

  function scrapeQuotaFromDom() {
    if (!SHOW_USAGE_WIDGET || !document.body) return false;
    try {
      // STRICTLY scrape only the official Model & Usage panel — NEVER document.body!
      const panel = document.querySelector('[data-testid="model-quota-panel"]');
      if (!panel) return false;

      const lines = (panel.innerText || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const isDailyHeader = (s) => /(?:Daily limit|Five Hour Limit|5-Hour Limit|일일 한도|5시간 남은 한도|5시간 한도)/i.test(s);
      const isWeeklyHeader = (s) => /(?:Weekly limit|주간 남은 한도|주간 한도)/i.test(s);

      const groupsByKey = new Map();
      let currentGroupLabel = '';

      const ensureGroup = (label) => {
        const clean = (label || '').trim();
        const key = clean ? clean.toLowerCase() : 'default';
        if (!groupsByKey.has(key)) {
          groupsByKey.set(key, {
            key,
            label: clean,
            modelIds: clean ? [clean] : [],
            daily: null,
            weekly: null,
          });
        }
        return groupsByKey.get(key);
      };

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const isDaily = isDailyHeader(line);
        const isWeekly = !isDaily && isWeeklyHeader(line);

        if (!isDaily && !isWeekly) {
          // Detect model / group section header lines inside the quota panel
          if (
            line.length >= 3 &&
            line.length <= 64 &&
            MODEL_NAME_REGEX.test(line) &&
            !/%/.test(line) &&
            !/(?:resets|refresh|초기화|충전|remaining|남음)/i.test(line)
          ) {
            currentGroupLabel = line;
          }
          continue;
        }

        let pct = null;
        let resetAt = null;
        // Scan strictly forward within this item's lines (never look backwards across prior rows)
        const maxIdx = Math.min(lines.length, i + 4);
        for (let k = i; k < maxIdx; k++) {
          const s = lines[k];
          if (k > i && (isDailyHeader(s) || isWeeklyHeader(s))) break;
          if (pct === null) {
            const pm = /(\d{1,3})\s*%/.exec(s);
            if (pm) pct = Math.max(0, Math.min(100, parseInt(pm[1], 10)));
          }
          if (resetAt === null && /(?:resets|refresh|초기화|충전)/i.test(s)) {
            resetAt = parseRelativeDurationMs(s);
          }
        }
        if (pct !== null) {
          const grp = ensureGroup(currentGroupLabel);
          if (isDaily) grp.daily = pickTighter(grp.daily, { pct, resetAt });
          if (isWeekly) grp.weekly = pickTighter(grp.weekly, { pct, resetAt });
        }
      }

      const groups = Array.from(groupsByKey.values()).filter((g) => g.daily || g.weekly);
      if (groups.length > 0) {
        const agg = aggregateTightestAcrossGroups(groups);
        saveQuotaState(agg.daily, agg.weekly, 'dom-panel', groups);
        return true;
      }
    } catch (_e) {}
    return false;
  }

  // ---------------------------------------------------------------------------
  // 6. Fast Zero-Flicker Synchronous DOM Translation Engine
  // ---------------------------------------------------------------------------
  const originalTextMap = new WeakMap();
  const lastTranslatedMap = new WeakMap();
  const originalAttrMap = new WeakMap();
  const ATTRS = ['placeholder', 'data-placeholder', 'title', 'aria-label', 'data-tooltip'];

  function isIgnoredSelf(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (
      tag === 'HEAD' ||
      tag === 'CODE' ||
      tag === 'PRE' ||
      tag === 'SCRIPT' ||
      tag === 'STYLE' ||
      tag === 'NOSCRIPT' ||
      tag === 'SVG' ||
      tag === 'CANVAS'
    ) {
      return true;
    }
    if (el.id === 'ag-sidebar-native-widget' || el.id === 'ag-i18n-toast') return true;
    const cl = el.classList;
    if (
      cl &&
      (cl.contains('monaco-editor') ||
        cl.contains('code-block') ||
        cl.contains('xterm') ||
        cl.contains('terminal') ||
        cl.contains('markdown') ||
        cl.contains('prose'))
    ) {
      return true;
    }
    const cls = typeof el.className === 'string' ? el.className : '';
    if (cls && /\bmaterial-(?:icons|symbols)\b/.test(cls) && el.children.length === 0) {
      return true;
    }
    return false;
  }

  function shouldIgnoreElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (isIgnoredSelf(el)) return true;
    if (
      el.closest &&
      el.closest(
        '#ag-sidebar-native-widget, #ag-i18n-toast, head, pre, code, svg, .monaco-editor, .code-block, .xterm, .terminal, .markdown, .prose'
      )
    ) {
      return true;
    }
    return false;
  }

  function isUserContentContext(parent) {
    if (!parent || !parent.closest) return false;
    if (parent.isContentEditable) return true;
    return Boolean(parent.closest('[contenteditable="true"], input, textarea'));
  }

  function isStreamedProseToken(node, parent) {
    if (!parent || !parent.parentElement) return false;
    if (
      parent.closest &&
      parent.closest(
        'button, a, nav, aside, header, [role="button"], [role="menuitem"], [role="menu"], [role="tab"], [role="tablist"], [role="listbox"], [role="option"], [role="toolbar"]'
      )
    ) {
      return false;
    }
    const inlineTagRe = /^(?:SPAN|EM|STRONG|B|I)$/;
    const container = inlineTagRe.test(parent.tagName) ? parent.parentElement : parent;
    if (!container || !container.childNodes || container.childNodes.length < 5) return false;

    let inlineTokenCount = 0;
    for (let i = 0; i < container.childNodes.length; i++) {
      const c = container.childNodes[i];
      if (c.nodeType === 3) {
        if (c.nodeValue && c.nodeValue.trim()) inlineTokenCount++;
      } else if (c.nodeType === 1 && inlineTagRe.test(c.tagName) && !c.hasAttribute('role')) {
        if (c.textContent && c.textContent.trim()) inlineTokenCount++;
      }
    }
    if (inlineTokenCount < 5) return false;

    const full = (container.textContent || '').replace(/\s+/g, ' ').trim();
    if (full.length < 40) return false;
    if (full.split(' ').length < 7) return false;

    const nodeText = (node.nodeValue || '').trim();
    return nodeText.length > 0 && nodeText.length < full.length * 0.5;
  }

  function setTextNodeTranslated(node, next) {
    const raw = node.nodeValue;
    if (raw === next) return;
    if (lastTranslatedMap.get(node) !== raw) {
      originalTextMap.set(node, raw);
    }
    lastTranslatedMap.set(node, next);
    node.nodeValue = next;
  }

  function translateDeleteProjectButton(btn) {
    if (!isTranslationActive() || !btn) return;
    const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentElement;
        if (!p || shouldIgnoreElement(p)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) {
      nodes.push(cur);
    }
    if (nodes.length === 0) return;

    const combined = nodes
      .map((n) => (lastTranslatedMap.get(n) === n.nodeValue && originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    let target = '프로젝트 삭제';
    if (/^deleting/i.test(combined)) {
      target = '삭제 중...';
    } else if (/^confirm/i.test(combined)) {
      target = '삭제 확인';
    }

    for (let i = 0; i < nodes.length; i++) {
      setTextNodeTranslated(nodes[i], i === 0 ? target : '');
    }
  }

  function hasDirectPermanentlyDeleteText(el) {
    if (!el || el.nodeType !== 1 || !el.childNodes || el.childNodes.length < 2) return false;
    for (let i = 0; i < el.childNodes.length; i++) {
      const c = el.childNodes[i];
      if (c.nodeType === 3 && /^\s*Permanently delete\b/i.test(c.nodeValue || '')) {
        return true;
      }
    }
    return false;
  }

  function translateCompoundElement(el) {
    if (!isTranslationActive() || !hasDirectPermanentlyDeleteText(el)) return false;

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentElement;
        if (!p || shouldIgnoreElement(p)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) {
      nodes.push(cur);
    }
    if (nodes.length < 2) return false;

    const fullText = nodes.map((n) => n.nodeValue).join('').replace(/\s+/g, ' ').trim();
    if (!/^Permanently delete\b/i.test(fullText)) return false;

    const hasIncluding = /\bincluding\b/i.test(fullText);
    let closedSentence = false;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const raw = n.nodeValue;
      const trimmed = raw.trim();
      const isLast = i === nodes.length - 1;

      if (/^Permanently delete$/i.test(trimmed)) {
        setTextNodeTranslated(n, '');
      } else if (/^Permanently delete\s+(.+?)\s+including$/i.test(trimmed)) {
        const m = /^Permanently delete\s+(.+?)\s+including$/i.exec(trimmed);
        setTextNodeTranslated(n, `${m[1]} (`);
      } else if (/^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+active\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+active\s+conversations?\.?$/i.exec(trimmed);
        setTextNodeTranslated(n, `${m[1]} (활성 대화 ${m[2]}개 포함)을(를) 영구적으로 삭제합니다.`);
        closedSentence = true;
      } else if (/^including$/i.test(trimmed)) {
        setTextNodeTranslated(n, ' (');
      } else if (/^including\s+(\d+)\s+active\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^including\s+(\d+)\s+active\s+conversations?\.?$/i.exec(trimmed);
        setTextNodeTranslated(n, ` (활성 대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
        closedSentence = true;
      } else if (/^including\s+(\d+)\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^including\s+(\d+)\s+conversations?\.?$/i.exec(trimmed);
        setTextNodeTranslated(n, ` (대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
        closedSentence = true;
      } else if (/^active\s+conversations?\.?$/i.test(trimmed)) {
        setTextNodeTranslated(n, '개의 활성 대화 포함)을(를) 영구적으로 삭제합니다.');
        closedSentence = true;
      } else if (/^conversations?\.?$/i.test(trimmed)) {
        setTextNodeTranslated(n, '개의 대화 포함)을(를) 영구적으로 삭제합니다.');
        closedSentence = true;
      } else if (/^(\d+)\s+active\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^(\d+)\s+active\s+conversations?\.?$/i.exec(trimmed);
        if (isLast) {
          setTextNodeTranslated(n, `활성 대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
          closedSentence = true;
        } else {
          setTextNodeTranslated(n, `활성 대화 ${m[1]}개`);
        }
      } else if (/^(\d+)\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^(\d+)\s+conversations?\.?$/i.exec(trimmed);
        if (isLast) {
          setTextNodeTranslated(n, `대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
          closedSentence = true;
        } else {
          setTextNodeTranslated(n, `대화 ${m[1]}개`);
        }
      } else if (isLast && trimmed === '.') {
        setTextNodeTranslated(n, closedSentence ? '' : (hasIncluding ? ' 포함)을(를) 영구적으로 삭제합니다.' : '을(를) 영구적으로 삭제합니다.'));
        closedSentence = true;
      }
    }

    if (!closedSentence) {
      const firstOrig = originalTextMap.get(nodes[0]) || nodes[0].nodeValue;
      if (/^\s*Permanently delete\s*$/i.test(firstOrig)) {
        setTextNodeTranslated(nodes[0], '영구 삭제: ');
      }
    }
    return true;
  }

  function hasDirectGreetingPrefix(el) {
    if (!el || el.nodeType !== 1 || !el.childNodes || el.childNodes.length < 2) return false;
    for (let i = 0; i < el.childNodes.length; i++) {
      const c = el.childNodes[i];
      if (c.nodeType === 3 && /^\s*(?:Welcome back|Good (?:morning|afternoon|evening))\b/i.test(c.nodeValue || '')) {
        return true;
      }
    }
    return false;
  }

  function translateCompoundGreetingElement(el) {
    if (!isTranslationActive() || !hasDirectGreetingPrefix(el)) return false;

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentElement;
        if (!p || shouldIgnoreElement(p)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) {
      nodes.push(cur);
    }
    if (nodes.length < 2) return false;

    const origTexts = nodes.map((n) =>
      lastTranslatedMap.get(n) === n.nodeValue && originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue
    );
    const fullText = origTexts.join('').replace(/\s+/g, ' ').trim();
    if (
      !/^(?:Welcome back|Good (?:morning|afternoon|evening))(?:,\s*.+?)?(?:[.!]?\s*Where should we pick up\??|[.!]?)$/i.test(
        fullText
      )
    ) {
      return false;
    }

    const hasNameComma = /^(?:Welcome back|Good (?:morning|afternoon|evening)),\s*\S+/i.test(fullText);
    const replaceGreetingPrefix = (str) =>
      str
        .replace(/Welcome back/i, '다시 오셨군요')
        .replace(/Good morning/i, '좋은 아침입니다')
        .replace(/Good afternoon/i, '좋은 오후입니다')
        .replace(/Good evening/i, '좋은 저녁입니다');

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const orig = origTexts[i];
      const isLast = i === nodes.length - 1;
      let next = orig;

      if (i === 0) {
        next = replaceGreetingPrefix(next);
      }

      if (/^\s*\.?\s*Where should we pick up\??\s*$/i.test(orig)) {
        next = hasNameComma ? '님. 어디서부터 이어갈까요?' : '. 어디서부터 이어갈까요?';
      } else if (/^(.+?)\.\s*Where should we pick up\??\s*$/i.test(next)) {
        const m = /^(.+?)\.\s*Where should we pick up\??\s*$/i.exec(next);
        next = hasNameComma ? `${m[1].trimEnd()}님. 어디서부터 이어갈까요?` : `${m[1].trimEnd()}. 어디서부터 이어갈까요?`;
      } else if (isLast && hasNameComma && /^\s*[.!]\s*$/.test(orig)) {
        next = '님.';
      }

      if (next !== n.nodeValue) {
        setTextNodeTranslated(n, next);
      }
    }
    return true;
  }

  function hasDirectFeedbackCompoundText(el) {
    if (!el || el.nodeType !== 1 || !el.childNodes || el.childNodes.length < 2) return false;
    for (let i = 0; i < el.childNodes.length; i++) {
      const c = el.childNodes[i];
      if (
        c.nodeType === 3 &&
        /^\s*(?:Visit\s*$|to ask for content changes for legal reasons\.?|Send feedback as\b|to use Gemini models at API pricing for chats on this computer\.?|already exists for this folder\.\s*Would you like to continue using it or make a new one\??)/i.test(c.nodeValue || '')
      ) {
        return true;
      }
    }
    return false;
  }

  function translateCompoundFeedbackElement(el) {
    if (!isTranslationActive() || !hasDirectFeedbackCompoundText(el)) return false;

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentElement;
        if (!p || shouldIgnoreElement(p)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) {
      nodes.push(cur);
    }
    if (nodes.length < 2) return false;

    const origTexts = nodes.map((n) =>
      lastTranslatedMap.get(n) === n.nodeValue && originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue
    );
    const fullText = origTexts.join('').replace(/\s+/g, ' ').trim();

    if (/^Visit\s+(?:Legal Help|법적 도움말)\s+to ask for content changes for legal reasons\.?$/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*Visit\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '');
        } else if (/^\s*Legal Help\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '법적 도움말');
        } else if (/^\s*to ask for content changes for legal reasons\.?\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '에서 법적 사유에 따른 콘텐츠 변경을 요청할 수 있습니다.');
        }
      }
      return true;
    }

    if (/^Send feedback as\s+\S+/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*Send feedback as\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '');
        } else if (i === nodes.length - 1 && !/계정으로 피드백 보내기/.test(orig)) {
          setTextNodeTranslated(n, `${orig.trim()} 계정으로 피드백 보내기`);
        }
      }
      return true;
    }

    if (/^(?:Add|추가)\s+(?:your Google AI Studio key|Google AI Studio 키)\s+to use Gemini models at API pricing for chats on this computer\.?$/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*(?:Add|추가)\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '');
        } else if (/^\s*your Google AI Studio key\s*$/i.test(orig)) {
          setTextNodeTranslated(n, 'Google AI Studio 키');
        } else if (/^\s*to use Gemini models at API pricing for chats on this computer\.?\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '를 추가하여 이 컴퓨터의 채팅에서 API 요금으로 Gemini 모델을 사용할 수 있습니다.');
        }
      }
      return true;
    }

    if (/^(?:Project|프로젝트)\s+.+?\s+already exists for this folder\.\s*Would you like to continue using it or make a new one\??$/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*(?:Project|프로젝트)\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '이 폴더에 ');
        } else if (/^\s*already exists for this folder\.\s*Would you like to continue using it or make a new one\??\s*$/i.test(orig)) {
          setTextNodeTranslated(n, ' 프로젝트가 이미 존재합니다. 기존 프로젝트를 계속 사용하시겠습니까, 아니면 새 프로젝트를 만드시겠습니까?');
        }
      }
      return true;
    }

    return false;
  }

  function translateTextNode(node, skipAncestorCheck) {
    if (!isTranslationActive()) return;
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent) return;
    if (!skipAncestorCheck && shouldIgnoreElement(parent)) return;

    const raw = node.nodeValue;
    if (!raw) return;
    if (lastTranslatedMap.get(node) === raw) return;

    const trimmed = raw.trim();
    if (!trimmed) return;

    if (isUserContentContext(parent)) {
      // Allow known rich-editor placeholder overlays (long prompt strings or explicit placeholder elements)
      const phKo = PLACEHOLDERS[trimmed] || PLACEHOLDERS_LOWER[trimmed.toLowerCase()];
      const isPlaceholderEl =
        trimmed.length >= 16 ||
        parent.getAttribute('aria-hidden') === 'true' ||
        (typeof parent.className === 'string' && /placeholder/i.test(parent.className));
      if (phKo && phKo !== trimmed && isPlaceholderEl) {
        if (!originalTextMap.has(node)) originalTextMap.set(node, raw);
        const next = raw.replace(trimmed, phKo);
        lastTranslatedMap.set(node, next);
        node.nodeValue = next;
      }
      return;
    }

    const deleteProjBtn = parent.closest && parent.closest('[data-testid="delete-project-button"]');
    if (deleteProjBtn) {
      translateDeleteProjectButton(deleteProjBtn);
      return;
    }

    if (hasDirectPermanentlyDeleteText(parent)) {
      if (translateCompoundElement(parent)) return;
    } else if (parent.parentElement && hasDirectPermanentlyDeleteText(parent.parentElement)) {
      if (translateCompoundElement(parent.parentElement)) return;
    }

    if (hasDirectGreetingPrefix(parent)) {
      if (translateCompoundGreetingElement(parent)) return;
    } else if (parent.parentElement && hasDirectGreetingPrefix(parent.parentElement)) {
      if (translateCompoundGreetingElement(parent.parentElement)) return;
    }

    if (hasDirectFeedbackCompoundText(parent)) {
      if (translateCompoundFeedbackElement(parent)) return;
    } else if (parent.parentElement && hasDirectFeedbackCompoundText(parent.parentElement)) {
      if (translateCompoundFeedbackElement(parent.parentElement)) return;
    }

    if (isStreamedProseToken(node, parent)) return;

    // Avoid translating conversation list titles with open-ended verb rules; allow in main workspace/activity UI
    const allowVerbs = !(parent.closest && parent.closest('aside, nav'));
    let translated = null;
    if (trimmed === 'New' && parent.closest && parent.closest('[role="menu"], [role="listbox"], [role="option"], [role="menuitem"], [data-radix-popper-content-wrapper]')) {
      translated = '신규';
    } else {
      translated = translateString(trimmed, allowVerbs);
    }
    if (translated && translated !== trimmed) {
      if (!originalTextMap.has(node)) originalTextMap.set(node, raw);
      const next = raw.replace(trimmed, translated);
      lastTranslatedMap.set(node, next);
      node.nodeValue = next;
    }
  }

  function translateElementAttributes(el, skipAncestorCheck) {
    if (!isTranslationActive()) return;
    if (!el || el.nodeType !== 1) return;
    if (!skipAncestorCheck && shouldIgnoreElement(el)) return;

    for (let i = 0; i < ATTRS.length; i++) {
      const attr = ATTRS[i];
      const val = attr === 'placeholder' && 'placeholder' in el ? el.placeholder : el.getAttribute(attr);
      if (!val) continue;
      const trimmed = val.trim();
      if (!trimmed || TRANSLATED_VALUES.has(trimmed)) continue;

      const translated =
        attr === 'placeholder' || attr === 'data-placeholder'
          ? PLACEHOLDERS[trimmed] || PLACEHOLDERS_LOWER[trimmed.toLowerCase()] || translateString(trimmed, false)
          : translateString(trimmed, false);
      if (translated && translated !== trimmed) {
        let saved = originalAttrMap.get(el);
        if (!saved) {
          saved = Object.create(null);
          originalAttrMap.set(el, saved);
        }
        if (!(attr in saved)) saved[attr] = val;

        if (attr === 'placeholder' && 'placeholder' in el) {
          el.placeholder = translated;
        } else {
          el.setAttribute(attr, translated);
        }
      }
    }
  }

  const observedShadowRoots = new WeakSet();
  const observedSubDocs = new WeakSet();
  const OBSERVER_CONFIG = {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-label', 'title', 'placeholder', 'data-placeholder', 'data-tooltip'],
  };

  function observeShadowRootIfNeeded(sr) {
    if (!sr || !activeObserver || observedShadowRoots.has(sr)) return;
    try {
      observedShadowRoots.add(sr);
      activeObserver.observe(sr, OBSERVER_CONFIG);
    } catch (_e) {}
  }

  function observeSubDocIfNeeded(doc) {
    if (!doc || !doc.documentElement || !activeObserver || observedSubDocs.has(doc)) return;
    try {
      observedSubDocs.add(doc);
      activeObserver.observe(doc.documentElement, OBSERVER_CONFIG);
    } catch (_e) {}
  }

  function walkTranslateSubtree(root) {
    if (!isTranslationActive() || !root) return;
    if (root.nodeType === 3) {
      translateTextNode(root, false);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && shouldIgnoreElement(root)) return;

    if (root.nodeType === 1) {
      translateElementAttributes(root, true);
      if (root.shadowRoot) {
        observeShadowRootIfNeeded(root.shadowRoot);
        walkTranslateSubtree(root.shadowRoot);
      }
      if (root.tagName === 'IFRAME') {
        try {
          const subDoc = root.contentDocument;
          if (subDoc && subDoc.body) {
            observeSubDocIfNeeded(subDoc);
            walkTranslateSubtree(subDoc.body);
          }
        } catch (_e) {}
      }
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          if (node.nodeType === 1) {
            if (isIgnoredSelf(node)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
          const v = node.nodeValue;
          if (!v || !v.trim()) return NodeFilter.FILTER_SKIP;
          if (lastTranslatedMap.get(node) === v) return NodeFilter.FILTER_SKIP;
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    const textNodes = [];
    const shadowRoots = [];
    const subDocs = [];
    let cur;
    while ((cur = walker.nextNode())) {
      if (cur.nodeType === 1) {
        translateElementAttributes(cur, true);
        if (cur.shadowRoot) shadowRoots.push(cur.shadowRoot);
        if (cur.tagName === 'IFRAME') {
          try {
            if (cur.contentDocument && cur.contentDocument.body) {
              subDocs.push(cur.contentDocument);
            }
          } catch (_e) {}
        }
      } else {
        textNodes.push(cur);
      }
    }
    for (let i = 0; i < textNodes.length; i++) {
      translateTextNode(textNodes[i], true);
    }
    for (let i = 0; i < shadowRoots.length; i++) {
      observeShadowRootIfNeeded(shadowRoots[i]);
      walkTranslateSubtree(shadowRoots[i]);
    }
    for (let i = 0; i < subDocs.length; i++) {
      observeSubDocIfNeeded(subDocs[i]);
      walkTranslateSubtree(subDocs[i].body);
    }
  }

  function restoreOriginalDom(root) {
    if (!root) return;
    if (root.nodeType === 1 && root.shadowRoot) {
      restoreOriginalDom(root.shadowRoot);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let cur;
    while ((cur = walker.nextNode())) {
      if (cur.nodeType === 3) {
        if (originalTextMap.has(cur)) {
          const orig = originalTextMap.get(cur);
          lastTranslatedMap.delete(cur);
          cur.nodeValue = orig;
        }
      } else {
        if (cur.shadowRoot) restoreOriginalDom(cur.shadowRoot);
        const saved = originalAttrMap.get(cur);
        if (!saved) continue;
        for (const attr in saved) {
          if (attr === 'placeholder' && 'placeholder' in cur) {
            cur.placeholder = saved[attr];
          } else {
            cur.setAttribute(attr, saved[attr]);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Native Bottom-Left Sidebar Widget (Pixel-Matched to Settings Button!)
  //    - Optical icon size, exact left X, and text X measured via getBoundingClientRect
  //    - In-place DOM updates ONLY (Zero innerHTML rebuilds, Zero flicker!)
  //    - Daily limit & Weekly limit + Language [ 한글 | EN ] toggle
  // ---------------------------------------------------------------------------
  let sidebarWidgetEl = null;
  let widgetRefs = null;
  let sidebarResizeObserver = null;
  let cachedSettingsBtn = null;
  let lastAppliedNavStyle = Object.create(null);
  let lastThemeDark = null;

  // Optical fill ratio for our 24x24 SVGs (r=8.25, stroke-width=1.75 -> ink spans 2.875..21.125)
  const OUR_SVG_FILL_RATIO = 18.25 / 24;
  const OUR_SVG_INSET_RATIO = 2.875 / 24;

  function ensureWidgetStyles() {
    const head = document.head || document.documentElement;
    if (!head || document.getElementById('ag-sidebar-widget-style')) return;
    const style = document.createElement('style');
    style.id = 'ag-sidebar-widget-style';
    style.textContent = `
      #ag-sidebar-native-widget {
        /* Dynamically overridden from official Settings button at mount */
        --ag-nav-ff: var(--font-sans, "AGPretendard", "Pretendard Variable", "Pretendard", "Malgun Gothic", -apple-system, BlinkMacSystemFont, sans-serif);
        --ag-nav-fs: 13px;
        --ag-nav-fw: 450;
        --ag-nav-lh: 1.4;
        --ag-nav-ls: normal;
        --ag-nav-fg: inherit;
        --ag-nav-icon: 16px;
        --ag-nav-pl: 8px;
        --ag-nav-pr: 8px;
        --ag-nav-py: 6px;
        --ag-nav-gap: 8px;
        --ag-nav-radius: 8px;
        --ag-nav-ml: 0px;
        --ag-nav-mr: 0px;

        --ag-w-muted: rgba(127, 127, 127, 0.8);
        --ag-w-hover: rgba(127, 127, 127, 0.1);
        --ag-w-divider: rgba(127, 127, 127, 0.14);
        --ag-w-track: rgba(127, 127, 127, 0.2);
        --ag-w-bar: #737373;
        --ag-w-bar-warn: #f59e0b;
        --ag-w-bar-low: #ef4444;
        --ag-w-seg-bg: rgba(127, 127, 127, 0.12);
        --ag-w-seg-active-bg: rgba(127, 127, 127, 0.24);
        --ag-w-seg-active-fg: inherit;

        box-sizing: border-box;
        width: auto;
        margin: 0 var(--ag-nav-mr) 2px var(--ag-nav-ml);
        padding: 0;
        color: var(--ag-nav-fg);
        font-family: var(--ag-nav-ff);
        user-select: none;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      #ag-sidebar-native-widget * { box-sizing: border-box; }
      #ag-sidebar-native-widget.ag-theme-dark {
        --ag-w-muted: rgba(255, 255, 255, 0.54);
        --ag-w-hover: rgba(255, 255, 255, 0.065);
        --ag-w-divider: rgba(255, 255, 255, 0.08);
        --ag-w-track: rgba(255, 255, 255, 0.11);
        --ag-w-bar: #a3a3a3;
        --ag-w-seg-bg: rgba(255, 255, 255, 0.07);
        --ag-w-seg-active-bg: rgba(255, 255, 255, 0.18);
        --ag-w-seg-active-fg: #ffffff;
      }
      #ag-sidebar-native-widget.ag-theme-light {
        --ag-w-muted: rgba(15, 23, 42, 0.55);
        --ag-w-hover: rgba(0, 0, 0, 0.055);
        --ag-w-divider: rgba(0, 0, 0, 0.08);
        --ag-w-track: rgba(0, 0, 0, 0.09);
        --ag-w-bar: #737373;
        --ag-w-seg-bg: rgba(0, 0, 0, 0.06);
        --ag-w-seg-active-bg: #ffffff;
        --ag-w-seg-active-fg: #0f172a;
      }

      /* Usage Section — Pixel-aligned to official Settings nav item */
      .ag-w-usage {
        padding: var(--ag-nav-py) var(--ag-nav-pr) var(--ag-nav-py) var(--ag-nav-pl);
        border-radius: var(--ag-nav-radius);
        display: flex;
        flex-direction: column;
        gap: 7px;
        cursor: pointer;
        transition: background 0.14s ease;
      }
      .ag-w-usage:hover {
        background: var(--ag-w-hover);
      }
      .ag-w-nav-row {
        display: flex;
        align-items: center;
        gap: var(--ag-nav-gap);
        font-family: var(--ag-nav-ff);
        font-size: var(--ag-nav-fs);
        font-weight: var(--ag-nav-fw);
        line-height: var(--ag-nav-lh);
        letter-spacing: var(--ag-nav-ls);
        color: var(--ag-nav-fg);
      }
      .ag-w-nav-icon {
        width: var(--ag-nav-icon);
        height: var(--ag-nav-icon);
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: currentColor;
        opacity: 0.85;
      }
      .ag-w-nav-icon svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .ag-w-nav-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Daily & Weekly Compact Codex Bars */
      .ag-w-bars {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-left: calc(var(--ag-nav-icon) + var(--ag-nav-gap));
      }
      .ag-w-bar-item {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .ag-w-bar-meta {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 6px;
        font-size: 11px;
        line-height: 1.25;
      }
      .ag-w-bar-label {
        color: var(--ag-w-muted);
        font-weight: 460;
        white-space: nowrap;
      }
      .ag-w-bar-right {
        display: flex;
        align-items: baseline;
        gap: 5px;
        font-variant-numeric: tabular-nums;
      }
      .ag-w-bar-reset {
        font-size: 10px;
        color: var(--ag-w-muted);
        opacity: 0.85;
      }
      .ag-w-bar-pct {
        font-size: 11px;
        font-weight: 560;
        color: var(--ag-nav-fg);
      }
      .ag-w-track {
        width: 100%;
        height: 4px;
        flex-shrink: 0;
        border-radius: 999px;
        background: var(--ag-w-track);
        overflow: hidden;
      }
      .ag-w-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--ag-w-bar);
        transition: width 0.25s ease;
      }
      .ag-w-fill.warn { background: var(--ag-w-bar-warn); }
      .ag-w-fill.low  { background: var(--ag-w-bar-low); }

      /* Language & Theme Rows — Pixel-aligned to official Settings nav item */
      .ag-w-lang,
      .ag-w-theme {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: var(--ag-nav-py) var(--ag-nav-pr) var(--ag-nav-py) var(--ag-nav-pl);
        border-radius: var(--ag-nav-radius);
        transition: background 0.14s ease;
      }
      .ag-w-lang:hover,
      .ag-w-theme:hover {
        background: var(--ag-w-hover);
      }
      .ag-w-seg {
        display: inline-flex;
        align-items: center;
        padding: 2px;
        border-radius: 6px;
        background: var(--ag-w-seg-bg);
        gap: 2px;
        flex-shrink: 0;
      }
      .ag-w-seg-btn {
        border: none;
        background: transparent;
        color: var(--ag-w-muted);
        font-family: inherit;
        font-size: 11px;
        font-weight: 500;
        line-height: 1;
        padding: 3.5px 7px;
        border-radius: 4.5px;
        cursor: pointer;
        transition: all 0.14s ease;
        outline: none;
      }
      .ag-w-seg-btn:hover { color: var(--ag-nav-fg); }
      .ag-w-seg-btn.active {
        background: var(--ag-w-seg-active-bg);
        color: var(--ag-w-seg-active-fg);
        font-weight: 600;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
      }

      /* Collapsed Sidebar Compact Mode */
      #ag-sidebar-native-widget.ag-collapsed {
        align-items: center;
        margin: 0 0 2px 0;
        gap: 4px;
      }
      #ag-sidebar-native-widget.ag-collapsed .ag-w-usage,
      #ag-sidebar-native-widget.ag-collapsed .ag-w-lang,
      #ag-sidebar-native-widget.ag-collapsed .ag-w-theme { display: none; }
      .ag-w-mini {
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        width: 100%;
      }
      #ag-sidebar-native-widget.ag-collapsed .ag-w-mini { display: flex; }
      .ag-w-mini-btn {
        border: none;
        background: transparent;
        color: var(--ag-nav-fg);
        font-family: inherit;
        font-size: 11px;
        font-weight: 600;
        width: 30px;
        height: 26px;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ag-w-mini-btn:hover { background: var(--ag-w-hover); }
      .ag-w-mini-bar {
        width: 22px;
        height: 3px;
        border-radius: 999px;
        background: var(--ag-w-track);
        overflow: hidden;
      }
    `;
    head.appendChild(style);
  }

  function detectThemeIsDark(el) {
    try {
      let cur = el || document.body;
      while (cur && cur !== document.documentElement) {
        const bg = window.getComputedStyle(cur).backgroundColor;
        const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(bg || '');
        if (m) {
          const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
          if (alpha > 0.25) {
            const lum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
            return lum < 128;
          }
        }
        cur = cur.parentElement;
      }
      const cls = (document.documentElement.className + ' ' + (document.body ? document.body.className : '')).toLowerCase();
      if (cls.includes('light')) return false;
      if (cls.includes('dark')) return true;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (_e) {
      return true;
    }
  }

  function setCssVarIfChanged(el, prop, value) {
    if (lastAppliedNavStyle[prop] === value) return;
    lastAppliedNavStyle[prop] = value;
    el.style.setProperty(prop, value);
  }

  function findSettingsLabelTextNode(settingsBtn) {
    if (!settingsBtn) return null;
    try {
      const walker = document.createTreeWalker(settingsBtn, NodeFilter.SHOW_TEXT);
      let node;
      let firstNonEmpty = null;
      while ((node = walker.nextNode())) {
        const t = (node.nodeValue || '').trim();
        if (!t) continue;
        if (!firstNonEmpty) firstNonEmpty = node;
        if (/^(?:Settings|Open Settings|설정|설정 열기)$/i.test(t)) {
          return node;
        }
      }
      return firstNonEmpty;
    } catch (_e) {}
    return null;
  }

  function measureLabelTextLeft(labelEl, labelTextNode) {
    try {
      if (labelTextNode) {
        const range = document.createRange();
        range.selectNodeContents(labelTextNode);
        const r = range.getBoundingClientRect();
        if (r && r.width > 0) return r.left;
      }
    } catch (_e) {}
    const r = labelEl.getBoundingClientRect();
    return r && r.width > 0 ? r.left : null;
  }

  // Pixel-exact alignment & optical icon sizing cloned directly from official Settings button geometry
  function syncStyleFromSettingsButton(settingsBtn) {
    if (!sidebarWidgetEl || !settingsBtn || !sidebarWidgetEl.parentElement) return;
    if (sidebarWidgetEl.classList.contains('ag-collapsed')) return;
    try {
      const btnRect = settingsBtn.getBoundingClientRect();
      if (!btnRect || btnRect.width <= 0 || btnRect.height <= 0) return;

      const parent = sidebarWidgetEl.parentElement;
      const parentRect = parent.getBoundingClientRect();
      const parentStyle = window.getComputedStyle(parent);
      const parentContentLeft =
        parentRect.left + (parseFloat(parentStyle.paddingLeft) || 0) + (parseFloat(parentStyle.borderLeftWidth) || 0);
      const parentContentRight =
        parentRect.right - (parseFloat(parentStyle.paddingRight) || 0) - (parseFloat(parentStyle.borderRightWidth) || 0);
      const parentContentWidth = Math.max(1, parentContentRight - parentContentLeft);

      const btnStyle = window.getComputedStyle(settingsBtn);
      // Always resolve the innermost element directly wrapping the actual "Settings"/"설정" text node
      const labelTextNode = findSettingsLabelTextNode(settingsBtn);
      const labelEl = (labelTextNode && labelTextNode.parentElement) || settingsBtn;
      const lblStyle = window.getComputedStyle(labelEl);

      // Prefer exact <svg> element over outer wrapper spans
      const iconEl =
        settingsBtn.querySelector('svg') ||
        settingsBtn.querySelector('[class*="material"], i, img');

      let iconSize = 16;
      let ourIconBoxLeft = null;

      if (iconEl) {
        const ir = iconEl.getBoundingClientRect();
        if (ir && ir.width > 0 && ir.height > 0) {
          let measuredOptical = false;
          if (iconEl.tagName && iconEl.tagName.toLowerCase() === 'svg' && typeof iconEl.getBBox === 'function') {
            try {
              const vb = iconEl.viewBox && iconEl.viewBox.baseVal;
              const bb = iconEl.getBBox();
              if (vb && vb.width > 0 && vb.height > 0 && bb && bb.width > 0 && bb.height > 0) {
                const scaleX = ir.width / vb.width;
                const scaleY = ir.height / vb.height;
                const drawnW = bb.width * scaleX;
                const drawnH = bb.height * scaleY;
                const drawnSize = Math.max(drawnW, drawnH);
                if (drawnSize >= 10 && drawnSize <= 22) {
                  iconSize = Math.max(13, Math.min(22, Math.round(drawnSize / OUR_SVG_FILL_RATIO)));
                  const visualIconLeft = ir.left + (bb.x - vb.x) * scaleX;
                  ourIconBoxLeft = visualIconLeft - iconSize * OUR_SVG_INSET_RATIO;
                  measuredOptical = true;
                }
              }
            } catch (_e) {}
          }
          if (!measuredOptical) {
            const boxMeasured = Math.round(Math.max(ir.width, ir.height));
            if (boxMeasured >= 12 && boxMeasured <= 22) {
              iconSize = boxMeasured;
            } else {
              const ifs = parseFloat(window.getComputedStyle(iconEl).fontSize);
              if (Number.isFinite(ifs) && ifs >= 12 && ifs <= 22) iconSize = Math.round(ifs);
            }
            ourIconBoxLeft = ir.left;
          }
        }
      }

      // Align widget outer margins to exact Settings button left/right edges inside the shared container
      const ml = Math.max(0, Math.round(btnRect.left - parentContentLeft));
      const mr =
        btnRect.width >= parentContentWidth * 0.75
          ? Math.max(0, Math.round(parentContentRight - btnRect.right))
          : ml;

      const widgetLeftEdge = parentContentLeft + ml;
      const pl =
        ourIconBoxLeft !== null
          ? Math.max(0, Math.round(ourIconBoxLeft - widgetLeftEdge))
          : Math.max(0, Math.round(parseFloat(btnStyle.paddingLeft) || 8));
      const pr = Math.max(4, Math.round(parseFloat(btnStyle.paddingRight) || pl));
      const py = btnStyle.paddingTop || '6px';
      const radius = btnStyle.borderRadius || '8px';

      // Align label text left edge with Settings label text left edge
      let gapPx = null;
      const textLeft = measureLabelTextLeft(labelEl, labelTextNode);
      if (textLeft !== null) {
        const ourIconRightEdge = widgetLeftEdge + pl + iconSize;
        const diff = Math.round(textLeft - ourIconRightEdge);
        if (diff >= 3 && diff <= 24) {
          gapPx = diff + 'px';
        }
      }
      if (!gapPx) {
        gapPx =
          btnStyle.columnGap && btnStyle.columnGap !== 'normal'
            ? btnStyle.columnGap
            : btnStyle.gap && btnStyle.gap !== 'normal'
            ? btnStyle.gap
            : '8px';
      }

      if (lblStyle.fontFamily) {
        setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-ff', lblStyle.fontFamily);
      }
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-fs', lblStyle.fontSize || '13px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-fw', lblStyle.fontWeight || '450');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-lh', lblStyle.lineHeight || '1.4');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-ls', lblStyle.letterSpacing || 'normal');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-fg', lblStyle.color || btnStyle.color || 'inherit');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-icon', iconSize + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-pl', pl + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-pr', pr + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-py', py);
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-gap', gapPx);
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-radius', radius);
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-ml', ml + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-mr', mr + 'px');
    } catch (_e) {}
  }

  function formatResetRemaining(resetAt, isKo) {
    if (!resetAt) return '';
    const diffMs = resetAt - Date.now();
    if (diffMs <= 60000) return isKo ? '곧 초기화' : '<1m';
    const totalMin = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMin / 1440);
    const hours = Math.floor((totalMin % 1440) / 60);
    const mins = totalMin % 60;
    if (days > 0) {
      return isKo ? (hours > 0 ? `${days}일 ${hours}시간` : `${days}일`) : (hours > 0 ? `${days}d ${hours}h` : `${days}d`);
    }
    if (hours > 0) {
      return isKo ? (mins > 0 ? `${hours}시간 ${mins}분` : `${hours}시간`) : (mins > 0 ? `${hours}h ${mins}m` : `${hours}h`);
    }
    return isKo ? `${mins}분` : `${mins}m`;
  }

  function findSidebarSettingsElement() {
    if (!document.body) return null;
    const vh = window.innerHeight || 800;
    const candidates = document.querySelectorAll('button, a, [role="button"]');
    let best = null;
    let bestScore = -1;

    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el.closest('#ag-sidebar-native-widget')) continue;
      if (el.closest('[role="dialog"]')) continue;

      const testId = (el.getAttribute('data-testid') || '').toLowerCase();
      if (testId.startsWith('settings-nav-item-')) continue;

      const txt = (el.textContent || '').trim();
      const aria = (el.getAttribute('aria-label') || '').trim();
      const title = (el.getAttribute('title') || '').trim();

      const isSettingsLabel =
        /^(?:Settings|Open Settings|설정|설정 열기)$/i.test(txt) ||
        /^(?:Settings|Open Settings|설정|설정 열기)(?:\s*\([^)]+\))?$/i.test(aria) ||
        /^(?:Settings|Open Settings|설정|설정 열기)(?:\s*\([^)]+\))?$/i.test(title) ||
        (testId.includes('settings') && !testId.includes('editor') && !testId.includes('notification'));

      if (!isSettingsLabel) continue;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.left > 240 || rect.width > 340) continue;

      let score = 0;
      if (rect.top > vh * 0.45) score += 50;
      if (rect.top > vh * 0.7) score += 30;
      if (rect.left < 60) score += 20;
      if (el.closest('aside, nav')) score += 15;
      if (/^(?:Settings|설정)$/i.test(txt)) score += 15;

      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }

    if (!best) return null;

    let anchor = best;
    const p = best.parentElement;
    if (p && p.children.length === 1 && p.parentElement && p.parentElement.tagName !== 'BODY') {
      const pStyle = window.getComputedStyle(p.parentElement);
      if (pStyle.display === 'flex' && pStyle.flexDirection === 'column') {
        anchor = p;
      }
    }

    return { button: best, anchor, container: anchor.parentElement };
  }

  function syncWidgetThemeOnly() {
    if (!sidebarWidgetEl) return;
    const isDark = detectThemeIsDark(sidebarWidgetEl.parentElement);
    if (lastThemeDark !== isDark) {
      lastThemeDark = isDark;
      sidebarWidgetEl.classList.toggle('ag-theme-dark', isDark);
      sidebarWidgetEl.classList.toggle('ag-theme-light', !isDark);
      if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
        syncStyleFromSettingsButton(cachedSettingsBtn);
      }
    }
  }

  function updateBarRowInPlace(refs, label, item, isKo) {
    if (!refs) return;
    const pct = item && typeof item.pct === 'number' ? item.pct : null;
    const resetTxt = item && item.resetAt ? formatResetRemaining(item.resetAt, isKo) : '';
    const pctTxt = pct !== null ? (isKo ? pct + '% 남음' : pct + '%') : '--';
    const widthVal = (pct !== null ? pct : 0) + '%';
    const warn = pct !== null && pct >= 15 && pct < 40;
    const low = pct !== null && pct < 15;

    if (refs.label.textContent !== label) refs.label.textContent = label;
    if (refs.reset.textContent !== resetTxt) refs.reset.textContent = resetTxt;
    const wantResetDisplay = resetTxt ? '' : 'none';
    if (refs.reset.style.display !== wantResetDisplay) refs.reset.style.display = wantResetDisplay;
    if (refs.pct.textContent !== pctTxt) refs.pct.textContent = pctTxt;
    if (refs.fill.style.width !== widthVal) refs.fill.style.width = widthVal;
    if (refs.fill.classList.contains('warn') !== warn) refs.fill.classList.toggle('warn', warn);
    if (refs.fill.classList.contains('low') !== low) refs.fill.classList.toggle('low', low);
  }

  function renderSidebarWidgetContents(forceSyncStyle) {
    if (!sidebarWidgetEl || !widgetRefs) return;
    const isKo = isTranslationActive();
    syncWidgetThemeOnly();

    if (forceSyncStyle && cachedSettingsBtn && cachedSettingsBtn.isConnected) {
      syncStyleFromSettingsButton(cachedSettingsBtn);
    }

    const wantUsageDisplay = SHOW_USAGE_WIDGET ? '' : 'none';
    if (widgetRefs.usageSection && widgetRefs.usageSection.style.display !== wantUsageDisplay) {
      widgetRefs.usageSection.style.display = wantUsageDisplay;
    }

    const daily = SHOW_USAGE_WIDGET && quotaState && quotaState.daily ? quotaState.daily : null;
    const weekly = SHOW_USAGE_WIDGET && quotaState && quotaState.weekly ? quotaState.weekly : null;

    if (SHOW_USAGE_WIDGET) {
      const usageTitle = isKo ? '모델 사용량' : 'Model Usage';
      if (widgetRefs.usageTitle.textContent !== usageTitle) {
        widgetRefs.usageTitle.textContent = usageTitle;
      }

      updateBarRowInPlace(widgetRefs.daily, isKo ? '5시간 한도' : '5-hour limit', daily, isKo);
      updateBarRowInPlace(widgetRefs.weekly, isKo ? '주간 한도' : 'Weekly limit', weekly, isKo);
    }

    const langTitle = currentMode === MODES.BILINGUAL ? '언어 (Lang)' : (isKo ? '언어' : 'Language');
    if (widgetRefs.langTitle.textContent !== langTitle) {
      widgetRefs.langTitle.textContent = langTitle;
    }
    const isPureKo = currentMode === MODES.KOREAN;
    const isBi = currentMode === MODES.BILINGUAL;
    const isEn = currentMode === MODES.OFF;
    if (widgetRefs.koBtn.classList.contains('active') !== isPureKo) {
      widgetRefs.koBtn.classList.toggle('active', isPureKo);
    }
    if (widgetRefs.biBtn && widgetRefs.biBtn.classList.contains('active') !== isBi) {
      widgetRefs.biBtn.classList.toggle('active', isBi);
    }
    if (widgetRefs.enBtn.classList.contains('active') !== isEn) {
      widgetRefs.enBtn.classList.toggle('active', isEn);
    }

    const themeTitle = isKo ? '테마' : 'Theme';
    if (widgetRefs.themeTitle && widgetRefs.themeTitle.textContent !== themeTitle) {
      widgetRefs.themeTitle.textContent = themeTitle;
    }
    const isYangphago = currentTheme === THEMES.YANGPHAGO;
    if (widgetRefs.themeYpBtn) {
      const ypLabel = isKo ? '양파고' : 'YP';
      if (widgetRefs.themeYpBtn.textContent !== ypLabel) widgetRefs.themeYpBtn.textContent = ypLabel;
      if (widgetRefs.themeYpBtn.classList.contains('active') !== isYangphago) {
        widgetRefs.themeYpBtn.classList.toggle('active', isYangphago);
      }
    }
    if (widgetRefs.themeDefBtn) {
      const defLabel = isKo ? '기본' : 'Default';
      if (widgetRefs.themeDefBtn.textContent !== defLabel) widgetRefs.themeDefBtn.textContent = defLabel;
      if (widgetRefs.themeDefBtn.classList.contains('active') !== !isYangphago) {
        widgetRefs.themeDefBtn.classList.toggle('active', !isYangphago);
      }
    }

    const miniTxt = isPureKo ? '한' : (isBi ? '한/E' : 'EN');
    const miniTitle = isKo ? '언어 전환 (Ctrl+Shift+L)' : 'Switch Language (Ctrl+Shift+L)';
    if (widgetRefs.miniBtn.textContent !== miniTxt) widgetRefs.miniBtn.textContent = miniTxt;
    if (widgetRefs.miniBtn.title !== miniTitle) widgetRefs.miniBtn.title = miniTitle;

    const primaryPct = SHOW_USAGE_WIDGET ? (daily ? daily.pct : weekly ? weekly.pct : null) : null;
    const showMiniBar = SHOW_USAGE_WIDGET && primaryPct !== null ? '' : 'none';
    if (widgetRefs.miniBar.style.display !== showMiniBar) {
      widgetRefs.miniBar.style.display = showMiniBar;
    }
    if (SHOW_USAGE_WIDGET && primaryPct !== null) {
      const badgePrefix = quotaState && quotaState.activeModelLabel ? `[${quotaState.activeModelLabel}] ` : '';
      const miniBarTitle = isKo
        ? `${badgePrefix}5시간 한도 ${primaryPct}% 남음`
        : `${badgePrefix}5-hour limit ${primaryPct}%`;
      const miniWidth = primaryPct + '%';
      const warn = primaryPct >= 15 && primaryPct < 40;
      const low = primaryPct < 15;
      if (widgetRefs.miniBar.title !== miniBarTitle) widgetRefs.miniBar.title = miniBarTitle;
      if (widgetRefs.miniFill.style.width !== miniWidth) widgetRefs.miniFill.style.width = miniWidth;
      if (widgetRefs.miniFill.classList.contains('warn') !== warn) widgetRefs.miniFill.classList.toggle('warn', warn);
      if (widgetRefs.miniFill.classList.contains('low') !== low) widgetRefs.miniFill.classList.toggle('low', low);
    }
  }

  function createSidebarWidgetElement() {
    const el = document.createElement('div');
    el.id = 'ag-sidebar-native-widget';
    el.setAttribute('data-ag-ignore', 'true');

    // Optically padded 24x24 SVGs (r=8.25, stroke-width=1.75 -> 76% fill, matching Settings gear icon)
    const gaugeSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l3.5-3.5"/><path d="M5.24 17.93a8.25 8.25 0 1 1 13.52 0"/></svg>`;
    const globeSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.25"/><ellipse cx="12" cy="12" rx="3.8" ry="8.25"/><path d="M3.75 12h16.5"/></svg>`;
    const paletteSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.75a8.25 8.25 0 0 0 0 16.5c1.1 0 1.9-.7 1.9-1.7 0-.45-.18-.85-.45-1.15-.27-.3-.42-.7-.42-1.15 0-.95.75-1.7 1.7-1.7h2a3.5 3.5 0 0 0 3.5-3.5c0-4.05-3.7-7.3-8.23-7.3Z"/><circle cx="8.5" cy="11.5" r="0.8" fill="currentColor"/><circle cx="11.5" cy="8.5" r="0.8" fill="currentColor"/><circle cx="15" cy="9.5" r="0.8" fill="currentColor"/></svg>`;

    // Build static DOM skeleton ONCE; all future updates happen strictly in-place (zero flicker!)
    el.innerHTML = `
      <div class="ag-w-lang">
        <div class="ag-w-nav-row">
          <span class="ag-w-nav-icon">${globeSvg}</span>
          <span class="ag-w-nav-text" data-ag-ref="lang-title"></span>
        </div>
        <div class="ag-w-seg" role="group" aria-label="Language">
          <button type="button" class="ag-w-seg-btn" data-ag-lang="korean">한글</button>
          <button type="button" class="ag-w-seg-btn" data-ag-lang="bilingual">병기</button>
          <button type="button" class="ag-w-seg-btn" data-ag-lang="off">EN</button>
        </div>
      </div>
      <div class="ag-w-theme">
        <div class="ag-w-nav-row">
          <span class="ag-w-nav-icon">${paletteSvg}</span>
          <span class="ag-w-nav-text" data-ag-ref="theme-title"></span>
        </div>
        <div class="ag-w-seg" role="group" aria-label="Theme">
          <button type="button" class="ag-w-seg-btn" data-ag-theme="yangphago">양파고</button>
          <button type="button" class="ag-w-seg-btn" data-ag-theme="default">기본</button>
        </div>
      </div>
      <div class="ag-w-usage">
        <div class="ag-w-nav-row">
          <span class="ag-w-nav-icon">${gaugeSvg}</span>
          <span class="ag-w-nav-text" data-ag-ref="usage-title"></span>
        </div>
        <div class="ag-w-bars">
          <div class="ag-w-bar-item">
            <div class="ag-w-bar-meta">
              <span class="ag-w-bar-label" data-ag-ref="daily-label"></span>
              <span class="ag-w-bar-right">
                <span class="ag-w-bar-reset" data-ag-ref="daily-reset" style="display:none;"></span>
                <span class="ag-w-bar-pct" data-ag-ref="daily-pct">--</span>
              </span>
            </div>
            <div class="ag-w-track">
              <div class="ag-w-fill" data-ag-ref="daily-fill" style="width: 0%;"></div>
            </div>
          </div>
          <div class="ag-w-bar-item">
            <div class="ag-w-bar-meta">
              <span class="ag-w-bar-label" data-ag-ref="weekly-label"></span>
              <span class="ag-w-bar-right">
                <span class="ag-w-bar-reset" data-ag-ref="weekly-reset" style="display:none;"></span>
                <span class="ag-w-bar-pct" data-ag-ref="weekly-pct">--</span>
              </span>
            </div>
            <div class="ag-w-track">
              <div class="ag-w-fill" data-ag-ref="weekly-fill" style="width: 0%;"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="ag-w-mini">
        <button type="button" class="ag-w-mini-btn" data-ag-action="toggle-lang"></button>
        <div class="ag-w-mini-bar" data-ag-ref="mini-bar" style="display:none;">
          <div class="ag-w-fill" data-ag-ref="mini-fill" style="width: 0%;"></div>
        </div>
      </div>
    `;

    widgetRefs = {
      usageSection: el.querySelector('.ag-w-usage'),
      usageTitle: el.querySelector('[data-ag-ref="usage-title"]'),
      daily: {
        label: el.querySelector('[data-ag-ref="daily-label"]'),
        reset: el.querySelector('[data-ag-ref="daily-reset"]'),
        pct: el.querySelector('[data-ag-ref="daily-pct"]'),
        fill: el.querySelector('[data-ag-ref="daily-fill"]'),
      },
      weekly: {
        label: el.querySelector('[data-ag-ref="weekly-label"]'),
        reset: el.querySelector('[data-ag-ref="weekly-reset"]'),
        pct: el.querySelector('[data-ag-ref="weekly-pct"]'),
        fill: el.querySelector('[data-ag-ref="weekly-fill"]'),
      },
      langTitle: el.querySelector('[data-ag-ref="lang-title"]'),
      koBtn: el.querySelector('[data-ag-lang="korean"]'),
      biBtn: el.querySelector('[data-ag-lang="bilingual"]'),
      enBtn: el.querySelector('[data-ag-lang="off"]'),
      themeTitle: el.querySelector('[data-ag-ref="theme-title"]'),
      themeYpBtn: el.querySelector('[data-ag-theme="yangphago"]'),
      themeDefBtn: el.querySelector('[data-ag-theme="default"]'),
      miniBtn: el.querySelector('[data-ag-action="toggle-lang"]'),
      miniBar: el.querySelector('[data-ag-ref="mini-bar"]'),
      miniFill: el.querySelector('[data-ag-ref="mini-fill"]'),
    };

    el.addEventListener('click', (e) => {
      const target = e.target && e.target.closest ? e.target : null;
      if (!target) return;

      const langBtn = target.closest('[data-ag-lang]');
      if (langBtn) {
        e.preventDefault();
        e.stopPropagation();
        const next = langBtn.getAttribute('data-ag-lang');
        if (next && next !== currentMode) {
          window.__antigravity_set_lang_mode(next);
        }
        return;
      }

      const themeBtn = target.closest('[data-ag-theme]');
      if (themeBtn) {
        e.preventDefault();
        e.stopPropagation();
        const nextTheme = themeBtn.getAttribute('data-ag-theme');
        if (nextTheme && nextTheme !== currentTheme) {
          window.__kortigravity_set_theme(nextTheme);
        }
        return;
      }

      const toggleBtn = target.closest('[data-ag-action="toggle-lang"]');
      if (toggleBtn) {
        e.preventDefault();
        e.stopPropagation();
        const nextMode = currentMode === MODES.KOREAN ? MODES.BILINGUAL : (currentMode === MODES.BILINGUAL ? MODES.OFF : MODES.KOREAN);
        window.__antigravity_set_lang_mode(nextMode);
        return;
      }

      const usageSec = target.closest('.ag-w-usage');
      if (usageSec) {
        e.preventDefault();
        e.stopPropagation();
        // Open Settings -> Model & Usage tab to refresh live daily + weekly quota on demand
        const existingQuotaNav = Array.from(document.querySelectorAll('button, a, [role="button"], [role="tab"]')).find((btn) => {
          if (btn.closest('#ag-sidebar-native-widget')) return false;
          const t = (btn.textContent || '').trim();
          return /^(?:Models?\s*&\s*Usage|View Usage|모델 및 사용량|사용량 보기)$/i.test(t);
        });
        if (existingQuotaNav) {
          existingQuotaNav.click();
          return;
        }
        if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
          cachedSettingsBtn.click();
          let tries = 0;
          const tryClickUsageTab = () => {
            tries++;
            const nav = Array.from(document.querySelectorAll('[role="dialog"] button, [role="dialog"] a, [data-testid^="settings-nav-item-"]')).find((btn) => {
              const t = (btn.textContent || '').trim();
              return /^(?:Models?\s*&\s*Usage|Usage|모델 및 사용량|사용량)$/i.test(t);
            });
            if (nav) {
              nav.click();
            } else if (tries < 10) {
              setTimeout(tryClickUsageTab, 80);
            }
          };
          setTimeout(tryClickUsageTab, 80);
        }
      }
    });

    return el;
  }

  function mountSidebarWidget() {
    if (!document.body) return;
    ensureWidgetStyles();

    const legacy = document.getElementById('antigravity-lang-switcher');
    if (legacy) legacy.remove();

    if (sidebarWidgetEl && sidebarWidgetEl.isConnected) return;

    const target = findSidebarSettingsElement();
    if (!target || !target.container) return;

    cachedSettingsBtn = target.button;
    lastAppliedNavStyle = Object.create(null);
    lastThemeDark = null;

    if (!sidebarWidgetEl) {
      sidebarWidgetEl = createSidebarWidgetElement();
    }

    target.container.insertBefore(sidebarWidgetEl, target.anchor);
    renderSidebarWidgetContents(true);

    // Re-sync exact geometry once layout & fonts settle
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
          syncStyleFromSettingsButton(cachedSettingsBtn);
        }
      });
    }
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => {
        if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
          syncStyleFromSettingsButton(cachedSettingsBtn);
        }
      }).catch(() => {});
    }

    if (typeof ResizeObserver !== 'undefined') {
      if (sidebarResizeObserver) sidebarResizeObserver.disconnect();
      sidebarResizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          if (sidebarWidgetEl) {
            const collapsed = w > 0 && w < 145;
            sidebarWidgetEl.classList.toggle('ag-collapsed', collapsed);
            if (!collapsed && cachedSettingsBtn && cachedSettingsBtn.isConnected) {
              syncStyleFromSettingsButton(cachedSettingsBtn);
            }
          }
        }
      });
      sidebarResizeObserver.observe(target.container);
      const curW = target.container.getBoundingClientRect().width;
      sidebarWidgetEl.classList.toggle('ag-collapsed', curW > 0 && curW < 145);
    }
  }

  quotaListeners.add(() => {
    renderSidebarWidgetContents(false);
  });

  // ---------------------------------------------------------------------------
  // 8. Toast Notification & Global Mode Switcher API
  // ---------------------------------------------------------------------------
  function showToast(msg) {
    if (!document.body) return;
    const prev = document.getElementById('ag-i18n-toast');
    if (prev) prev.remove();

    const isDark = detectThemeIsDark(document.body);
    const toast = document.createElement('div');
    toast.id = 'ag-i18n-toast';
    toast.setAttribute(
      'style',
      `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${isDark ? 'rgba(24, 24, 27, 0.94)' : 'rgba(255, 255, 255, 0.96)'};
      color: ${isDark ? '#f4f4f5' : '#0f172a'};
      border: 1px solid ${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)'};
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 550;
      z-index: 2147483647;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
      backdrop-filter: blur(10px);
      transition: opacity 0.22s ease;
      pointer-events: none;
      font-family: "AGPretendard", "Pretendard Variable", "Pretendard", -apple-system, sans-serif;
    `
    );
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 240);
    }, 1400);
  }

  window.__antigravity_get_lang_mode = function () {
    return currentMode;
  };

  window.__kortigravity_get_theme = function () {
    return currentTheme;
  };

  window.__kortigravity_set_theme = function (theme) {
    const next = normalizeTheme(theme);
    currentTheme = next;
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch (_e) {}
    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.setTheme === 'function') {
        window.__agI18nBridge.setTheme(next);
      }
    } catch (_e) {}
    syncFontClass();
    markSidebarProjectRows();
    renderSidebarWidgetContents(false);
    showToast(next === THEMES.YANGPHAGO ? '테마: yangphago' : '테마: 기본 (Default)');
  };

  // Untranslated UI Scanner (Ctrl+Shift+U or window.__kortigravity_scan_untranslated())
  window.__kortigravity_scan_untranslated = function () {
    const found = Object.create(null);
    const uiSelector = 'button, a, [role="button"], [role="menuitem"], [role="tab"], [role="option"], label, h1, h2, h3, h4, nav span, aside span, [role="dialog"] span, [role="dialog"] p';
    const els = document.querySelectorAll(uiSelector);
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (shouldIgnoreElement(el) || isUserContentContext(el)) continue;
      if (el.getAttribute('data-kg-project-row') === 'true' || el.closest('[data-kg-project-row="true"]')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      for (let j = 0; j < el.childNodes.length; j++) {
        const c = el.childNodes[j];
        if (c.nodeType !== 3) continue;
        const txt = (c.nodeValue || '').replace(/\s+/g, ' ').trim();
        if (!txt || txt.length < 2 || txt.length > 60) continue;
        if (/[가-힣]/.test(txt)) continue;
        if (!/[A-Za-z]{2,}/.test(txt)) continue;
        if (/^https?:\/\/|^\d+[smhdw%]?$|^[A-Z0-9_./:-]+$/.test(txt)) continue;
        if (lookupExact(txt)) continue;
        found[txt] = '';
      }
    }
    const keys = Object.keys(found).sort();
    const outObj = {};
    keys.forEach((k) => { outObj[k] = ''; });
    const jsonText = JSON.stringify(outObj, null, 2);
    console.log('[Kortigravity] Untranslated UI candidates (' + keys.length + '):\n' + jsonText);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(jsonText).catch(() => {});
      }
    } catch (_e) {}
    showToast('미번역 후보 ' + keys.length + '개 스캔 완료 (콘솔/클립보드)');
    return outObj;
  };

  window.__antigravity_set_lang_mode = function (mode) {
    const next = normalizeMode(mode);
    currentMode = next;
    try {
      localStorage.setItem(STORAGE_MODE_KEY, next);
    } catch (_e) {}

    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.setLangMode === 'function') {
        window.__agI18nBridge.setLangMode(next);
      }
    } catch (_e) {}

    syncFontClass();

    isProcessing = true;
    try {
      if (document.body) {
        // Always restore original English first so switching korean <-> bilingual re-renders cleanly
        restoreOriginalDom(document.body);
        if (isTranslationActive()) {
          walkTranslateSubtree(document.body);
        }
        markSidebarProjectRows();
      }
    } finally {
      if (activeObserver) activeObserver.takeRecords();
      isProcessing = false;
    }

    renderSidebarWidgetContents(true);
    const toastMsg =
      next === MODES.KOREAN
        ? '언어: 한국어 (순수 한글)'
        : next === MODES.BILINGUAL
          ? '언어: 한영 병기 (Bilingual)'
          : 'Language: English';
    showToast(toastMsg);
  };

  if (!window.__ag_shortcut_v3) {
    window.__ag_shortcut_v3 = true;
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l' || e.code === 'KeyL')) {
        e.preventDefault();
        const nextMode =
          currentMode === MODES.KOREAN
            ? MODES.BILINGUAL
            : currentMode === MODES.BILINGUAL
              ? MODES.OFF
              : MODES.KOREAN;
        window.__antigravity_set_lang_mode(nextMode);
      } else if (e.ctrlKey && e.shiftKey && (e.key === 'U' || e.key === 'u' || e.code === 'KeyU')) {
        e.preventDefault();
        window.__kortigravity_scan_untranslated();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Lightweight Zero-Flicker MutationObserver Lifecycle
  // ---------------------------------------------------------------------------
  let activeObserver = null;
  let themeObserver = null;
  let isProcessing = false;
  let mountTimer = null;
  let scrapeTimer = null;

  function isOwnOverlayNode(node) {
    if (!node) return false;
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return false;
    if (el.id === 'ag-sidebar-native-widget' || el.id === 'ag-i18n-toast') return true;
    return Boolean(el.closest && el.closest('#ag-sidebar-native-widget, #ag-i18n-toast'));
  }

  function scheduleMaintenance() {
    if (!mountTimer && (!sidebarWidgetEl || !sidebarWidgetEl.isConnected)) {
      mountTimer = setTimeout(() => {
        mountTimer = null;
        ensureFontStylesheet();
        ensureYangphagoStylesheet();
        markSidebarProjectRows();
        mountSidebarWidget();
      }, 180);
    }
    if (!scrapeTimer) {
      scrapeTimer = setTimeout(() => {
        scrapeTimer = null;
        recomputeActiveQuotaForCurrentModel(reduxStoreRef, false);
        syncQuotaFromReduxStore();
        scrapeQuotaFromDom();
      }, 350);
    }
  }

  function startObserver() {
    const target = document.documentElement || document.body;
    if (!target) {
      setTimeout(startObserver, 30);
      return;
    }

    ensureFontStylesheet();
    isProcessing = true;
    try {
      if (isTranslationActive()) {
        walkTranslateSubtree(target);
      }
      markSidebarProjectRows();
    } finally {
      isProcessing = false;
    }

    if (activeObserver) activeObserver.disconnect();
    activeObserver = new MutationObserver((records) => {
      if (isProcessing) return;
      isProcessing = true;
      let sawExternalMutation = false;

      try {
        for (let i = 0; i < records.length; i++) {
          const m = records[i];
          if (isOwnOverlayNode(m.target)) continue;
          if (m.type === 'characterData') {
            if (isTranslationActive()) translateTextNode(m.target, false);
          } else if (m.type === 'attributes') {
            if (isTranslationActive()) translateElementAttributes(m.target, false);
          } else if (m.type === 'childList') {
            if (m.addedNodes && m.addedNodes.length > 0) {
              for (let j = 0; j < m.addedNodes.length; j++) {
                const added = m.addedNodes[j];
                if (isOwnOverlayNode(added)) continue;
                sawExternalMutation = true;
                if (isTranslationActive()) {
                  walkTranslateSubtree(added);
                }
              }
            } else if (m.removedNodes && m.removedNodes.length > 0) {
              for (let j = 0; j < m.removedNodes.length; j++) {
                if (!isOwnOverlayNode(m.removedNodes[j])) {
                  sawExternalMutation = true;
                  break;
                }
              }
            }
          }
        }
      } finally {
        activeObserver.takeRecords();
        isProcessing = false;
      }

      if (sawExternalMutation) {
        scheduleMaintenance();
      }
    });

    activeObserver.observe(target, OBSERVER_CONFIG);

    // Re-scan dynamically hydrated popovers / portals / menus after pointer/click/key interactions
    if (!window.__ag_popover_rescan_v3) {
      window.__ag_popover_rescan_v3 = true;
      let popTimer1 = null;
      let popTimer2 = null;
      let popTimer3 = null;
      const rescanDocumentUi = () => {
        if (isProcessing) return;
        const root = document.documentElement || document.body;
        if (!root) return;
        isProcessing = true;
        try {
          if (isTranslationActive()) walkTranslateSubtree(root);
          markSidebarProjectRows();
        } finally {
          if (activeObserver) activeObserver.takeRecords();
          isProcessing = false;
        }
      };
      let modelCheckTimer1 = null;
      let modelCheckTimer2 = null;
      const scheduleInteractiveRescan = () => {
        if (SHOW_USAGE_WIDGET) {
          if (modelCheckTimer1) clearTimeout(modelCheckTimer1);
          if (modelCheckTimer2) clearTimeout(modelCheckTimer2);
          modelCheckTimer1 = setTimeout(() => {
            recomputeActiveQuotaForCurrentModel(reduxStoreRef, false);
          }, 120);
          modelCheckTimer2 = setTimeout(() => {
            recomputeActiveQuotaForCurrentModel(reduxStoreRef, false);
            syncQuotaFromReduxStore();
          }, 450);
        }
        if (!isTranslationActive() && currentTheme !== THEMES.YANGPHAGO) return;
        if (popTimer1) clearTimeout(popTimer1);
        if (popTimer2) clearTimeout(popTimer2);
        if (popTimer3) clearTimeout(popTimer3);
        popTimer1 = setTimeout(rescanDocumentUi, 40);
        popTimer2 = setTimeout(rescanDocumentUi, 160);
        popTimer3 = setTimeout(rescanDocumentUi, 420);
      };
      document.addEventListener('pointerdown', scheduleInteractiveRescan, true);
      document.addEventListener('click', scheduleInteractiveRescan, true);
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape' || ev.key === 'ArrowDown' || ev.key === '/') {
          scheduleInteractiveRescan();
        }
      }, true);
    }

    if (themeObserver) themeObserver.disconnect();
    themeObserver = new MutationObserver(() => {
      syncWidgetThemeOnly();
      markSidebarProjectRows();
    });
    if (document.documentElement) {
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme'],
      });
    }
    if (document.body) {
      themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme'],
      });
    }

    setTimeout(() => {
      hydrateQuotaFromBridgeAsync();
      markSidebarProjectRows();
      mountSidebarWidget();
      syncQuotaFromReduxStore();
    }, 250);
    setTimeout(() => {
      syncQuotaFromReduxStore();
      scrapeQuotaFromDom();
    }, 1500);

    if (window.__ag_i18n_tick) clearInterval(window.__ag_i18n_tick);
    window.__ag_i18n_tick = setInterval(() => {
      if (!document.body) return;
      markSidebarProjectRows();
      syncQuotaFromReduxStore();
      if (!sidebarWidgetEl || !sidebarWidgetEl.isConnected) {
        mountSidebarWidget();
      } else {
        renderSidebarWidgetContents(false);
      }
    }, 30000);
  }

  startObserver();
})();
