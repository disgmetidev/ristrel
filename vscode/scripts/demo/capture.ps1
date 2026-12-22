# Saves a PNG of the VS Code window whose title contains the given text. Only that window's rectangle is read.
param([string]$Title, [string]$Out, [int]$Width = 0, [int]$Height = 0, [switch]$Still)
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, int flags, int extra);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool repaint);
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int attr, out RECT r, int size);
  public struct RECT { public int Left, Top, Right, Bottom; }
}
"@
[void][Win]::SetProcessDPIAware()
$p = Get-Process Code -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like "*$Title*" } | Select-Object -First 1
if (-not $p) { Write-Error "window not found: $Title"; exit 2 }
$h = $p.MainWindowHandle
# Touching the window again would take the focus from the editor and close its popups, so -Still only reads it.
if (-not $Still) {
  [void][Win]::ShowWindow($h, 9)
  if ($Width -gt 0) { [void][Win]::MoveWindow($h, 60, 40, $Width, $Height, $true); Start-Sleep -Milliseconds 800 }
  # Windows refuses to move the foreground to another process unless a key was just pressed.
  [Win]::keybd_event(0x12, 0, 0, 0); [Win]::keybd_event(0x12, 0, 2, 0)
  [void][Win]::SetForegroundWindow($h)
  Start-Sleep -Milliseconds 250
}
$r = New-Object Win+RECT
[void][Win]::DwmGetWindowAttribute($h, 9, [ref]$r, 16)
$w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
# The film script records this part of the screen.
Set-Content -Path "$Out.rect" -Value "$($r.Left),$($r.Top),$w,$hh"
$bmp = New-Object System.Drawing.Bitmap $w, $hh
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($r.Left, $r.Top, 0, 0, $bmp.Size)
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
