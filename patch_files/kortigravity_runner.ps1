#requires -Version 5.1
<#
  Kortigravity One-Shot Dynamic Patcher Runner
  - No background daemon, no startup registry persistence, no remote auto-overwrite.
  - Auto-detects Antigravity across any Windows drive (C:, D:, E:, ...) and custom folders.
  - Run -> Apply / Update / Diagnose / Restore -> Exit cleanly.
#>
param(
    [switch]$Quick,
    [switch]$Diagnose,
    [switch]$Restore,
    [switch]$Force,
    [string]$AppDir = "",
    [ValidateSet("korean", "bilingual", "off")]
    [string]$Mode = "korean",
    [ValidateSet("yangphago", "default")]
    [string]$Theme = "yangphago",
    [switch]$NoUsageWidget
)

$ErrorActionPreference = "Stop"
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
try { [Console]::InputEncoding  = [System.Text.Encoding]::UTF8 } catch {}

$KortigravityVersion = "1.0.1"
$ScriptPath  = $MyInvocation.MyCommand.Path
$PatchDir    = Split-Path -Parent $ScriptPath
$PatcherJs   = Join-Path $PatchDir "patch_asar.js"
$InjectorSrc = Join-Path $PatchDir "standalone_injector.js"
$DictSrc     = Join-Path $PatchDir "korean_dict.json"
$FontSrc     = Join-Path $PatchDir "fonts\PretendardVariable.woff2"

$GeminiDir   = Join-Path $env:USERPROFILE ".gemini"
$GeminiRule  = Join-Path $GeminiDir "GEMINI.md"

$script:App20Root  = $null
$script:App20Dir   = $null
$script:App20Exe   = $null
$script:TargetAsar = $null
$script:BackupAsar = $null
$script:DetectedInstallations = @()

# ---------------------------------------------------------------------------
# 1. Cross-Drive & Custom Install Path Detection
# ---------------------------------------------------------------------------

function Resolve-AntigravityRootFromPath {
    param([string]$RawPath)
    if ([string]::IsNullOrWhiteSpace($RawPath)) { return $null }

    $p = $RawPath.Trim()
    # Strip surrounding quotes and Registry DisplayIcon index suffix (e.g. ",0")
    $p = $p.Trim('"', "'").Trim()
    $p = $p -replace ',\s*-?\d+$', ''
    $p = $p.Trim('"', "'").Trim()
    if ([string]::IsNullOrWhiteSpace($p)) { return $null }

    # Expand environment variables if present (e.g. %LOCALAPPDATA%\...)
    try { $p = [Environment]::ExpandEnvironmentVariables($p) } catch {}
    $p = $p.TrimEnd('\', '/')
    if ([string]::IsNullOrWhiteSpace($p)) { return $null }

    $candidates = New-Object System.Collections.Generic.List[string]
    $candidates.Add($p)

    # Handle inputs pointing to Antigravity.exe, Uninstall Antigravity.exe, resources\, or app.asar
    try {
        $leaf = Split-Path -Leaf $p
        $parent = Split-Path -Parent $p
        if ($leaf -match '(?i)^app\.asar(\.original\.bak)?$' -and $parent) {
            $grandParent = Split-Path -Parent $parent
            if ($grandParent) { $candidates.Add($grandParent) }
        } elseif ($leaf -match '(?i)^resources$' -and $parent) {
            $candidates.Add($parent)
        } elseif ($leaf -match '(?i)\.exe$' -and $parent) {
            $candidates.Add($parent)
        }
    } catch {}

    foreach ($cand in $candidates) {
        if ([string]::IsNullOrWhiteSpace($cand)) { continue }
        $norm = $cand.TrimEnd('\', '/')
        try {
            if (-not (Test-Path -LiteralPath $norm -PathType Container)) { continue }
            $full = [System.IO.Path]::GetFullPath($norm).TrimEnd('\')
            $asar = Join-Path $full "resources\app.asar"
            if (-not (Test-Path -LiteralPath $asar -PathType Leaf)) { continue }
            # Avoid confusing Antigravity IDE (VS Code fork) with Antigravity Desktop app
            $hasMainExe = Test-Path -LiteralPath (Join-Path $full "Antigravity.exe") -PathType Leaf
            $hasIdeExe  = Test-Path -LiteralPath (Join-Path $full "Antigravity IDE.exe") -PathType Leaf
            if ($hasIdeExe -and -not $hasMainExe) { continue }
            return $full
        } catch {}
    }
    return $null
}

function Extract-ExePathFromCommandLine {
    param([string]$CmdLine)
    if ([string]::IsNullOrWhiteSpace($CmdLine)) { return $null }
    $s = $CmdLine.Trim()
    if ($s -match '^"([^"]+\.exe)"') { return $Matches[1] }
    if ($s -match '^([^\s"]+\.exe)\b') { return $Matches[1] }
    if ($s -match '([A-Za-z]:\\[^"]*?\.exe)') { return $Matches[1] }
    return $null
}

function Find-AntigravityInstallations {
    $found = New-Object System.Collections.Generic.List[string]
    $seen  = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)

    $addCandidate = {
        param([string]$Raw)
        $resolved = Resolve-AntigravityRootFromPath -RawPath $Raw
        if ($resolved -and $seen.Add($resolved)) {
            $found.Add($resolved)
        }
    }

    # 1) Running Antigravity process path (works on any drive/folder if app is running)
    try {
        $procs = Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue
        foreach ($proc in $procs) {
            try {
                if ($proc.Path) { & $addCandidate $proc.Path }
            } catch {}
        }
    } catch {}

    # 2) Windows Registry Uninstall entries (HKCU / HKLM / WOW6432Node)
    $uninstallRoots = @(
        "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*",
        "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*",
        "HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*"
    )
    foreach ($regRoot in $uninstallRoots) {
        try {
            $items = Get-ItemProperty -Path $regRoot -ErrorAction SilentlyContinue
            foreach ($item in $items) {
                $dn = [string]$item.DisplayName
                if ([string]::IsNullOrWhiteSpace($dn)) { continue }
                if ($dn -notmatch '(?i)\bAntigravity\b' -or $dn -match '(?i)Antigravity\s+IDE') { continue }
                if ($item.InstallLocation) { & $addCandidate ([string]$item.InstallLocation) }
                if ($item.DisplayIcon)     { & $addCandidate ([string]$item.DisplayIcon) }
                if ($item.UninstallString) {
                    $exeFromUninst = Extract-ExePathFromCommandLine -CmdLine ([string]$item.UninstallString)
                    if ($exeFromUninst) { & $addCandidate $exeFromUninst }
                }
            }
        } catch {}
    }

    # 3) Registry App Paths & PATH lookup
    foreach ($apKey in @(
        "HKCU:\Software\Microsoft\Windows\CurrentVersion\App Paths\Antigravity.exe",
        "HKLM:\Software\Microsoft\Windows\CurrentVersion\App Paths\Antigravity.exe"
    )) {
        try {
            if (Test-Path $apKey) {
                $ap = Get-ItemProperty -Path $apKey -ErrorAction SilentlyContinue
                if ($ap.'(default)') { & $addCandidate ([string]$ap.'(default)') }
                if ($ap.Path)        { & $addCandidate ([string]$ap.Path) }
            }
        } catch {}
    }
    try {
        $cmd = Get-Command "Antigravity" -ErrorAction SilentlyContinue
        if ($cmd -and $cmd.Source) { & $addCandidate $cmd.Source }
    } catch {}

    # 4) Start Menu (up to depth 2) & Desktop (top-level only) shortcuts (.lnk)
    $lnkScanSpecs = @(
        @{ Dir = (Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs"); Depth = 2 },
        @{ Dir = (Join-Path $env:ProgramData "Microsoft\Windows\Start Menu\Programs"); Depth = 2 },
        @{ Dir = [Environment]::GetFolderPath("Desktop"); Depth = 0 },
        @{ Dir = [Environment]::GetFolderPath("CommonDesktopDirectory"); Depth = 0 }
    )

    try {
        $wsh = New-Object -ComObject WScript.Shell
        foreach ($spec in $lnkScanSpecs) {
            $dir = $spec.Dir
            if ([string]::IsNullOrWhiteSpace($dir) -or -not (Test-Path -LiteralPath $dir -PathType Container)) { continue }
            $lnks = if ($spec.Depth -gt 0) {
                Get-ChildItem -LiteralPath $dir -Filter "*Antigravity*.lnk" -File -Recurse -Depth $spec.Depth -ErrorAction SilentlyContinue
            } else {
                Get-ChildItem -LiteralPath $dir -Filter "*Antigravity*.lnk" -File -ErrorAction SilentlyContinue
            }
            foreach ($lnk in $lnks) {
                if ($lnk.Name -match '(?i)IDE') { continue }
                try {
                    $sc = $wsh.CreateShortcut($lnk.FullName)
                    if ($sc.TargetPath) { & $addCandidate $sc.TargetPath }
                } catch {}
            }
        }
    } catch {}

    # 5) Standard Windows locations
    $stdPaths = @(
        (Join-Path $env:LOCALAPPDATA "Programs\Antigravity"),
        (Join-Path $env:ProgramFiles "Antigravity")
    )
    if (${env:ProgramFiles(x86)}) {
        $stdPaths += (Join-Path ${env:ProgramFiles(x86)} "Antigravity")
    }
    foreach ($sp in $stdPaths) { & $addCandidate $sp }

    # 6) Scan common install folders on ALL ready local fixed drives (C:, D:, E:, ...)
    $relSubPaths = @(
        "Antigravity",
        "Programs\Antigravity",
        "Program Files\Antigravity",
        "Program Files (x86)\Antigravity",
        "Apps\Antigravity",
        "App\Antigravity",
        "Tools\Antigravity",
        "Software\Antigravity",
        "Google\Antigravity"
    )
    try {
        $drives = [System.IO.DriveInfo]::GetDrives() | Where-Object { $_.DriveType -eq 'Fixed' -and $_.IsReady }
        foreach ($drv in $drives) {
            $root = $drv.RootDirectory.FullName
            foreach ($rel in $relSubPaths) {
                & $addCandidate (Join-Path $root $rel)
            }
            # Direct top-level folder matching *Antigravity* (e.g. D:\Google Antigravity)
            try {
                $topDirs = Get-ChildItem -LiteralPath $root -Directory -Filter "*Antigravity*" -ErrorAction SilentlyContinue
                foreach ($td in $topDirs) {
                    if ($td.Name -notmatch '(?i)IDE') { & $addCandidate $td.FullName }
                }
            } catch {}
            # Profile folders moved to non-C drives (e.g. D:\Users\<name>\AppData\Local\Programs\Antigravity)
            $usersDir = Join-Path $root "Users"
            if (Test-Path -LiteralPath $usersDir -PathType Container) {
                try {
                    $userDirs = Get-ChildItem -LiteralPath $usersDir -Directory -ErrorAction SilentlyContinue
                    foreach ($ud in $userDirs) {
                        & $addCandidate (Join-Path $ud.FullName "AppData\Local\Programs\Antigravity")
                    }
                } catch {}
            }
        }
    } catch {}

    return @($found)
}

function Set-TargetAppRoot {
    param([string]$RootPath)
    if ([string]::IsNullOrWhiteSpace($RootPath)) {
        $script:App20Root  = $null
        $script:App20Dir   = $null
        $script:App20Exe   = $null
        $script:TargetAsar = $null
        $script:BackupAsar = $null
        return
    }
    $cleanRoot = $RootPath.TrimEnd('\', '/')
    $script:App20Root  = $cleanRoot
    $script:App20Dir   = Join-Path $cleanRoot "resources"
    $script:App20Exe   = Join-Path $cleanRoot "Antigravity.exe"
    $script:TargetAsar = Join-Path $script:App20Dir "app.asar"
    $script:BackupAsar = Join-Path $script:App20Dir "app.asar.original.bak"
}

function Select-FolderWithDialog {
    try {
        Add-Type -AssemblyName System.Windows.Forms -ErrorAction Stop
        $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
        $dlg.Description = "Antigravity가 설치된 폴더를 선택하세요 (예: D:\Programs\Antigravity)"
        $dlg.ShowNewFolderButton = $false
        if ($script:App20Root -and (Test-Path -LiteralPath $script:App20Root)) {
            $dlg.SelectedPath = $script:App20Root
        }
        $result = $dlg.ShowDialog()
        if ($result -eq [System.Windows.Forms.DialogResult]::OK -and -not [string]::IsNullOrWhiteSpace($dlg.SelectedPath)) {
            return $dlg.SelectedPath
        }
    } catch {}
    return $null
}

function Select-AntigravityPathInteractive {
    Write-Host ""
    Write-Host "------------------------------------------------------------" -ForegroundColor Cyan
    Write-Host "  Antigravity 설치 경로 지정" -ForegroundColor Cyan
    Write-Host "------------------------------------------------------------" -ForegroundColor Cyan

    if ($script:DetectedInstallations.Count -gt 0) {
        Write-Host "  자동 감지된 설치 경로:" -ForegroundColor White
        for ($i = 0; $i -lt $script:DetectedInstallations.Count; $i++) {
            Write-Host ("    [{0}] {1}" -f ($i + 1), $script:DetectedInstallations[$i])
        }
        Write-Host ""
    }

    Write-Host "  [B] 탐색기 창에서 폴더 선택 (권장 — 한글 경로 안전)"
    Write-Host "  [I] 경로 직접 입력 (폴더 / Antigravity.exe / app.asar 경로 붙여넣기)"
    Write-Host "  [C] 취소"
    Write-Host ""

    $sel = Read-Host "  선택하세요"
    if ([string]::IsNullOrWhiteSpace($sel)) { return $false }

    $idx = 0
    if ([int]::TryParse($sel.Trim(), [ref]$idx) -and $idx -ge 1 -and $idx -le $script:DetectedInstallations.Count) {
        Set-TargetAppRoot -RootPath $script:DetectedInstallations[$idx - 1]
        Write-Host "  [선택됨] $($script:App20Root)" -ForegroundColor Green
        return $true
    }

    $pickedRaw = $null
    switch ($sel.Trim().ToUpper()) {
        "B" {
            $pickedRaw = Select-FolderWithDialog
            if (-not $pickedRaw) {
                Write-Host "  [안내] 폴더 선택이 취소되었거나 대화상자를 열 수 없습니다." -ForegroundColor Yellow
                return $false
            }
        }
        "I" {
            Write-Host "  예시: D:\Programs\Antigravity  또는  D:\Antigravity\resources\app.asar" -ForegroundColor DarkGray
            $pickedRaw = Read-Host "  경로 입력"
        }
        "C" {
            return $false
        }
        default {
            # Allow pasting a path directly right at the prompt
            $pickedRaw = $sel
        }
    }

    $resolved = Resolve-AntigravityRootFromPath -RawPath $pickedRaw
    if ($resolved) {
        Set-TargetAppRoot -RootPath $resolved
        if ($script:DetectedInstallations -notcontains $resolved) {
            $script:DetectedInstallations += $resolved
        }
        Write-Host "  [확인됨] Antigravity 설치 경로: $($script:App20Root)" -ForegroundColor Green
        return $true
    }

    Write-Host "  [오류] 유효한 Antigravity 설치 폴더가 아닙니다 (resources\app.asar 없음): $pickedRaw" -ForegroundColor Red
    return $false
}

# ---------------------------------------------------------------------------
# 2. Write Permission & Optional UAC Elevation Helper
# ---------------------------------------------------------------------------

function Test-IsAdministrator {
    try {
        $id = [Security.Principal.WindowsIdentity]::GetCurrent()
        $principal = New-Object Security.Principal.WindowsPrincipal($id)
        return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    } catch {
        return $false
    }
}

function Test-DirectoryWritable {
    param([string]$DirPath)
    if ([string]::IsNullOrWhiteSpace($DirPath) -or -not (Test-Path -LiteralPath $DirPath -PathType Container)) {
        return $false
    }
    $probe = Join-Path $DirPath (".kortigravity_write_test_" + [Guid]::NewGuid().ToString("N") + ".tmp")
    try {
        [System.IO.File]::WriteAllText($probe, "ok")
        Remove-Item -LiteralPath $probe -Force -ErrorAction SilentlyContinue
        return $true
    } catch {
        Remove-Item -LiteralPath $probe -Force -ErrorAction SilentlyContinue
        return $false
    }
}

function Ensure-TargetWritable {
    param([bool]$AllowElevationPrompt = $true)
    if (Test-DirectoryWritable -DirPath $script:App20Dir) { return $true }

    Write-Host ""
    Write-Host "[권한 오류] 대상 폴더에 쓰기 권한이 없습니다: $($script:App20Dir)" -ForegroundColor Red
    if (Test-IsAdministrator) {
        Write-Host "           파일 잠금 또는 보안 프로그램 차단 여부를 확인해 주세요." -ForegroundColor Yellow
        return $false
    }

    Write-Host "           Program Files 등 보호된 경로에 설치된 경우 관리자 권한이 필요합니다." -ForegroundColor Yellow
    if (-not $AllowElevationPrompt) {
        Write-Host "           kortigravity.bat을 우클릭하여 '관리자 권한으로 실행'해 주세요." -ForegroundColor Yellow
        return $false
    }

    $ans = Read-Host "           지금 관리자 권한(UAC)으로 Kortigravity를 다시 실행할까요? (Y/N) [Y]"
    if ([string]::IsNullOrWhiteSpace($ans) -or $ans -match '^[Yy]') {
        $relaunchArgs = @(
            "-NoProfile",
            "-ExecutionPolicy", "Bypass",
            "-File", (Format-WinArg $ScriptPath),
            "-AppDir", (Format-WinArg $script:App20Root)
        )
        try {
            Start-Process -FilePath "powershell.exe" -Verb RunAs -ArgumentList ($relaunchArgs -join ' ')
            Write-Host "[안내] 관리자 권한 창에서 계속 진행해 주세요." -ForegroundColor Cyan
            exit 0
        } catch {
            Write-Host "[취소] 관리자 권한 승인이 취소되었습니다." -ForegroundColor Yellow
        }
    }
    return $false
}

# ---------------------------------------------------------------------------
# 3. Node / Electron-as-Node Runner & Core Operations
# ---------------------------------------------------------------------------

function Format-WinArg {
    param([string]$Value)
    if ($null -eq $Value) { return '""' }
    $escaped = $Value -replace '(\\*)"', '$1$1\"'
    $escaped = $escaped -replace '(\\+)$', '$1$1'
    return '"' + $escaped + '"'
}

function Invoke-NodeTool {
    param([string[]]$Arguments)
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    $exe = if ($nodeCmd) {
        $nodeCmd.Source
    } elseif ($script:App20Exe -and (Test-Path -LiteralPath $script:App20Exe)) {
        $script:App20Exe
    } else {
        return @{ Code = 1; Stdout = ""; Stderr = "Node.js 또는 Antigravity.exe를 찾을 수 없습니다." }
    }

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $exe
    $psi.Arguments = ($Arguments | ForEach-Object { Format-WinArg $_ }) -join ' '
    $psi.UseShellExecute = $false
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
    $psi.StandardErrorEncoding = [System.Text.Encoding]::UTF8

    if (-not $nodeCmd) {
        $psi.EnvironmentVariables["ELECTRON_RUN_AS_NODE"] = "1"
        $psi.EnvironmentVariables["ELECTRON_NO_ASAR"] = "1"
    }

    $proc = [System.Diagnostics.Process]::Start($psi)
    $stdout = $proc.StandardOutput.ReadToEnd()
    $stderr = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    return @{
        Code   = [int]$proc.ExitCode
        Stdout = $stdout.Trim()
        Stderr = $stderr.Trim()
    }
}

function Get-AsarInfo {
    param([string]$AsarFile)
    if ([string]::IsNullOrWhiteSpace($AsarFile) -or -not (Test-Path -LiteralPath $AsarFile)) { return $null }
    $res = Invoke-NodeTool -Arguments @($PatcherJs, "--input", $AsarFile, "--check-patched")
    if ($res.Code -ne 0 -or [string]::IsNullOrWhiteSpace($res.Stdout)) { return $null }
    try { return ($res.Stdout | ConvertFrom-Json) } catch { return $null }
}

function Write-ConfiguredDict {
    param(
        [string]$DestPath,
        [string]$LangMode,
        [string]$ThemeName,
        [bool]$ShowUsageWidget
    )
    $usageStr = if ($ShowUsageWidget) { "true" } else { "false" }
    $res = Invoke-NodeTool -Arguments @(
        $PatcherJs,
        "--configure-dict", $DictSrc, $DestPath,
        "--mode", $LangMode,
        "--theme", $ThemeName,
        "--usage", $usageStr,
        "--version", $KortigravityVersion
    )
    if ($res.Code -ne 0) {
        throw "사전 설정 저장 실패: $($res.Stderr)"
    }
}

function Confirm-StopAntigravity {
    $procs = Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue
    if (-not $procs) { return $true }

    if (-not $Force) {
        Write-Host ""
        Write-Host "[안내] 현재 Antigravity 앱이 실행 중입니다." -ForegroundColor Yellow
        Write-Host "       안전한 패치 적용을 위해 앱을 종료해야 합니다." -ForegroundColor Yellow
        $ans = Read-Host "       지금 Antigravity를 종료하고 진행할까요? (Y/N) [Y]"
        if (-not [string]::IsNullOrWhiteSpace($ans) -and $ans -notmatch '^[Yy]') {
            Write-Host "[취소] 사용자가 작업을 취소했습니다." -ForegroundColor Cyan
            return $false
        }
    }

    Write-Host "[*] Antigravity 프로세스를 종료하고 있습니다..."
    Stop-Process -Name "Antigravity" -Force -ErrorAction SilentlyContinue
    for ($i = 0; $i -lt 25; $i++) {
        if (-not (Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue)) { break }
        Start-Sleep -Milliseconds 250
    }
    Start-Sleep -Milliseconds 500
    return $true
}

function Show-Diagnostics {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  Kortigravity v$KortigravityVersion — Antigravity 호환성 진단" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
    if (-not $script:TargetAsar -or -not (Test-Path -LiteralPath $script:TargetAsar)) {
        Write-Host "[오류] Antigravity 설치 파일을 찾을 수 없습니다." -ForegroundColor Red
        Write-Host "       -AppDir ""D:\설치경로\Antigravity"" 옵션으로 경로를 지정해 주세요." -ForegroundColor Yellow
        return
    }
    Write-Host "대상 경로: $($script:App20Root)" -ForegroundColor DarkGray
    Write-Host ""
    $res = Invoke-NodeTool -Arguments @($PatcherJs, "--input", $script:TargetAsar, "--diagnose")
    if ($res.Code -eq 0) {
        Write-Host $res.Stdout
    } else {
        Write-Host "[오류] 진단 실패: $($res.Stderr)" -ForegroundColor Red
    }

    if ($script:BackupAsar -and (Test-Path -LiteralPath $script:BackupAsar)) {
        $bakInfo = Get-AsarInfo -AsarFile $script:BackupAsar
        if ($bakInfo) {
            Write-Host ""
            Write-Host "백업 파일(app.asar.original.bak): v$($bakInfo.antigravityVersion) (patched=$($bakInfo.patched))" -ForegroundColor DarkGray
        }
    } else {
        Write-Host ""
        Write-Host "백업 파일(app.asar.original.bak): 아직 생성되지 않음" -ForegroundColor DarkGray
    }
}

function Invoke-ApplyPatch {
    param(
        [string]$LangMode = "korean",
        [string]$ThemeName = "yangphago",
        [bool]$ShowUsageWidget = $true,
        [bool]$InteractiveMode = $true
    )

    if (-not $script:TargetAsar -or -not (Test-Path -LiteralPath $script:TargetAsar)) {
        Write-Host "[오류] Antigravity 설치 경로를 찾을 수 없습니다." -ForegroundColor Red
        Write-Host "       -AppDir ""D:\설치경로\Antigravity"" 옵션 또는 메뉴 [P]에서 경로를 지정해 주세요." -ForegroundColor Yellow
        return $false
    }

    if (-not (Ensure-TargetWritable -AllowElevationPrompt $InteractiveMode)) {
        return $false
    }

    $curInfo = Get-AsarInfo -AsarFile $script:TargetAsar
    if (-not $curInfo) {
        Write-Host "[오류] app.asar 분석에 실패했습니다." -ForegroundColor Red
        return $false
    }
    if ($curInfo.verdict -ne "READY") {
        Write-Host "[오류] 현재 Antigravity v$($curInfo.antigravityVersion) 구조와 호환되지 않습니다." -ForegroundColor Red
        Write-Host "       --diagnose 진단 결과를 확인해 주세요." -ForegroundColor Yellow
        return $false
    }

    if (-not (Confirm-StopAntigravity)) { return $false }

    # Version-aware backup handling:
    # - If current app.asar is unpatched (fresh install OR Antigravity auto-updated),
    #   refresh app.asar.original.bak from the NEW clean app.asar!
    # - If current app.asar is already patched, use existing clean backup (matching version).
    $inputAsar = $script:TargetAsar
    if (-not [bool]$curInfo.patched) {
        Write-Host "[1/4] 새 원본 app.asar (v$($curInfo.antigravityVersion)) 백업 저장 중..."
        Copy-Item -LiteralPath $script:TargetAsar -Destination $script:BackupAsar -Force
        $inputAsar = $script:BackupAsar
    } else {
        $bakInfo = Get-AsarInfo -AsarFile $script:BackupAsar
        if ($bakInfo -and (-not [bool]$bakInfo.patched) -and ($bakInfo.antigravityVersion -eq $curInfo.antigravityVersion)) {
            Write-Host "[1/4] 기존 깨끗한 원본 백업(v$($bakInfo.antigravityVersion))을 기준으로 재패치합니다..."
            $inputAsar = $script:BackupAsar
        } else {
            Write-Host "[1/4] 현재 패치된 app.asar(v$($curInfo.antigravityVersion)) 위에 안전하게 갱신합니다..."
            $inputAsar = $script:TargetAsar
        }
    }

    Write-Host "[2/4] 통합 사전·인젝터·Pretendard 폰트 배치 중..."
    $destDict = Join-Path $script:App20Dir "korean_dict.json"
    Write-ConfiguredDict -DestPath $destDict -LangMode $LangMode -ThemeName $ThemeName -ShowUsageWidget $ShowUsageWidget
    Copy-Item -LiteralPath $InjectorSrc -Destination (Join-Path $script:App20Dir "standalone_injector.js") -Force

    if (Test-Path -LiteralPath $FontSrc) {
        $destFontDir = Join-Path $script:App20Dir "fonts"
        if (-not (Test-Path -LiteralPath $destFontDir)) {
            New-Item -ItemType Directory -Path $destFontDir -Force | Out-Null
        }
        Copy-Item -LiteralPath $FontSrc -Destination (Join-Path $destFontDir "PretendardVariable.woff2") -Force
    }

    Write-Host "[3/4] 동적 ASAR 패치 엔진(v4) 실행 중..."
    $patchArgs = @(
        $PatcherJs,
        "--input", $inputAsar,
        "--output", $script:TargetAsar,
        "--injector", $InjectorSrc,
        "--dict", $destDict
    )
    if (Test-Path -LiteralPath $FontSrc) {
        $patchArgs += @("--font", $FontSrc)
    }

    $res = Invoke-NodeTool -Arguments $patchArgs
    if ($res.Code -ne 0) {
        Write-Host "[오류] 동적 패치 실패: $($res.Stderr)" -ForegroundColor Red
        if (Test-Path -LiteralPath $script:BackupAsar) {
            Copy-Item -LiteralPath $script:BackupAsar -Destination $script:TargetAsar -Force
            Write-Host "[롤백] 원본 백업으로 안전하게 복원했습니다." -ForegroundColor Yellow
        }
        return $false
    }

    if ($res.Stdout) { Write-Host "      $($res.Stdout)" -ForegroundColor DarkGray }

    Write-Host "[4/4] Kortigravity 패치 적용 완료!" -ForegroundColor Green
    Write-Host "      - 설치 경로 : $($script:App20Root)"
    Write-Host "      - 대상 버전 : Antigravity v$($curInfo.antigravityVersion)"
    Write-Host "      - 언어 모드 : $LangMode (앱 내 Ctrl+Shift+L 로 즉시 전환 가능)"
    Write-Host "      - 테마 설정 : $ThemeName"
    Write-Host "      - 사용량 위젯: $(if ($ShowUsageWidget) { '표시' } else { '숨김' })"
    Write-Host "      - 백그라운드 상주: 없음 (원샷 완료 후 즉시 종료)"
    return $true
}

function Invoke-RestoreOriginal {
    param([bool]$InteractiveMode = $true)
    if (-not $script:TargetAsar -or -not (Test-Path -LiteralPath $script:TargetAsar)) {
        Write-Host "[오류] Antigravity 설치 경로를 찾을 수 없습니다." -ForegroundColor Red
        return $false
    }
    if (-not (Test-Path -LiteralPath $script:BackupAsar)) {
        Write-Host "[안내] 원본 백업 파일(app.asar.original.bak)이 없어 복원할 내용이 없습니다." -ForegroundColor Yellow
        return $false
    }
    if (-not (Ensure-TargetWritable -AllowElevationPrompt $InteractiveMode)) {
        return $false
    }
    if (-not (Confirm-StopAntigravity)) { return $false }

    Copy-Item -LiteralPath $script:BackupAsar -Destination $script:TargetAsar -Force
    Remove-Item -LiteralPath (Join-Path $script:App20Dir "korean_dict.json") -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath (Join-Path $script:App20Dir "standalone_injector.js") -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath (Join-Path $script:App20Dir "fonts\PretendardVariable.woff2") -Force -ErrorAction SilentlyContinue

    Write-Host "[완료] Antigravity가 영문 원본 상태로 복원되었습니다. ($($script:App20Root))" -ForegroundColor Green
    return $true
}

function Invoke-OptionalGeminiRule {
    Write-Host ""
    if (Test-Path -LiteralPath $GeminiRule) {
        Write-Host "[안내] 이미 전역 규칙 파일이 존재합니다: $GeminiRule" -ForegroundColor Yellow
        Write-Host "       기존 사용자 규칙을 보호하기 위해 덮어쓰지 않고 유지합니다." -ForegroundColor Yellow
        return
    }
    if (-not (Test-Path -LiteralPath $GeminiDir)) {
        New-Item -ItemType Directory -Path $GeminiDir -Force | Out-Null
    }
    $ruleContent = @"
# Global Rules

## Language & Communication
- 모든 대화, 질문 답변, 코드 분석 및 설명은 반드시 한국어로 작성합니다.
- 생성하거나 수정하는 코드의 주석 및 문서(docstring)는 명확한 한국어로 작성합니다.
- 기술 용어는 필요 시 한글 표기와 원문을 병기합니다.
"@
    [System.IO.File]::WriteAllText($GeminiRule, $ruleContent, [System.Text.UTF8Encoding]::new($false))
    Write-Host "[완료] AI 에이전트 한국어 전역 규칙 생성: $GeminiRule" -ForegroundColor Green
}

# ---------------------------------------------------------------------------
# 4. Initialize Target Installation Path
# ---------------------------------------------------------------------------

if (-not [string]::IsNullOrWhiteSpace($AppDir)) {
    $resolvedCustom = Resolve-AntigravityRootFromPath -RawPath $AppDir
    if (-not $resolvedCustom) {
        Write-Host "[오류] 지정한 -AppDir 경로에서 Antigravity(resources\app.asar)를 찾을 수 없습니다: $AppDir" -ForegroundColor Red
        exit 1
    }
    $script:DetectedInstallations = @($resolvedCustom)
    Set-TargetAppRoot -RootPath $resolvedCustom
} else {
    $script:DetectedInstallations = @(Find-AntigravityInstallations)
    if ($script:DetectedInstallations.Count -gt 0) {
        Set-TargetAppRoot -RootPath $script:DetectedInstallations[0]
    }
}

# ---------------------------------------------------------------------------
# 5. Direct CLI Flags Mode (One-Shot Automation)
# ---------------------------------------------------------------------------
if ($Diagnose) {
    Show-Diagnostics
    exit $(if ($script:TargetAsar -and (Test-Path -LiteralPath $script:TargetAsar)) { 0 } else { 1 })
}
if ($Restore) {
    $ok = Invoke-RestoreOriginal -InteractiveMode $false
    exit $(if ($ok) { 0 } else { 1 })
}
if ($Quick) {
    $ok = Invoke-ApplyPatch -LangMode $Mode -ThemeName $Theme -ShowUsageWidget (-not $NoUsageWidget) -InteractiveMode $false
    exit $(if ($ok) { 0 } else { 1 })
}

# ---------------------------------------------------------------------------
# 6. Interactive One-Shot Menu (Runs chosen action -> exits cleanly)
# ---------------------------------------------------------------------------
$applied = $false
$keepMenu = $true
while ($keepMenu) {
    $keepMenu = $false
    Clear-Host
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "   Kortigravity v$KortigravityVersion — Antigravity 동적 한글 패치" -ForegroundColor Cyan
    Write-Host "   [원샷 실행 · 백그라운드 상주 없음 · yangphago 테마 포함]" -ForegroundColor DarkCyan
    Write-Host "============================================================" -ForegroundColor Cyan

    $statusInfo = Get-AsarInfo -AsarFile $script:TargetAsar
    if ($statusInfo) {
        $stateLabel = if ($statusInfo.patched) { "패치 적용됨 ($($statusInfo.patchEngine))" } else { "영문 원본 (미패치)" }
        Write-Host "  감지된 앱 : Antigravity v$($statusInfo.antigravityVersion) — $stateLabel" -ForegroundColor White
        Write-Host "  설치 경로 : $($script:App20Root)" -ForegroundColor DarkGray
        if ($script:DetectedInstallations.Count -gt 1) {
            Write-Host "  참고 안내 : 총 $($script:DetectedInstallations.Count)개의 설치 경로가 감지됨 ([P]로 변경 가능)" -ForegroundColor DarkCyan
        }
    } else {
        Write-Host "  감지된 앱 : 자동 탐지 실패 — [P]를 눌러 설치 경로를 지정해 주세요" -ForegroundColor Yellow
    }

    Write-Host "------------------------------------------------------------"
    Write-Host "  [1] 한글 패치 적용 / 업데이트 (순수 한글 + yangphago 테마) [권장]"
    Write-Host "  [2] 한영 병기 패치 적용 / 업데이트 (한영 병기 + yangphago 테마)"
    Write-Host "  [3] 세부 옵션 선택 적용 (언어 · 테마 · 사용량 위젯 · 전역 규칙)"
    Write-Host "  [4] 현재 Antigravity 호환성 진단 (읽기 전용)"
    Write-Host "  [5] 영문 원본 상태로 복원 (Uninstall)"
    Write-Host "  [P] Antigravity 설치 경로 변경 / 직접 지정 (D드라이브 등)"
    Write-Host "  [Q] 종료"
    Write-Host "------------------------------------------------------------"

    $defaultChoice = if ($statusInfo) { "1" } else { "P" }
    $choice = Read-Host "실행할 번호를 입력하세요 (1-5 / P / Q) [기본: $defaultChoice]"
    if ([string]::IsNullOrWhiteSpace($choice)) { $choice = $defaultChoice }

    switch ($choice.Trim().ToUpper()) {
        "P" {
            $changed = Select-AntigravityPathInteractive
            if (-not $changed) {
                Start-Sleep -Seconds 2
            }
            $keepMenu = $true
        }
        "1" {
            $applied = Invoke-ApplyPatch -LangMode "korean" -ThemeName "yangphago" -ShowUsageWidget $true -InteractiveMode $true
        }
        "2" {
            $applied = Invoke-ApplyPatch -LangMode "bilingual" -ThemeName "yangphago" -ShowUsageWidget $true -InteractiveMode $true
        }
        "3" {
            Write-Host ""
            Write-Host "  언어 모드: [1] 순수 한글  [2] 한영 병기(Bilingual)  [3] 영문(테마만)"
            $mChoice = Read-Host "  선택 [1]"
            $selMode = switch ($mChoice) { "2" { "bilingual" } "3" { "off" } default { "korean" } }

            Write-Host "  테마 선택: [1] yangphago (프로젝트 진한 검정+볼드)  [2] 기본 테마"
            $tChoice = Read-Host "  선택 [1]"
            $selTheme = if ($tChoice -eq "2") { "default" } else { "yangphago" }

            $uChoice = Read-Host "  좌측 하단 모델 사용량 위젯 표시? (Y/N) [Y]"
            $selUsage = -not ($uChoice -match '^[Nn]')

            $gChoice = Read-Host "  AI 에이전트 한국어 전역 규칙(~/.gemini/GEMINI.md) 없으면 생성? (Y/N) [N]"
            if ($gChoice -match '^[Yy]') {
                Invoke-OptionalGeminiRule
            }

            $applied = Invoke-ApplyPatch -LangMode $selMode -ThemeName $selTheme -ShowUsageWidget $selUsage -InteractiveMode $true
        }
        "4" {
            Show-Diagnostics
        }
        "5" {
            Invoke-RestoreOriginal -InteractiveMode $true | Out-Null
        }
        "Q" {
            Write-Host "종료합니다."
            exit 0
        }
        default {
            Write-Host "[안내] 올바른 번호를 입력해 주세요." -ForegroundColor Yellow
            Start-Sleep -Seconds 1
            $keepMenu = $true
        }
    }
}

if ($applied -and $script:App20Exe -and (Test-Path -LiteralPath $script:App20Exe)) {
    Write-Host ""
    $runApp = Read-Host "지금 Antigravity를 실행할까요? (Y/N) [Y]"
    if ([string]::IsNullOrWhiteSpace($runApp) -or $runApp -match '^[Yy]') {
        Start-Process -FilePath $script:App20Exe
    }
}

Write-Host ""
Write-Host "작업이 완료되어 Kortigravity를 종료합니다. (백그라운드 프로세스 없음)" -ForegroundColor DarkCyan
Start-Sleep -Seconds 2
exit 0
