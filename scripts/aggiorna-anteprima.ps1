$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$runtime = Join-Path $env:TEMP 'ipelle-anteprima'
$statePath = Join-Path $runtime 'stato.json'
$entry = Join-Path $workspace 'dist/server/entry.mjs'
$astro = Join-Path $workspace 'node_modules/astro/bin/astro.mjs'
$node = (Get-Command node.exe -ErrorAction Stop).Source
$port = 4321
New-Item -ItemType Directory -Path $runtime -Force | Out-Null

function Get-QuickTunnel($process) {
    $connections = @(Get-NetTCPConnection -State Listen -OwningProcess $process.ProcessId -ErrorAction SilentlyContinue)
    foreach ($connection in $connections) {
        try {
            Invoke-RestMethod -Uri "http://127.0.0.1:$($connection.LocalPort)/ready" -TimeoutSec 3 | Out-Null
            $quick = Invoke-RestMethod -Uri "http://127.0.0.1:$($connection.LocalPort)/quicktunnel" -TimeoutSec 3
            if ($quick.hostname -match '^(?:[a-z0-9-]+\.)+trycloudflare\.com$') {
                return "https://$($quick.hostname)"
            }
        } catch { }
    }
    return $null
}

Push-Location $workspace
try {
    $tunnel = Get-CimInstance Win32_Process -Filter "Name = 'cloudflared.exe'" |
        Where-Object { $_.CommandLine -match '--url\s+http://(?:127\.0\.0\.1|localhost):4321(?:\s|$)' } |
        Select-Object -First 1
    $publicUrl = if ($tunnel) { Get-QuickTunnel $tunnel } else { $null }

    & $node $astro check
    if ($LASTEXITCODE -ne 0) { throw 'Controlli Astro falliti. Anteprima precedente conservata.' }
    $env:ANTEPRIMA = '1'
    & $node $astro build
    Remove-Item Env:ANTEPRIMA
    if ($LASTEXITCODE -ne 0) { throw 'Build fallita. Anteprima precedente conservata.' }

    $listener = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($listener) {
        $origin = Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)"
        $owned = $origin.Name -eq 'node.exe' -and $origin.CommandLine.Contains($entry)
        $devStatePath = Join-Path $workspace '.astro/dev.json'
        if (-not $owned -and (Test-Path -LiteralPath $devStatePath)) {
            $devState = Get-Content -LiteralPath $devStatePath -Raw | ConvertFrom-Json
            $owned = $origin.Name -eq 'node.exe' -and $devState.pid -eq $origin.ProcessId -and $devState.port -eq $port
        }
        if (-not $owned -and $origin.Name -eq 'node.exe' -and $origin.CommandLine -match '(?:^|\s)(?:\.\\|\./)?dist[\\/]server[\\/]entry\.mjs(?:\s|$)') {
            $identity = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$port/" -TimeoutSec 10
            $owned = $identity.StatusCode -eq 200 -and $identity.Content.Contains('https://www.ipelle.eu/') -and $identity.Content.Contains('/media/logo-ipelle.svg')
        }
        if (-not $owned) { throw "La porta $port appartiene a un processo non identificato come I.Pelle. Nessun processo arrestato." }
        Stop-Process -Id $origin.ProcessId -Force
    }

    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $previousHost = $env:HOST
    $previousPort = $env:PORT
    try {
        $env:HOST = '127.0.0.1'
        $env:PORT = [string]$port
        $server = Start-Process -FilePath $node -ArgumentList @('--env-file-if-exists=.env', ('"' + $entry + '"')) `
            -WorkingDirectory $workspace -WindowStyle Hidden -PassThru `
            -RedirectStandardOutput (Join-Path $runtime "server-$stamp.log") `
            -RedirectStandardError (Join-Path $runtime "server-$stamp.err.log")
    } finally {
        $env:HOST = $previousHost
        $env:PORT = $previousPort
    }

    $local = $null
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
        try {
            $local = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$port/" -TimeoutSec 3
            if ($local.StatusCode -eq 200) { break }
        } catch { }
        if ($server.HasExited) { throw 'Il server di anteprima si e fermato. Consultare i log locali.' }
        Start-Sleep -Milliseconds 250
    }
    if (-not $local -or $local.StatusCode -ne 200) { throw 'Server locale non raggiungibile dopo il riavvio.' }
    if ($local.Content.Contains('/@vite/client')) { throw 'Il server sta ancora servendo la versione di sviluppo.' }

    if (-not $publicUrl) {
        if ($tunnel) { Stop-Process -Id $tunnel.ProcessId -Force }
        $cloudflared = (Get-Command cloudflared.exe -ErrorAction Stop).Source
        $newTunnel = Start-Process -FilePath $cloudflared `
            -ArgumentList @('tunnel', '--url', "http://127.0.0.1:$port", '--no-autoupdate') `
            -WorkingDirectory $workspace -WindowStyle Hidden -PassThru `
            -RedirectStandardOutput (Join-Path $runtime "tunnel-$stamp.log") `
            -RedirectStandardError (Join-Path $runtime "tunnel-$stamp.err.log")
        for ($attempt = 0; $attempt -lt 40; $attempt++) {
            $tunnel = Get-CimInstance Win32_Process -Filter "ProcessId = $($newTunnel.Id)"
            if ($tunnel) { $publicUrl = Get-QuickTunnel $tunnel }
            if ($publicUrl) { break }
            Start-Sleep -Milliseconds 500
        }
        if (-not $publicUrl) { throw 'Impossibile ottenere un URL pubblico dal tunnel Cloudflare.' }
    }

    [ordered]@{
        url = $publicUrl
        serverPid = $server.Id
        tunnelPid = $tunnel.ProcessId
        port = $port
        updatedAt = (Get-Date).ToUniversalTime().ToString('o')
        verified = $false
    } | ConvertTo-Json | Set-Content -LiteralPath $statePath -Encoding UTF8

    & $node (Join-Path $PSScriptRoot 'verifica-anteprima.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'Verifica pubblica fallita. Consultare lo stato locale dell anteprima.' }
    Write-Output "Anteprima aggiornata e verificata: $publicUrl"
} finally {
    Pop-Location
}
