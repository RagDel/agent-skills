// Puts a shortcut to the single HTML file, with the logo, into the folder "Diorama Shortcuts" on the desktop, or on the desktop itself if there is no such folder. It never replaces a shortcut to something else. Usage: node tools/shortcut.mjs [--to=other folder]. macOS and Linux: untested.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { ENV, ROOT, opt } from './env.mjs';
const html = path.join(ROOT, ENV.name + '.html'), ico = path.join(ROOT, ENV.name + '.ico'); for (const f of [html, ico]) if (!fs.existsSync(f)) throw new Error('missing: ' + f);
if (process.platform === 'win32') {
  const ps = `$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[Text.Encoding]::UTF8; $d=if($env:D_TO){$env:D_TO}else{[Environment]::GetFolderPath('Desktop')}; if(-not $env:D_TO -and (Test-Path -LiteralPath (Join-Path $d 'Diorama Shortcuts') -PathType Container)){ $d=Join-Path $d 'Diorama Shortcuts' }; $w=New-Object -ComObject WScript.Shell; $sh=New-Object -ComObject Shell.Application
function Read-Target($f){ $i=$sh.NameSpace((Split-Path $f)).ParseName((Split-Path $f -Leaf)); if($i -and $i.IsLink){$i.GetLink.Path} }
$l=Join-Path $d "$($env:D_NAME).lnk"; $n=2; while((Test-Path -LiteralPath $l) -and (Read-Target $l) -ne $env:D_HTML){ $l=Join-Path $d "$($env:D_NAME) $n.lnk"; $n++ }
$s=$w.CreateShortcut($l); $s.TargetPath=$env:ComSpec; $s.Save()
$k=$sh.NameSpace($d).ParseName((Split-Path $l -Leaf)).GetLink; $k.Path=$env:D_HTML; $k.WorkingDirectory=$env:D_ROOT; $k.Description="$($env:D_NAME), 3D diorama"; $k.SetIconLocation($env:D_ICO,0); $k.Save($l)
if((Read-Target $l) -ne $env:D_HTML){ throw "the shortcut points to $(Read-Target $l)" }; $l`; // The shell object, unlike WScript.Shell, also keeps letters outside the PC's own alphabet.
  console.log(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', ps], { encoding: 'utf8', env: { ...process.env, D_TO: opt.to ? path.resolve(opt.to) : '', D_NAME: ENV.name, D_HTML: html, D_ICO: ico, D_ROOT: ROOT } }).trim());
} else {
  const desk = path.join(os.homedir(), 'Desktop'), own = path.join(desk, 'Diorama Shortcuts'), d = opt.to ?? (fs.existsSync(own) ? own : desk), l = path.join(d, ENV.name + (process.platform === 'darwin' ? '.html' : '.desktop')); if (fs.existsSync(l)) throw new Error('there is already ' + l);
  if (process.platform === 'darwin') fs.symlinkSync(html, l); else { const png = path.join(ROOT, 'app/logo.svg'); fs.writeFileSync(l, `[Desktop Entry]\nType=Application\nName=${ENV.name}\nExec=xdg-open "${html}"\nIcon=${png}\n`, { mode: 0o755 }); } console.log(l);
}
