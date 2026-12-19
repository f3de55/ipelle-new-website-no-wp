$ErrorActionPreference = 'Stop'
$workspaceIpelle = Split-Path -Parent $PSScriptRoot
$runtimeIpelle = Join-Path $workspaceIpelle 'migrazione/anteprima-cloudflare'
$statePathIpelle = Join-Path $runtimeIpelle 'stato.json'
$entryIpelle = Join-Path $workspaceIpelle 'dist/server/entry.mjs'
$astroIpelle = Join-Path $workspaceIpelle 'node_modules/astro/bin/astro.mjs'
$nodeIpelle = (Get-Command node.exe -ErrorAction Stop).Source
$portIpelle = 4321
New-Item -ItemType Directory -Path $runtimeIpelle -Force | Out-Null

function Get-QuickTunnelIpelle($processIpelle) {
    $connectionsIpelle = @(Get-NetTCPConnection -State Listen -OwningProcess $processIpelle.ProcessId -ErrorAction SilentlyContinue)
    foreach ($connectionIpelle in $connectionsIpelle) {
        try {
            $quickIpelle = Invoke-RestMethod -Uri "http://127.0.0.1:$($connectionIpelle.LocalPort)/quicktunnel" -TimeoutSec 3
            if ($quickIpelle.hostname -match '^[a-z0-9-]+\.trycloudflare\.com$') {
                return "https://$($quickIpelle.hostname)"
            }
        } catch { }
    }
    return $null
}

Push-Location $workspaceIpelle
try {
    # Individuare il tunnel prima del riavvio del server: il suo processo resta attivo.
    $tunnelIpelle = Get-CimInstance Win32_Process -Filter "Name = 'cloudflared.exe'" |
        Where-Object { $_.CommandLine -match '--url\s+http://(?:127\.0\.0\.1|localhost):4321(?:\s|$)' } |
        Select-Object -First 1
    $publicUrlIpelle = if ($tunnelIpelle) { Get-QuickTunnelIpelle $tunnelIpelle } else { $null }

    & $nodeIpelle $astroIpelle check
    if ($LASTEXITCODE -ne 0) { throw 'Controlli Astro falliti. Anteprima precedente conservata.' }
    & $nodeIpelle $astroIpelle build
    if ($LASTEXITCODE -ne 0) { throw 'Build fallita. Anteprima precedente conservata.' }

    $listenerIpelle = Get-NetTCPConnection -State Listen -LocalPort $portIpelle -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($listenerIpelle) {
        $originIpelle = Get-CimInstance Win32_Process -Filter "ProcessId = $($listenerIpelle.OwningProcess)"
        $ownedIpelle = $originIpelle.Name -eq 'node.exe' -and $originIpelle.CommandLine.Contains($entryIpelle)
        $devStatePathIpelle = Join-Path $workspaceIpelle '.astro/dev.json'
        if (-not $ownedIpelle -and (Test-Path -LiteralPath $devStatePathIpelle)) {
            $devStateIpelle = Get-Content -LiteralPath $devStatePathIpelle -Raw | ConvertFrom-Json
            $ownedIpelle = $originIpelle.Name -eq 'node.exe' -and $devStateIpelle.pid -eq $originIpelle.ProcessId -and $devStateIpelle.port -eq $portIpelle
        }
        # Riconoscere anche un avvio manuale con il percorso relativo dell'entrypoint.
        # Prima di arrestarlo, verificare l'identita del sito effettivamente servito.
        if (-not $ownedIpelle -and $originIpelle.Name -eq 'node.exe' -and $originIpelle.CommandLine -match '(?:^|\s)(?:\.\\|\./)?dist[\\/]server[\\/]entry\.mjs(?:\s|$)') {
            $identityIpelle = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$portIpelle/" -TimeoutSec 10
            $ownedIpelle = $identityIpelle.StatusCode -eq 200 -and $identityIpelle.Content.Contains('https://www.ipelle.eu/') -and $identityIpelle.Content.Contains('/media/logo-ipelle.svg')
        }
        if (-not $ownedIpelle) { throw "La porta $portIpelle appartiene a un processo non identificato come I.Pelle. Nessun processo arrestato." }
        Stop-Process -Id $originIpelle.ProcessId -Force
    }

    $stampIpelle = Get-Date -Format 'yyyyMMdd-HHmmss'
    $previousHostIpelle = $env:HOST
    $previousPortIpelle = $env:PORT
    try {
        $env:HOST = '127.0.0.1'
        $env:PORT = [string]$portIpelle
        $serverIpelle = Start-Process -FilePath $nodeIpelle -ArgumentList @('--env-file-if-exists=.env', ('"' + $entryIpelle + '"')) `
            -WorkingDirectory $workspaceIpelle -WindowStyle Hidden -PassThru `
            -RedirectStandardOutput (Join-Path $runtimeIpelle "server-$stampIpelle.log") `
            -RedirectStandardError (Join-Path $runtimeIpelle "server-$stampIpelle.err.log")
    } finally {
        $env:HOST = $previousHostIpelle
        $env:PORT = $previousPortIpelle
    }

    $localIpelle = $null
    for ($attemptIpelle = 0; $attemptIpelle -lt 40; $attemptIpelle++) {
        try {
            $localIpelle = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$portIpelle/" -TimeoutSec 3
            if ($localIpelle.StatusCode -eq 200) { break }
        } catch { }
        if ($serverIpelle.HasExited) { throw 'Il server di anteprima si e fermato. Consultare i log locali.' }
        Start-Sleep -Milliseconds 250
    }
    if (-not $localIpelle -or $localIpelle.StatusCode -ne 200) { throw 'Server locale non raggiungibile dopo il riavvio.' }
    if ($localIpelle.Content.Contains('/@vite/client')) { throw 'Il server sta ancora servendo la versione di sviluppo.' }

    if (-not $publicUrlIpelle) {
        $cloudflaredIpelle = (Get-Command cloudflared.exe -ErrorAction Stop).Source
        $newTunnelIpelle = Start-Process -FilePath $cloudflaredIpelle `
            -ArgumentList @('tunnel', '--url', "http://127.0.0.1:$portIpelle", '--no-autoupdate') `
            -WorkingDirectory $workspaceIpelle -WindowStyle Hidden -PassThru `
            -RedirectStandardOutput (Join-Path $runtimeIpelle "tunnel-$stampIpelle.log") `
            -RedirectStandardError (Join-Path $runtimeIpelle "tunnel-$stampIpelle.err.log")
        for ($attemptIpelle = 0; $attemptIpelle -lt 40; $attemptIpelle++) {
            $tunnelIpelle = Get-CimInstance Win32_Process -Filter "ProcessId = $($newTunnelIpelle.Id)"
            if ($tunnelIpelle) { $publicUrlIpelle = Get-QuickTunnelIpelle $tunnelIpelle }
            if ($publicUrlIpelle) { break }
            Start-Sleep -Milliseconds 500
        }
        if (-not $publicUrlIpelle) { throw 'Impossibile ottenere un URL pubblico dal tunnel Cloudflare.' }
    }

    [ordered]@{
        url = $publicUrlIpelle
        serverPid = $serverIpelle.Id
        tunnelPid = $tunnelIpelle.ProcessId
        port = $portIpelle
        updatedAt = (Get-Date).ToUniversalTime().ToString('o')
        verified = $false
    } | ConvertTo-Json | Set-Content -LiteralPath $statePathIpelle -Encoding UTF8

    & $nodeIpelle (Join-Path $PSScriptRoot 'verifica-anteprima.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'Verifica pubblica fallita. Consultare lo stato locale dell anteprima.' }
    Write-Output "Anteprima aggiornata e verificata: $publicUrlIpelle"
} finally {
    Pop-Location
}
