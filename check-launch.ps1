param()
$ErrorActionPreference = "Continue"
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
$dir = "G:\wuxiantv\apps\desktop\dist\WuxianTV-win32-x64"
if (-not (Test-Path $dir)) { $dir = "G:\wuxiantv\apps\desktop\dist\*TV-win32-x64" }
$realDir = (Get-Item $dir).FullName
$exe = Join-Path $realDir ((Get-ChildItem $realDir -Filter "*.exe" | Select-Object -First 1).Name)
Write-Output "EXE: $exe"

$rows = @()
for ($i = 1; $i -le 10; $i++) {
    & taskkill /F /T /IM ((Split-Path $exe -Leaf)) 2>&1 | Out-Null
    Start-Sleep -Milliseconds 1200

    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $p = Start-Process -FilePath $exe -WorkingDirectory $realDir -PassThru

    $port = $null
    $deadline = (Get-Date).AddSeconds(30)
    $procName = [System.IO.Path]::GetFileNameWithoutExtension($exe)
    while ((Get-Date) -lt $deadline -and -not $port) {
        Start-Sleep -Milliseconds 700
        if (-not (Get-Process -Id $p.Id -ErrorAction SilentlyContinue)) { break }
        $ids = @(Get-Process -Name $procName -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id)
        if ($ids.Count -gt 0) {
            $c = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.OwningProcess -in $ids } | Select-Object -First 1
            if ($c) { $port = $c.LocalPort }
        }
    }
    $ready = [math]::Round($sw.Elapsed.TotalSeconds, 1)

    $http = "-"; $title = "-"; $brand = "-"
    if ($port) {
        try {
            $r = Invoke-WebRequest -Uri "http://127.0.0.1:$port/" -TimeoutSec 10 -UseBasicParsing
            $http = $r.StatusCode
            $m = [regex]::Match($r.Content, "<title>([^<]*)</title>")
            if ($m.Success) { $title = $m.Groups[1].Value }
            if ($title -match "TV") { $brand = "OK" } else { $brand = "FAIL" }
        } catch { $http = "ERR" }
    }

    $procs = @(Get-Process -Name $procName -ErrorAction SilentlyContinue)
    $mem = 0
    if ($procs.Count -gt 0) { $mem = [math]::Round((($procs | Measure-Object WorkingSet64 -Sum).Sum) / 1MB, 0) }
    $alive = "exited"
    if (Get-Process -Id $p.Id -ErrorAction SilentlyContinue) { $alive = "alive" }

    $rows += [pscustomobject]@{
        Round = $i; ReadySec = $ready; Port = $port; HTTP = $http
        Title = $title; Brand = $brand; Procs = $procs.Count; MemMB = $mem; State = $alive
    }

    & taskkill /F /T /IM ((Split-Path $exe -Leaf)) 2>&1 | Out-Null
    Start-Sleep -Milliseconds 1000
}

Write-Output ""
Write-Output "=== RESULT ==="
$rows | Format-Table -AutoSize
$ok = @($rows | Where-Object { $_.HTTP -eq 200 -and $_.Brand -eq "OK" -and $_.State -eq "alive" })
Write-Output ("PASS: {0}/10" -f $ok.Count)
$avg = [math]::Round((($rows | Measure-Object ReadySec -Average).Average), 1)
$max = ($rows | Measure-Object ReadySec -Maximum).Maximum
Write-Output ("AVG_READY: {0}s   MAX_READY: {1}s" -f $avg, $max)
