'use strict';

if (typeof process !== 'undefined') {
  process.noAsar = true;
}

/**
 * Kortigravity Dynamic ASAR Patcher (v4.0)
 *
 * Version-resilient dynamic localization & theme patcher for Google Antigravity.
 * - Zero external npm dependencies (runs on Node.js or Antigravity.exe with ELECTRON_RUN_AS_NODE=1).
 * - Uses a version-independent Bootstrap Entrypoint (`dist/__kortigravity_boot.js`) +
 *   auto-discovered Preload bridge (`__kg_i18n:preload-ready`) instead of fragile
 *   hardcoded line/variable anchors in dist/utils.js, dist/tray.js, dist/updater.js, etc.
 * - Supports 3 language modes (korean / bilingual / off) + custom theme (yangphago / default).
 * - Includes `--diagnose` mode to inspect future Antigravity updates safely.
 *
 * Credits & Licenses:
 * - Original Base: hermits-diner/antigravity-korean (MIT)
 * - Upstream Extended: cordmin/Hantigravity (MIT)
 * - Kortigravity Maintainer: yangphago (MIT)
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PATCH_MARKER = '__kortigravity_patch_v4__';
const BOOT_REL_PATH = 'dist/__kortigravity_boot.js';

// ---------------------------------------------------------------------------
// 1. Minimal Pure-JS ASAR Reader & Writer
// ---------------------------------------------------------------------------

function readAsar(asarPath) {
  const buf = fs.readFileSync(asarPath);
  if (buf.length < 16) {
    throw new Error('Invalid ASAR archive (too small): ' + asarPath);
  }
  const size1 = buf.readUInt32LE(0);
  const size2 = buf.readUInt32LE(4);
  const strLen = buf.readUInt32LE(12);
  if (size1 !== 4) {
    throw new Error('Unexpected ASAR pickle header size: ' + size1);
  }
  const headerJson = buf.slice(16, 16 + strLen).toString('utf8');
  const header = JSON.parse(headerJson);
  const baseOffset = 8 + size2;
  return { buf, header, baseOffset };
}

function getFileNode(header, relPath) {
  const parts = relPath.split('/').filter(Boolean);
  let node = header;
  for (const part of parts) {
    if (!node || !node.files || !node.files[part]) {
      return null;
    }
    node = node.files[part];
  }
  return node;
}

function readAsarFile(asar, relPath) {
  const node = getFileNode(asar.header, relPath);
  if (!node || node.files || node.unpacked) {
    return null;
  }
  const offset = parseInt(node.offset, 10);
  const size = parseInt(node.size, 10);
  return asar.buf.slice(asar.baseOffset + offset, asar.baseOffset + offset + size);
}

function listAsarFiles(header, prefix = '', out = []) {
  if (!header || !header.files) return out;
  for (const k of Object.keys(header.files)) {
    const child = header.files[k];
    const rel = prefix ? `${prefix}/${k}` : k;
    if (child.files) {
      if (rel === 'node_modules' || rel.startsWith('node_modules/')) continue;
      listAsarFiles(child, rel, out);
    } else if (!child.unpacked && child.link === undefined) {
      out.push(rel);
    }
  }
  return out;
}

function setFileNode(header, relPath, fileEntry) {
  const parts = relPath.split('/').filter(Boolean);
  let node = header;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!node.files) node.files = {};
    if (!node.files[part]) node.files[part] = { files: {} };
    node = node.files[part];
  }
  if (!node.files) node.files = {};
  node.files[parts[parts.length - 1]] = fileEntry;
}

function writeAsar(asar, overrides, outputPath) {
  const newHeader = JSON.parse(JSON.stringify(asar.header));

  for (const relPath of Object.keys(overrides)) {
    const existing = getFileNode(newHeader, relPath);
    if (!existing) {
      setFileNode(newHeader, relPath, { size: 0, offset: '0' });
    }
  }

  const dataChunks = [];
  let currentOffset = 0;

  function traverse(node, prefix) {
    if (!node.files) return;
    const keys = Object.keys(node.files);
    for (const k of keys) {
      const child = node.files[k];
      const relPath = prefix ? `${prefix}/${k}` : k;
      if (child.files) {
        traverse(child, relPath);
      } else if (child.unpacked) {
        // Preserve unpacked metadata
      } else if (child.link !== undefined) {
        // Preserve symlink metadata
      } else if (Object.prototype.hasOwnProperty.call(overrides, relPath)) {
        const contentBuf = Buffer.isBuffer(overrides[relPath])
          ? overrides[relPath]
          : Buffer.from(overrides[relPath], 'utf8');
        child.size = contentBuf.length;
        child.offset = String(currentOffset);
        delete child.integrity;
        dataChunks.push(contentBuf);
        currentOffset += contentBuf.length;
      } else {
        const origOffset = parseInt(child.offset, 10);
        const origSize = parseInt(child.size, 10);
        const contentBuf = asar.buf.slice(asar.baseOffset + origOffset, asar.baseOffset + origOffset + origSize);
        child.size = contentBuf.length;
        child.offset = String(currentOffset);
        dataChunks.push(contentBuf);
        currentOffset += contentBuf.length;
      }
    }
  }

  traverse(newHeader, '');

  const headerStr = JSON.stringify(newHeader);
  const headerStrBuf = Buffer.from(headerStr, 'utf8');
  const padLen = (4 - (headerStrBuf.length % 4)) % 4;
  const alignedStrLen = headerStrBuf.length + padLen;

  const size3 = 4 + alignedStrLen;
  const size2 = 4 + size3;
  const headerPrefix = Buffer.alloc(16);
  headerPrefix.writeUInt32LE(4, 0);
  headerPrefix.writeUInt32LE(size2, 4);
  headerPrefix.writeUInt32LE(size3, 8);
  headerPrefix.writeUInt32LE(headerStrBuf.length, 12);

  const padBuf = Buffer.alloc(padLen, 0);
  const tmpPath = outputPath + '.tmp';
  const fd = fs.openSync(tmpPath, 'w');
  try {
    fs.writeSync(fd, headerPrefix);
    fs.writeSync(fd, headerStrBuf);
    if (padLen > 0) fs.writeSync(fd, padBuf);
    for (const chunk of dataChunks) {
      if (chunk.length > 0) fs.writeSync(fd, chunk);
    }
  } catch (writeErr) {
    try { fs.closeSync(fd); } catch (_e) {}
    try { fs.unlinkSync(tmpPath); } catch (_e) {}
    throw writeErr;
  }
  fs.closeSync(fd);

  let lastErr = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.renameSync(tmpPath, outputPath);
      return;
    } catch (err) {
      lastErr = err;
      if (err && (err.code === 'EPERM' || err.code === 'EBUSY' || err.code === 'EACCES')) {
        try {
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
        } catch (_e) {
          const until = Date.now() + 150;
          while (Date.now() < until) {}
        }
        continue;
      }
      break;
    }
  }
  try {
    fs.copyFileSync(tmpPath, outputPath);
    try { fs.unlinkSync(tmpPath); } catch (_e) {}
  } catch (copyErr) {
    try { fs.unlinkSync(tmpPath); } catch (_e) {}
    throw lastErr || copyErr;
  }
}

// ---------------------------------------------------------------------------
// 2. Dynamic Target Auto-Discovery
// ---------------------------------------------------------------------------

function discoverTargets(asar) {
  const pkgBuf = readAsarFile(asar, 'package.json');
  if (!pkgBuf) {
    throw new Error('package.json not found inside app.asar');
  }
  const pkg = JSON.parse(pkgBuf.toString('utf8'));
  const origMain = pkg.__kortigravity_orig_main || pkg.main || 'dist/main.js';
  const allFiles = listAsarFiles(asar.header);
  const distJsFiles = allFiles.filter((f) => f.endsWith('.js') && !f.includes('__mocks__'));

  // Discover Hub preload script
  let preloadTarget = null;
  if (readAsarFile(asar, 'dist/preload.js')) {
    preloadTarget = 'dist/preload.js';
  } else {
    for (const f of distJsFiles) {
      if (!/preload/i.test(f)) continue;
      const buf = readAsarFile(asar, f);
      if (!buf) continue;
      const txt = buf.toString('utf8');
      if (txt.includes('contextBridge') && (txt.includes('updater:') || txt.includes('dialog:open-workspace'))) {
        preloadTarget = f;
        break;
      }
    }
  }

  // Optionally discover menu helper file (graceful enhancement for dynamic submenu insertion)
  let menuTarget = null;
  if (readAsarFile(asar, 'dist/menu.js')) {
    menuTarget = 'dist/menu.js';
  } else {
    for (const f of distJsFiles) {
      const buf = readAsarFile(asar, f);
      if (!buf) continue;
      if (buf.toString('utf8').includes('function addItemToSubmenu')) {
        menuTarget = f;
        break;
      }
    }
  }

  return {
    pkg,
    version: pkg.version || 'unknown',
    origMain,
    preloadTarget,
    menuTarget,
    fileCount: allFiles.length,
  };
}

// ---------------------------------------------------------------------------
// 3. Version-Independent Bootstrap Script Generator
// ---------------------------------------------------------------------------

function buildBootstrapScript(origMainRelFromRoot) {
  // Compute require path relative to dist/__kortigravity_boot.js
  const normalizedOrig = origMainRelFromRoot.replace(/\\/g, '/').replace(/^\.\//, '');
  let relRequirePath = path.posix.relative('dist', normalizedOrig);
  if (!relRequirePath.startsWith('.')) {
    relRequirePath = './' + relRequirePath;
  }

  return `'use strict';
// ${PATCH_MARKER}
// Kortigravity Version-Independent Main-Process Bootstrapper
const __kgFs = require('fs');
const __kgPath = require('path');
const __kgModule = require('module');

const __KG_ORIG_MAIN = ${JSON.stringify(relRequirePath)};

function __kgNormalizeMode(raw) {
  if (raw === 'off' || raw === 'english' || raw === 'en') return 'off';
  if (raw === 'bilingual' || raw === 'bi') return 'bilingual';
  return 'korean';
}

function __kgNormalizeTheme(raw) {
  if (raw === 'default' || raw === 'off' || raw === 'none') return 'default';
  return 'yangphago';
}

const __kgMenuKo = {
  'File': '파일',
  'Edit': '편집',
  'View': '보기',
  'Window': '창',
  'Help': '도움말',
  'New Window': '새 창',
  'Connect to WSL': 'WSL에 연결',
  'Reopen Locally': '로컬에서 다시 열기',
  'Zoom In': '확대',
  'Zoom Out': '축소',
  'Reset Zoom': '원래 크기로',
  'Actual Size': '실제 크기',
  'Toggle Full Screen': '전체 화면 전환',
  'Toggle Developer Tools': '개발자 도구 전환',
  'Reload': '새로고침',
  'Force Reload': '강제 새로고침',
  'Minimize': '최소화',
  'Maximize': '최대화',
  'Zoom': '확대/축소',
  'Close': '닫기',
  'Close Window': '창 닫기',
  'Quit': '종료',
  'Exit': '종료',
  'Docs': '문서',
  'Undo': '실행 취소',
  'Redo': '다시 실행',
  'Cut': '잘라내기',
  'Copy': '복사',
  'Paste': '붙여넣기',
  'Paste and Match Style': '스타일 일치시켜 붙여넣기',
  'Delete': '삭제',
  'Select All': '모두 선택',
  'Learn More': '자세히 알아보기',
  'Check for Updates...': '업데이트 확인...',
  'Open Debug Console': '디버그 콘솔 열기',
  'Debug Console': '디버그 콘솔',
  'Language': '언어',
};

const __kgDialogExact = {
  'Check for Updates': '업데이트 확인',
  'No updates available': '사용 가능한 업데이트가 없습니다.',
  'Update Available': '업데이트 가능',
  'Update Ready': '업데이트 준비 완료',
  'OK': '확인',
  'Cancel': '취소',
  'Close': '닫기',
  'Cannot open folder': '폴더를 열 수 없습니다',
  'Folder is on the Windows filesystem': '폴더가 Windows 파일 시스템에 있습니다',
  'Connect a device': '기기 연결',
  'Stop SSH server': 'SSH 서버 중지',
  'Stop Server': '서버 중지',
  'Choose another SSH config file': '다른 SSH 설정 파일 선택',
  'Choose Another File…': '다른 파일 선택…',
  'Choose Another File...': '다른 파일 선택...',
};

const __kgNotifExact = {
  'An agent needs your confirmation': '에이전트가 확인을 요청하고 있습니다',
  'An agent needs your permission': '에이전트가 권한 승인을 요청하고 있습니다',
  'Agent finished': '에이전트 작업 완료',
  'Agent needs your input': '에이전트가 입력을 기다리고 있습니다',
  'Agent needs your attention': '에이전트가 확인을 요청하고 있습니다',
  'Agent needs your approval': '에이전트가 승인을 요청하고 있습니다',
  'Agent needs confirmation': '에이전트가 확인을 요청하고 있습니다',
  'Agent needs permission': '에이전트가 권한 승인을 요청하고 있습니다',
  'Agent needs input': '에이전트가 입력을 기다리고 있습니다',
  'Agent needs attention': '에이전트가 확인을 요청하고 있습니다',
  'Agent needs approval': '에이전트가 승인을 요청하고 있습니다',
  'Action needed': '사용자 확인 필요',
  'Action required': '사용자 확인 필요',
  'Input needed': '입력 필요',
  'Input required': '입력 필요',
  'Approval needed': '승인 필요',
  'Approval required': '승인 필요',
  'Permission required': '권한 승인 필요',
  'Waiting for your input': '사용자 입력 대기 중',
  'Waiting for your approval': '사용자 승인 대기 중',
  'Waiting for input': '입력 대기 중',
  'Waiting for approval': '승인 대기 중',
  'Agent stopped': '에이전트 중지됨',
  'Agent failed': '에이전트 오류 발생',
  'Agent encountered an error': '에이전트 오류 발생',
  'Agent terminated due to error': '오류로 인해 에이전트가 종료되었습니다',
  'Task completed': '작업 완료',
  'Task finished': '작업 완료',
  'Update Ready': '업데이트 준비 완료',
  'Update Available': '업데이트 가능',
};

const __kgNotifPrefixes = [
  ['Agent finished: ', '에이전트 작업 완료: '],
  ['Agent needs your input: ', '에이전트 입력 대기: '],
  ['Agent needs your attention: ', '에이전트 확인 필요: '],
  ['Agent needs your approval: ', '에이전트 승인 필요: '],
  ['Agent needs your confirmation: ', '에이전트 확인 필요: '],
  ['Agent needs your permission: ', '에이전트 권한 필요: '],
  ['Agent needs input: ', '에이전트 입력 대기: '],
  ['Agent needs attention: ', '에이전트 확인 필요: '],
  ['Agent needs approval: ', '에이전트 승인 필요: '],
  ['Agent needs confirmation: ', '에이전트 확인 필요: '],
  ['Agent needs permission: ', '에이전트 권한 필요: '],
  ['Action needed: ', '확인 필요: '],
  ['Action required: ', '확인 필요: '],
  ['Approval needed: ', '승인 필요: '],
  ['Approval required: ', '승인 필요: '],
  ['Input needed: ', '입력 필요: '],
  ['Input required: ', '입력 필요: '],
  ['Permission required: ', '권한 필요: '],
  ['Waiting for your input: ', '입력 대기 중: '],
  ['Waiting for your approval: ', '승인 대기 중: '],
  ['Waiting for input: ', '입력 대기 중: '],
  ['Waiting for approval: ', '승인 대기 중: '],
  ['Agent stopped: ', '에이전트 중지됨: '],
  ['Agent failed: ', '에이전트 오류: '],
  ['Agent error: ', '에이전트 오류: '],
  ['Task completed: ', '작업 완료: '],
  ['Task finished: ', '작업 완료: '],
];

let __kgCachedScript = null;
let __kgCachedFontBuf = null;
let __kgElectronMod = null;
const __kgHubWebContents = new Set();
const __kgHookedWebContents = new WeakSet();
let __kgOrigSetAppMenu = null;
let __kgOrigBuildFromTemplate = null;

function __kgNormalizeLabel(label) {
  return typeof label === 'string' ? label.replace(/&/g, '').trim() : '';
}

function __kgGetPrefsPath() {
  try {
    if (__kgElectronMod && __kgElectronMod.app && typeof __kgElectronMod.app.getPath === 'function') {
      return __kgPath.join(__kgElectronMod.app.getPath('userData'), 'kortigravity_prefs.json');
    }
  } catch (_e) {}
  return null;
}

function __kgReadUserPrefs() {
  try {
    const p = __kgGetPrefsPath();
    if (p && __kgFs.existsSync(p)) {
      const parsed = JSON.parse(__kgFs.readFileSync(p, 'utf8'));
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (_e) {}
  return null;
}

function __kgWriteUserPrefs(mutator) {
  try {
    const p = __kgGetPrefsPath();
    if (!p) return;
    let cur = {};
    if (__kgFs.existsSync(p)) {
      try { cur = JSON.parse(__kgFs.readFileSync(p, 'utf8')) || {}; } catch (_e) { cur = {}; }
    }
    mutator(cur);
    cur.updatedAt = Date.now();
    __kgFs.writeFileSync(p, JSON.stringify(cur, null, 2), 'utf8');
  } catch (_e) {}
}

function __kgLoadDictAndState() {
  let dict = null;
  let dictMtimeMs = 0;
  const dictCandidates = [
    __kgPath.join(process.resourcesPath || '', 'korean_dict.json'),
    __kgPath.join(__dirname, 'korean_dict.json'),
  ];
  for (const dp of dictCandidates) {
    try {
      if (__kgFs.existsSync(dp)) {
        const parsed = JSON.parse(__kgFs.readFileSync(dp, 'utf8'));
        if (parsed) {
          dict = parsed;
          try { dictMtimeMs = __kgFs.statSync(dp).mtimeMs || 0; } catch (_e) {}
          break;
        }
      }
    } catch (_e) {}
  }

  const userPrefs = __kgReadUserPrefs();
  const useUserPrefs = Boolean(userPrefs && typeof userPrefs.updatedAt === 'number' && userPrefs.updatedAt >= dictMtimeMs);

  const mode = global.__kgLangModeOverride
    ? __kgNormalizeMode(global.__kgLangModeOverride)
    : __kgNormalizeMode((useUserPrefs && userPrefs.mode) || (dict && dict.mode));

  const theme = global.__kgThemeOverride
    ? __kgNormalizeTheme(global.__kgThemeOverride)
    : __kgNormalizeTheme((useUserPrefs && userPrefs.theme) || (dict && dict.theme));

  if (__kgCachedScript === null) {
    __kgCachedScript = '';
    const scriptCandidates = [
      __kgPath.join(process.resourcesPath || '', 'standalone_injector.js'),
      __kgPath.join(__dirname, 'standalone_injector.js'),
    ];
    for (const sp of scriptCandidates) {
      try {
        if (__kgFs.existsSync(sp)) {
          __kgCachedScript = __kgFs.readFileSync(sp, 'utf8');
          break;
        }
      } catch (_e) {}
    }
  }

  return { mode, theme, dict, script: __kgCachedScript };
}

function __kgLoadFontBuffer() {
  if (__kgCachedFontBuf !== null) return __kgCachedFontBuf;
  const fontCandidates = [
    __kgPath.join(process.resourcesPath || '', 'fonts', 'PretendardVariable.woff2'),
    __kgPath.join(__dirname, 'fonts', 'PretendardVariable.woff2'),
  ];
  for (const fp of fontCandidates) {
    try {
      if (__kgFs.existsSync(fp)) {
        __kgCachedFontBuf = __kgFs.readFileSync(fp);
        return __kgCachedFontBuf;
      }
    } catch (_e) {}
  }
  __kgCachedFontBuf = Buffer.alloc(0);
  return __kgCachedFontBuf;
}

function __kgUpdateExternalDict(mutator) {
  try {
    const extDict = __kgPath.join(process.resourcesPath || '', 'korean_dict.json');
    if (__kgFs.existsSync(extDict)) {
      const parsed = JSON.parse(__kgFs.readFileSync(extDict, 'utf8'));
      mutator(parsed);
      __kgFs.writeFileSync(extDict, JSON.stringify(parsed, null, 2), 'utf8');
    }
  } catch (_e) {}
}

global.__kgPersistLangMode = function (nextMode) {
  const normalized = __kgNormalizeMode(nextMode);
  global.__kgLangModeOverride = normalized;
  __kgUpdateExternalDict((d) => { d.mode = normalized; });
  __kgWriteUserPrefs((p) => { p.mode = normalized; });
};

global.__kgPersistTheme = function (nextTheme) {
  const normalized = __kgNormalizeTheme(nextTheme);
  global.__kgThemeOverride = normalized;
  __kgUpdateExternalDict((d) => { d.theme = normalized; });
  __kgWriteUserPrefs((p) => { p.theme = normalized; });
};

global.__kgNormalizeMenuLabel = __kgNormalizeLabel;
global.__kgMenuLabelMatches = function (item, targetEnglishLabel) {
  if (!item) return false;
  const orig = __kgNormalizeLabel(item.__kgOrigLabel || item.label);
  const cur = __kgNormalizeLabel(item.label);
  const ko = __kgMenuKo[targetEnglishLabel];
  if (orig === targetEnglishLabel || cur === targetEnglishLabel) return true;
  if (ko && (cur === ko || cur === ko + ' (' + targetEnglishLabel + ')')) return true;
  return false;
};

function __kgFormatMenuLabel(cleanOrig, mode) {
  if (mode === 'off') return cleanOrig;
  const ko = __kgMenuKo[cleanOrig];
  if (!ko) return cleanOrig;
  if (mode === 'bilingual' && ko !== cleanOrig) {
    return ko + ' (' + cleanOrig + ')';
  }
  return ko;
}

function __kgTranslateMenuRecursive(menu, mode) {
  if (!menu || !Array.isArray(menu.items)) return;
  menu.items.forEach((item) => {
    if (item && typeof item.label === 'string' && item.label) {
      if (!item.__kgOrigLabel) {
        item.__kgOrigLabel = item.label;
      }
      const cleanOrig = __kgNormalizeLabel(item.__kgOrigLabel);
      if (mode === 'off') {
        item.label = item.__kgOrigLabel;
      } else {
        const translated = __kgFormatMenuLabel(cleanOrig, mode);
        item.label = translated || item.__kgOrigLabel;
      }
    }
    if (item && item.submenu) {
      __kgTranslateMenuRecursive(item.submenu, mode);
    }
  });
}

function __kgTranslateTrayLabel(label, mode) {
  if (typeof label !== 'string' || !label || mode === 'off') return label;
  const format = (ko) => (mode === 'bilingual' && ko !== label && label.length <= 24 ? ko + ' (' + label + ')' : ko);
  if (label === 'No agents running') return format('실행 중인 에이전트 없음');
  const m = label.match(/^(\\d+) agents? running$/);
  if (m) return '에이전트 ' + m[1] + '개 실행 중';
  if (label.startsWith('Open ')) return label.slice(5) + ' 열기';
  if (__kgMenuKo[label]) return format(__kgMenuKo[label]);
  return label;
}

function __kgTranslateTemplateItems(items, mode) {
  if (!Array.isArray(items)) return items;
  return items.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const copy = Object.assign({}, item);
    if (typeof copy.label === 'string') {
      copy.label = __kgTranslateTrayLabel(copy.label, mode);
    }
    if (Array.isArray(copy.submenu)) {
      copy.submenu = __kgTranslateTemplateItems(copy.submenu, mode);
    }
    return copy;
  });
}

function __kgTranslateDialogText(text, exactMap) {
  if (typeof text !== 'string' || !text) return text;
  if (Object.prototype.hasOwnProperty.call(__kgDialogExact, text)) return __kgDialogExact[text];
  if (exactMap && Object.prototype.hasOwnProperty.call(exactMap, text)) return exactMap[text];
  return text;
}

function __kgTranslateDialogOptions(opts) {
  if (!opts || typeof opts !== 'object') return opts;
  try {
    const state = __kgLoadDictAndState();
    if (state.mode === 'off') return opts;
    const exactMap = state.dict && state.dict.exact ? state.dict.exact : null;
    const copy = Object.assign({}, opts);
    if (typeof copy.title === 'string') copy.title = __kgTranslateDialogText(copy.title, exactMap);
    if (typeof copy.message === 'string') copy.message = __kgTranslateDialogText(copy.message, exactMap);
    if (typeof copy.detail === 'string') copy.detail = __kgTranslateDialogText(copy.detail, exactMap);
    if (Array.isArray(copy.buttons)) {
      copy.buttons = copy.buttons.map((b) => __kgTranslateDialogText(b, exactMap));
    }
    return copy;
  } catch (_e) {
    return opts;
  }
}

function __kgTranslateNotificationText(text, exactMap) {
  if (typeof text !== 'string' || !text) return text;
  const trimmed = text.trim();
  if (Object.prototype.hasOwnProperty.call(__kgNotifExact, trimmed)) return __kgNotifExact[trimmed];
  if (exactMap && Object.prototype.hasOwnProperty.call(exactMap, trimmed)) return exactMap[trimmed];
  for (const [enPrefix, koPrefix] of __kgNotifPrefixes) {
    if (text.startsWith(enPrefix)) {
      const rest = text.slice(enPrefix.length);
      const tRest = (exactMap && Object.prototype.hasOwnProperty.call(exactMap, rest)) ? exactMap[rest] : rest;
      return koPrefix + tRest;
    }
  }
  return text;
}

function __kgTranslateNotificationOptions(opts) {
  if (!opts || typeof opts !== 'object') return opts;
  try {
    const state = __kgLoadDictAndState();
    if (state.mode === 'off') return opts;
    const exactMap = state.dict && state.dict.exact ? state.dict.exact : null;
    const copy = Object.assign({}, opts);
    if (typeof copy.title === 'string') copy.title = __kgTranslateNotificationText(copy.title, exactMap);
    if (typeof copy.body === 'string') copy.body = __kgTranslateNotificationText(copy.body, exactMap);
    return copy;
  } catch (_e) {
    return opts;
  }
}

function __kgGetQuotaCachePath(electronMod) {
  try {
    if (electronMod && electronMod.app && typeof electronMod.app.getPath === 'function') {
      return __kgPath.join(electronMod.app.getPath('userData'), 'ag_i18n_quota_cache.json');
    }
  } catch (_e) {}
  return __kgPath.join(process.resourcesPath || __dirname, 'ag_i18n_quota_cache.json');
}

function __kgReadQuotaCache(electronMod) {
  try {
    const p = __kgGetQuotaCachePath(electronMod);
    if (__kgFs.existsSync(p)) {
      return JSON.parse(__kgFs.readFileSync(p, 'utf8'));
    }
  } catch (_e) {}
  return null;
}

function __kgWriteQuotaCache(electronMod, data) {
  try {
    if (!data || typeof data !== 'object') return false;
    const p = __kgGetQuotaCachePath(electronMod);
    __kgFs.writeFileSync(p, JSON.stringify(data), 'utf8');
    return true;
  } catch (_e) {
    return false;
  }
}

function __kgBroadcastJs(electronMod, js) {
  const seen = new Set();
  const runOnWc = (wc) => {
    if (!wc || wc.isDestroyed?.() || seen.has(wc)) return;
    seen.add(wc);
    try {
      wc.executeJavaScript(js).catch(() => undefined);
    } catch (_e) {}
  };
  for (const wc of __kgHubWebContents) {
    if (!wc || wc.isDestroyed?.()) {
      __kgHubWebContents.delete(wc);
      continue;
    }
    runOnWc(wc);
  }
  try {
    if (electronMod && electronMod.BrowserWindow) {
      for (const w of electronMod.BrowserWindow.getAllWindows()) {
        runOnWc(w.webContents);
      }
    }
  } catch (_e) {}
}

function __kgInjectIntoWebContents(electronMod, wc) {
  if (!wc || wc.isDestroyed?.()) return;
  try {
    const url = typeof wc.getURL === 'function' ? wc.getURL() : '';
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) return;
    const state = __kgLoadDictAndState();
    if (!state || !state.script) return;
    const cfg = {
      mode: state.mode,
      theme: state.theme,
      dict: state.dict,
      quotaCache: __kgReadQuotaCache(electronMod),
    };
    const fullCode = 'window.__ag_i18n_config = ' + JSON.stringify(cfg) + ';\\n' + state.script;
    wc.executeJavaScript(fullCode).catch((err) => {
      console.error('[Kortigravity] Error executing injector:', err);
    });
  } catch (err) {
    console.error('[Kortigravity] Inject hook error:', err);
  }
}

function __kgAttachHubWebContents(electronMod, wc) {
  if (!wc || wc.isDestroyed?.()) return;
  __kgHubWebContents.add(wc);
  if (__kgHookedWebContents.has(wc)) {
    // Already hooked; ensure injected if already loaded
    if (typeof wc.isLoadingMainFrame === 'function' && !wc.isLoadingMainFrame()) {
      __kgInjectIntoWebContents(electronMod, wc);
    }
    return;
  }
  __kgHookedWebContents.add(wc);
  const onReady = () => __kgInjectIntoWebContents(electronMod, wc);
  wc.on('dom-ready', onReady);
  wc.on('did-finish-load', onReady);
  wc.once('destroyed', () => {
    __kgHubWebContents.delete(wc);
  });
  if (typeof wc.isLoadingMainFrame === 'function' && !wc.isLoadingMainFrame()) {
    onReady();
  }
}

function __kgSetupElectronHooks(realElectron) {
  if (realElectron) __kgElectronMod = realElectron;
  if (global.__kgElectronHooksInitialized) return;
  global.__kgElectronHooksInitialized = true;

  // 1. Register IPC handlers for preload bridge & mode/theme switching
  if (realElectron.ipcMain) {
    realElectron.ipcMain.on('__kg_i18n:preload-ready', (event) => {
      if (event && event.sender) {
        __kgAttachHubWebContents(realElectron, event.sender);
      }
    });
    realElectron.ipcMain.handle('__ag_i18n:get-font', () => {
      try {
        const buf = __kgLoadFontBuffer();
        return buf && buf.length > 0 ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : null;
      } catch (_e) {
        return null;
      }
    });
    realElectron.ipcMain.handle('__ag_i18n:set-lang-mode', (_event, nextMode) => {
      const normalized = __kgNormalizeMode(nextMode);
      global.__kgPersistLangMode(normalized);
      if (typeof global.__kgRefreshAppMenu === 'function') {
        global.__kgRefreshAppMenu(normalized);
      }
      return normalized;
    });
    realElectron.ipcMain.handle('__ag_i18n:set-theme', (_event, nextTheme) => {
      const normalized = __kgNormalizeTheme(nextTheme);
      global.__kgPersistTheme(normalized);
      return normalized;
    });
    realElectron.ipcMain.handle('__ag_i18n:get-quota-cache', () => __kgReadQuotaCache(realElectron));
    realElectron.ipcMain.handle('__ag_i18n:save-quota-cache', (_event, data) => __kgWriteQuotaCache(realElectron, data));
  }

  // 2. Patch Menu.setApplicationMenu & Menu.buildFromTemplate
  const refreshMenu = (mode) => {
    try {
      const m = realElectron.Menu && realElectron.Menu.getApplicationMenu();
      if (!m) return;
      __kgTranslateMenuRecursive(m, __kgNormalizeMode(mode));
      if (__kgOrigSetAppMenu) __kgOrigSetAppMenu(m);
    } catch (_e) {}
  };
  global.__kgRefreshAppMenu = refreshMenu;

  const switchModeAll = (mode) => {
    const normalized = __kgNormalizeMode(mode);
    global.__kgPersistLangMode(normalized);
    refreshMenu(normalized);
    __kgBroadcastJs(realElectron, "window.__antigravity_set_lang_mode && window.__antigravity_set_lang_mode('" + normalized + "')");
  };

  const switchThemeAll = (theme) => {
    const normalized = __kgNormalizeTheme(theme);
    global.__kgPersistTheme(normalized);
    __kgBroadcastJs(realElectron, "window.__kortigravity_set_theme && window.__kortigravity_set_theme('" + normalized + "')");
  };

  const applyMenuPatch = (menu) => {
    if (!menu || !Array.isArray(menu.items)) return;
    const state = __kgLoadDictAndState();
    const langMenuId = 'kortigravity-lang-menu';
    if (!menu.items.some((i) => i && i.id === langMenuId)) {
      const langMenuItem = new realElectron.MenuItem({
        id: langMenuId,
        label: 'Language',
        submenu: [
          new realElectron.MenuItem({
            label: '한국어 (순수 한글)',
            click: () => switchModeAll('korean'),
          }),
          new realElectron.MenuItem({
            label: '한영 병기 (Bilingual)',
            click: () => switchModeAll('bilingual'),
          }),
          new realElectron.MenuItem({
            label: 'English (원본)',
            click: () => switchModeAll('off'),
          }),
          new realElectron.MenuItem({ type: 'separator' }),
          new realElectron.MenuItem({
            label: '테마: yangphago (프로젝트 진하게)',
            click: () => switchThemeAll('yangphago'),
          }),
          new realElectron.MenuItem({
            label: '테마: 기본 (Default)',
            click: () => switchThemeAll('default'),
          }),
        ],
      });
      langMenuItem.__kgOrigLabel = 'Language';
      const helpIndex = menu.items.findIndex((i) => global.__kgMenuLabelMatches(i, 'Help'));
      if (helpIndex >= 0) {
        menu.insert(helpIndex, langMenuItem);
      } else {
        menu.append(langMenuItem);
      }
    }
    __kgTranslateMenuRecursive(menu, state.mode);
  };

  try {
    if (realElectron.Menu && typeof realElectron.Menu.setApplicationMenu === 'function') {
      __kgOrigSetAppMenu = realElectron.Menu.setApplicationMenu.bind(realElectron.Menu);
      realElectron.Menu.setApplicationMenu = function (menu) {
        try {
          if (menu) applyMenuPatch(menu);
        } catch (_e) {}
        return __kgOrigSetAppMenu(menu);
      };
    }
    if (realElectron.Menu && typeof realElectron.Menu.buildFromTemplate === 'function') {
      __kgOrigBuildFromTemplate = realElectron.Menu.buildFromTemplate.bind(realElectron.Menu);
      realElectron.Menu.buildFromTemplate = function (template) {
        try {
          const state = __kgLoadDictAndState();
          if (state.mode !== 'off' && Array.isArray(template)) {
            template = __kgTranslateTemplateItems(template, state.mode);
          }
        } catch (_e) {}
        return __kgOrigBuildFromTemplate(template);
      };
    }
  } catch (_e) {}

  // 3. Patch Dialog APIs
  try {
    if (realElectron.dialog) {
      if (typeof realElectron.dialog.showMessageBox === 'function') {
        const orig = realElectron.dialog.showMessageBox.bind(realElectron.dialog);
        realElectron.dialog.showMessageBox = function (...args) {
          if (args.length >= 2 && args[1] && typeof args[1] === 'object') {
            args[1] = __kgTranslateDialogOptions(args[1]);
          } else if (args.length >= 1 && args[0] && typeof args[0] === 'object' && !args[0].webContents) {
            args[0] = __kgTranslateDialogOptions(args[0]);
          }
          return orig(...args);
        };
      }
      if (typeof realElectron.dialog.showMessageBoxSync === 'function') {
        const origSync = realElectron.dialog.showMessageBoxSync.bind(realElectron.dialog);
        realElectron.dialog.showMessageBoxSync = function (...args) {
          if (args.length >= 2 && args[1] && typeof args[1] === 'object') {
            args[1] = __kgTranslateDialogOptions(args[1]);
          } else if (args.length >= 1 && args[0] && typeof args[0] === 'object' && !args[0].webContents) {
            args[0] = __kgTranslateDialogOptions(args[0]);
          }
          return origSync(...args);
        };
      }
      if (typeof realElectron.dialog.showErrorBox === 'function') {
        const origErr = realElectron.dialog.showErrorBox.bind(realElectron.dialog);
        realElectron.dialog.showErrorBox = function (title, content) {
          try {
            const state = __kgLoadDictAndState();
            if (state.mode !== 'off') {
              const exactMap = state.dict && state.dict.exact ? state.dict.exact : null;
              title = __kgTranslateDialogText(title, exactMap);
              content = __kgTranslateDialogText(content, exactMap);
            }
          } catch (_e) {}
          return origErr(title, content);
        };
      }
    }
  } catch (_e) {}
}

// Intercept require('electron') to wrap Notification & MenuItem transparently across all app files
let __kgElectronProxy = null;
let __kgPatchedNotification = null;
let __kgPatchedMenuItem = null;
const __kgOrigModuleLoad = __kgModule._load;

__kgModule._load = function (request, parent, isMain) {
  const loaded = __kgOrigModuleLoad.apply(this, arguments);
  if (request === 'electron' && loaded && typeof loaded === 'object') {
    try {
      __kgSetupElectronHooks(loaded);
      if (!__kgElectronProxy) {
        __kgElectronProxy = new Proxy(loaded, {
          get(target, prop, receiver) {
            if (prop === 'Notification' && typeof target.Notification === 'function') {
              if (!__kgPatchedNotification) {
                const OrigNotif = target.Notification;
                __kgPatchedNotification = class KortigravityNotification extends OrigNotif {
                  constructor(options) {
                    super(__kgTranslateNotificationOptions(options));
                  }
                };
              }
              return __kgPatchedNotification;
            }
            if (prop === 'MenuItem' && typeof target.MenuItem === 'function') {
              if (!__kgPatchedMenuItem) {
                const OrigMenuItem = target.MenuItem;
                __kgPatchedMenuItem = class KortigravityMenuItem extends OrigMenuItem {
                  constructor(options) {
                    if (options && typeof options === 'object' && typeof options.label === 'string' && !options.__kgSkipTranslate) {
                      const state = __kgLoadDictAndState();
                      if (state.mode !== 'off') {
                        const origLabel = options.label;
                        const translated = __kgTranslateTrayLabel(origLabel, state.mode);
                        if (translated !== origLabel) {
                          options = Object.assign({}, options, { label: translated });
                        }
                      }
                    }
                    super(options);
                  }
                };
              }
              return __kgPatchedMenuItem;
            }
            return Reflect.get(target, prop, receiver);
          },
        });
      }
      return __kgElectronProxy;
    } catch (_e) {
      return loaded;
    }
  }
  return loaded;
};

// Bootstrap hooks immediately if electron is loadable, then hand off to original main entrypoint
try {
  const eMod = __kgOrigModuleLoad.call(__kgModule, 'electron', module, false);
  if (eMod) __kgSetupElectronHooks(eMod);
} catch (_e) {}

require(__KG_ORIG_MAIN);
`;
}

// ---------------------------------------------------------------------------
// 4. Preload & Optional Graceful Menu Patchers
// ---------------------------------------------------------------------------

function patchPreloadJs(code) {
  if (code.includes(PATCH_MARKER)) {
    return code;
  }

  // Self-contained IIFE: zero dependence on original file's variable names (e.g. electron_1)
  const preloadSnippet = `
// ${PATCH_MARKER}
;(function () {
  try {
    const __kgElectron = require('electron');
    if (__kgElectron && __kgElectron.contextBridge && __kgElectron.ipcRenderer) {
      __kgElectron.contextBridge.exposeInMainWorld('__agI18nBridge', {
        setLangMode: (mode) => __kgElectron.ipcRenderer.invoke('__ag_i18n:set-lang-mode', mode),
        setTheme: (theme) => __kgElectron.ipcRenderer.invoke('__ag_i18n:set-theme', theme),
        getFontBytes: () => __kgElectron.ipcRenderer.invoke('__ag_i18n:get-font'),
        getQuotaCache: () => __kgElectron.ipcRenderer.invoke('__ag_i18n:get-quota-cache'),
        saveQuotaCache: (data) => __kgElectron.ipcRenderer.invoke('__ag_i18n:save-quota-cache', data),
      });
      __kgElectron.ipcRenderer.send('__kg_i18n:preload-ready');
    }
  } catch (_e) {}
})();
`;

  return code + '\n' + preloadSnippet;
}

function patchMenuAddItemGraceful(code) {
  if (code.includes(PATCH_MARKER)) {
    return { code, patched: false, reason: 'already-patched' };
  }

  // Match addItemToSubmenu regardless of local variable names
  const re = /(function\s+addItemToSubmenu\s*\(\s*([a-zA-Z0-9_$]+)\s*,\s*([a-zA-Z0-9_$]+)\s*,\s*([a-zA-Z0-9_$]+)\s*,\s*([a-zA-Z0-9_$]+)\s*\)\s*\{\s*const\s+([a-zA-Z0-9_$]+)\s*=\s*\2\.items\.find\(\s*\(\s*([a-zA-Z0-9_$]+)\s*\)\s*=>\s*\7\.label\s*===\s*\3\s*\);)/;
  const m = code.match(re);
  if (!m) {
    return { code, patched: false, reason: 'anchor-not-found-skipped-gracefully' };
  }

  const [, , appMenuVar, labelVar, posVar, itemVar, submenuVar] = m;
  const replacement = `function addItemToSubmenu(${appMenuVar}, ${labelVar}, ${posVar}, ${itemVar}) {
    /* ${PATCH_MARKER} */
    const ${submenuVar} = ${appMenuVar}.items.find((__kgIt) =>
      typeof global.__kgMenuLabelMatches === 'function'
        ? global.__kgMenuLabelMatches(__kgIt, ${labelVar})
        : __kgIt.label === ${labelVar}
    );`;

  return {
    code: code.replace(re, replacement),
    patched: true,
    reason: 'matched-addItemToSubmenu',
  };
}

function validateJsSyntax(filename, code) {
  try {
    new vm.Script(code, { filename });
  } catch (err) {
    throw new Error(`Syntax validation failed for ${filename}: ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// 5. CLI Entry Point (--check-patched, --diagnose, patch)
// ---------------------------------------------------------------------------

function runDiagnose(asar) {
  const targets = discoverTargets(asar);
  const bootBuf = readAsarFile(asar, BOOT_REL_PATH);
  const isPatchedV4 = Boolean(bootBuf && bootBuf.toString('utf8').includes(PATCH_MARKER));
  const menuBuf = targets.menuTarget ? readAsarFile(asar, targets.menuTarget) : null;
  const menuStr = menuBuf ? menuBuf.toString('utf8') : '';
  const hasOldV3 = menuStr.includes('__antigravity_korean_patch_v3__') || menuStr.includes('__antigravity_korean_patch_v2__');

  let addItemStatus = 'not-found';
  if (menuStr) {
    const res = patchMenuAddItemGraceful(menuStr);
    addItemStatus = res.patched ? 'compatible' : res.reason;
  }

  const origMainExists = Boolean(readAsarFile(asar, targets.origMain.replace(/^\.\//, '')));

  return {
    antigravityVersion: targets.version,
    patched: isPatchedV4 || hasOldV3,
    patchEngine: isPatchedV4 ? 'kortigravity-v4' : (hasOldV3 ? 'hantigravity-legacy' : 'none'),
    origMain: targets.origMain,
    origMainExists,
    preloadTarget: targets.preloadTarget,
    menuTarget: targets.menuTarget,
    addItemSubmenuHook: addItemStatus,
    totalPackedFiles: targets.fileCount,
    verdict: origMainExists && targets.preloadTarget ? 'READY' : 'INCOMPATIBLE',
  };
}

function main() {
  const args = process.argv.slice(2);
  let inputAsar = null;
  let outputAsar = null;
  let injectorPath = null;
  let dictPath = null;
  let fontPath = null;
  let checkOnly = false;
  let diagnoseOnly = false;
  let configureDictSrc = null;
  let configureDictDst = null;
  let cfgMode = null;
  let cfgTheme = null;
  let cfgUsage = null;
  let cfgVersion = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--input' && args[i + 1]) inputAsar = args[++i];
    else if (args[i] === '--output' && args[i + 1]) outputAsar = args[++i];
    else if (args[i] === '--injector' && args[i + 1]) injectorPath = args[++i];
    else if (args[i] === '--dict' && args[i + 1]) dictPath = args[++i];
    else if (args[i] === '--font' && args[i + 1]) fontPath = args[++i];
    else if (args[i] === '--check-patched') checkOnly = true;
    else if (args[i] === '--diagnose') diagnoseOnly = true;
    else if (args[i] === '--configure-dict' && args[i + 2]) {
      configureDictSrc = args[++i];
      configureDictDst = args[++i];
    } else if (args[i] === '--mode' && args[i + 1]) cfgMode = args[++i];
    else if (args[i] === '--theme' && args[i + 1]) cfgTheme = args[++i];
    else if (args[i] === '--usage' && args[i + 1]) cfgUsage = args[++i];
    else if (args[i] === '--version' && args[i + 1]) cfgVersion = args[++i];
  }

  if (configureDictSrc && configureDictDst) {
    const parsed = JSON.parse(fs.readFileSync(configureDictSrc, 'utf8'));
    if (cfgMode) parsed.mode = cfgMode;
    if (cfgTheme) parsed.theme = cfgTheme;
    if (cfgUsage !== null) parsed.showUsageWidget = cfgUsage === 'true';
    if (cfgVersion) parsed.patchVersion = cfgVersion;
    fs.writeFileSync(configureDictDst, JSON.stringify(parsed, null, 2), 'utf8');
    console.log(`[Kortigravity] Configured dict -> ${configureDictDst}`);
    process.exit(0);
  }

  if (!inputAsar) {
    console.error('Usage: node patch_asar.js --input <app.asar> [--output <out.asar>] [--injector <file>] [--dict <file>] [--font <file>] [--check-patched] [--diagnose]');
    process.exit(1);
  }

  const asar = readAsar(inputAsar);

  if (checkOnly || diagnoseOnly) {
    const diag = runDiagnose(asar);
    console.log(JSON.stringify(diag, null, diagnoseOnly ? 2 : 0));
    process.exit(0);
  }

  if (!outputAsar) outputAsar = inputAsar;

  const targets = discoverTargets(asar);
  console.log(`[Kortigravity] Detected Antigravity v${targets.version} (main=${targets.origMain}, preload=${targets.preloadTarget})`);

  if (!targets.preloadTarget) {
    throw new Error('Could not discover Hub preload script inside app.asar');
  }
  const origMainClean = targets.origMain.replace(/^\.\//, '');
  if (!readAsarFile(asar, origMainClean)) {
    throw new Error(`Original main entrypoint not found inside app.asar: ${origMainClean}`);
  }

  // 1. Build version-independent bootstrap script & updated package.json
  const bootCode = buildBootstrapScript(origMainClean);
  validateJsSyntax(BOOT_REL_PATH, bootCode);

  const newPkg = Object.assign({}, targets.pkg, {
    __kortigravity_orig_main: origMainClean,
    main: BOOT_REL_PATH,
  });
  const newPkgStr = JSON.stringify(newPkg, null, 2) + '\n';

  // 2. Patch discovered preload script
  const preloadOrig = readAsarFile(asar, targets.preloadTarget).toString('utf8');
  const patchedPreload = patchPreloadJs(preloadOrig);
  validateJsSyntax(targets.preloadTarget, patchedPreload);

  const overrides = {
    'package.json': Buffer.from(newPkgStr, 'utf8'),
    [BOOT_REL_PATH]: Buffer.from(bootCode, 'utf8'),
    [targets.preloadTarget]: Buffer.from(patchedPreload, 'utf8'),
  };

  // 3. Optional graceful enhancement for addItemToSubmenu (never fails the build)
  if (targets.menuTarget) {
    const menuOrig = readAsarFile(asar, targets.menuTarget).toString('utf8');
    const menuRes = patchMenuAddItemGraceful(menuOrig);
    if (menuRes.patched) {
      validateJsSyntax(targets.menuTarget, menuRes.code);
      overrides[targets.menuTarget] = Buffer.from(menuRes.code, 'utf8');
      console.log(`[Kortigravity] Optional submenu lookup hook applied (${targets.menuTarget})`);
    } else {
      console.log(`[Kortigravity] Optional submenu lookup hook skipped (${menuRes.reason})`);
    }
  }

  // 4. Bundle fallback copies of injector, dict, and Pretendard font
  if (injectorPath && fs.existsSync(injectorPath)) {
    overrides['dist/standalone_injector.js'] = fs.readFileSync(injectorPath);
  }
  if (dictPath && fs.existsSync(dictPath)) {
    overrides['dist/korean_dict.json'] = fs.readFileSync(dictPath);
  }
  if (fontPath && fs.existsSync(fontPath)) {
    overrides['dist/fonts/PretendardVariable.woff2'] = fs.readFileSync(fontPath);
  }

  writeAsar(asar, overrides, outputAsar);
  console.log(`[Kortigravity] Successfully patched app.asar (v${targets.version}) -> ${outputAsar}`);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('[Kortigravity] ERROR:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

module.exports = {
  readAsar,
  readAsarFile,
  listAsarFiles,
  writeAsar,
  discoverTargets,
  buildBootstrapScript,
  patchPreloadJs,
  patchMenuAddItemGraceful,
  runDiagnose,
};
