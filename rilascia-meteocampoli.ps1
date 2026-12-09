param(
    [string[]]$AssetStatici = @(),
    [string]$Sitemap = ''
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2.0

$base = 'https://meteocampoli.altervista.org'
$root = $PSScriptRoot
$dist = Join-Path $root 'dist\meteocampoli\browser'
$stage = $null
$upload = $null
$tmp = $null
$success = $false

function Assert-SafePath([string]$relative) {
    if ($relative -notmatch '^[A-Za-z0-9_./ -]+$' -or
        $relative -match '(^|/)\.{1,2}(/|$)' -or
        $relative.StartsWith('/')) {

        throw "Percorso non sicuro: $relative"
    }
}

function Assert-StaticAsset([string]$relative) {
    Assert-SafePath $relative

    if ($relative -notmatch '^assets/' -or
        $relative -match '(?i)(^|/)(cache[^/]*|logs?|archiv[^/]*|backup[^/]*|uploads?|data|dati|ecowitt)(/|$)' -or
        $relative -notmatch '(?i)\.(css|js|woff2?|ttf|otf|eot|svg|png|jpe?g|gif|webp|ico|avif)$') {

        throw "Asset non autorizzato: $relative. Verificare manualmente prima di pubblicare."
    }
}

function Copy-ReleaseFile([string]$relative, [string]$destination) {
    Assert-SafePath $relative

    $source = Join-Path $dist ($relative.Replace('/', '\'))

    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
        throw "File mancante: $relative"
    }

    $target = Join-Path $destination ($relative.Replace('/', '\'))

    New-Item -ItemType Directory `
        -Path (Split-Path -Parent $target) `
        -Force | Out-Null

    Copy-Item -LiteralPath $source -Destination $target -Force
}

try {

    Push-Location $root

    if (-not (Test-Path 'package.json' -PathType Leaf) -or
        -not (Test-Path 'angular.json' -PathType Leaf)) {

        throw 'Cartella progetto non valida: package.json o angular.json mancante.'
    }

    # Ripristina la lista canonica se manca.
    # Non sovrascrive una lista esistente.

    if (-not (Test-Path 'prerender-routes.txt' -PathType Leaf)) {

        $defaultRoutes = @'
/dati-attuali
/dati-attuali/stazione-prato
/dati-attuali/cicerone
/dati-attuali/san-pancrazio
/dati-attuali/radio-sondaggi
/dati-attuali/incendi
/dati-attuali/qualita-aria
/riepilogo
/riepilogo/stazione-prato
/riepilogo/stazione-cicerone
/riepilogo/stazione-san-pancrazio
/riepilogo/temperature-mare
/riepilogo/anomalie
/riepilogo/neve-montagna
/stazioni-meteo/generale
/stazioni-meteo/rete-meteo
/stazioni-meteo/monitoraggio-mare
/stazioni-meteo/lazio
/stazioni-meteo/abruzzo
/stazioni-meteo/molise
/stazioni-meteo/umbria
/stazioni-meteo/marche
/stazioni-meteo/toscana
/stazioni-meteo/nord-est
/stazioni-meteo/nord-ovest
/stazioni-meteo/emilia-romagna
/stazioni-meteo/campania
/stazioni-meteo/calabria
/stazioni-meteo/puglia
/stazioni-meteo/basilicata
/stazioni-meteo/sardegna
/stazioni-meteo/sicilia
/webcam/immagini
/webcam/limitrofe
/webcam/montagna/lazio
/webcam/montagna/abruzzo
/webcam/montagna/molise
/webcam/montagna/umbria
/webcam/montagna/marche
/webcam/montagna/toscana
/webcam/montagna/nord-est
/webcam/montagna/nord-ovest
/webcam/montagna/emilia-romagna
/webcam/montagna/campania
/webcam/montagna/calabria
/webcam/montagna/puglia
/webcam/montagna/basilicata
/webcam/montagna/sardegna
/webcam/montagna/sicilia
/satellite/generale
/satellite/italia
/satellite/nord-italia
/satellite/centro-italia
/satellite/sud-italia
/satellite/sardegna
/satellite/sicilia
/satellite/europa
/satellite/mondo
/previsioni
/previsioni/bollettino-meteo
/previsioni/indici-climatici
/previsioni/gfs/500Hpa
/previsioni/gfs/850Hpa
/previsioni/gfs/precipitazioni
/previsioni/ecmwf/500Hpa
/previsioni/ecmwf/850Hpa
/previsioni/ecmwf/precipitazioni
/previsioni/gem/500Hpa
/previsioni/gem/850Hpa
/previsioni/gem/precipitazioni
/terremoti/italia
/terremoti/mondo
/terremoti/informazioni
/info/curiosita
/info/contatti
/info/effemeridi
/info/articoli/meteo
/info/articoli/giardinaggio
/info/curiosita/ondata-caldo-2017
/info/articoli/meteo/inquinamento-rimedi
/info/articoli/meteo/rosa-venti
/info/articoli/meteo/stratwarming
/info/articoli/meteo/atmosfera
/info/articoli/meteo/vortice-polare
/info/articoli/giardinaggio/ulivo
/info/articoli/giardinaggio/vite
/info/articoli/giardinaggio/pesco
/info/articoli/giardinaggio/nocciolo
/info/articoli/giardinaggio/albicocco
'@

        [IO.File]::WriteAllLines(
            (Join-Path $root 'prerender-routes.txt'),
            ($defaultRoutes -split '\r?\n'),
            [Text.Encoding]::ASCII
        )

        Write-Host 'prerender-routes.txt ripristinato (89 route).' `
            -ForegroundColor Green
    }

    $routes = @(
        [IO.File]::ReadAllLines(
            (Join-Path $root 'prerender-routes.txt')
        ) |
        ForEach-Object { $_.Trim() } |
        Where-Object { $_ }
    )

    if ($routes.Count -ne 89 -or
        @($routes | Sort-Object -Unique).Count -ne 89) {

        throw 'Attese 89 route univoche. Aggiornare lo script se cambia la struttura del sito.'
    }

    foreach ($route in $routes) {

        if ($route -notmatch '^/(dati-attuali|riepilogo|stazioni-meteo|webcam|satellite|previsioni|terremoti|info)(/[A-Za-z0-9-]+)*$') {

            throw "Route non ammessa: $route"
        }
    }

    $package = Get-Content 'package.json' -Raw | ConvertFrom-Json

    if (-not $package.scripts.prerender) {
        throw 'Script npm prerender mancante.'
    }

    $cli = Join-Path $root 'node_modules\@angular\service-worker\ngsw-config.js'

    if (-not (Test-Path -LiteralPath $cli -PathType Leaf)) {
        throw 'Dipendenze Angular mancanti: verificare node_modules.'
    }

    # ============================================================
    # PRECHECK FILE PUBBLICAZIONE

    Write-Host "[PRECHECK] Verifica file pubblicazione" -ForegroundColor Cyan

    foreach ($name in @('llms.txt', '.htaccess')) {

        $source = Join-Path (Join-Path $root 'pubblicazione-v93') $name

        if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
            throw "File pubblicazione mancante: $source"
        }

        if ((Get-Item -LiteralPath $source).Length -le 0) {
            throw "File pubblicazione vuoto: $source"
        }

        Write-Host "OK $name" -ForegroundColor Green
    }

    # ============================================================
    # 1. BUILD E PRERENDERING
    # ============================================================

    Write-Host ''
    Write-Host '[1/5] Build production e prerendering' `
        -ForegroundColor Cyan

    # Font Awesome WOFF2 from the project's installed dependency.
    $fontSource = Join-Path $root 'node_modules\font-awesome\fonts\fontawesome-webfont.woff2'
    $fontTarget = Join-Path $root 'src\assets\fonts\fontawesome-webfont-v470.woff2'
    if (-not (Test-Path -LiteralPath $fontSource -PathType Leaf)) {
        throw 'Font Awesome WOFF2 non trovato in node_modules. Verificare le dipendenze esistenti.'
    }
    New-Item -ItemType Directory -Path (Split-Path -Parent $fontTarget) -Force | Out-Null
    Copy-Item -LiteralPath $fontSource -Destination $fontTarget -Force

    & npm.cmd run prerender

    if ($LASTEXITCODE -ne 0) {
        throw 'Prerendering fallito.'
    }

    # ============================================================
    # 2. APP SHELL E SERVICE WORKER
    # ============================================================

    Write-Host ''
    Write-Host '[2/5] App shell e manifest service worker' `
        -ForegroundColor Cyan

    Copy-Item `
        -LiteralPath (Join-Path $dist 'index.html') `
        -Destination (Join-Path $dist 'app-shell.html') `
        -Force

    $angular = Get-Content 'angular.json' -Raw | ConvertFrom-Json

    $build = $angular.projects.meteocampoli.architect.build

    $configPath = $build.options.ngswConfigPath

    if ($build.configurations.production.PSObject.Properties.Name -contains 'ngswConfigPath') {

        $configPath = $build.configurations.production.ngswConfigPath
    }

    if (-not (Test-Path -LiteralPath $configPath -PathType Leaf)) {
        throw "Configurazione SW mancante: $configPath"
    }

    $config = Get-Content `
        -LiteralPath $configPath `
        -Raw | ConvertFrom-Json

    $config.index = '/app-shell.html'

    $config.assetGroups[0].resources.files = @(
        $config.assetGroups[0].resources.files |
        Where-Object {
            $_ -ne '/index.html' -and
            $_ -ne '/app-shell.html'
        }
    ) + @('/app-shell.html')

    $tmpName = 'mc-ngsw-release-' +
        [guid]::NewGuid().ToString('N') +
        '.json'

    $tmp = Join-Path $root $tmpName

    [IO.File]::WriteAllText(
        $tmp,
        ($config | ConvertTo-Json -Depth 30),
        (New-Object System.Text.UTF8Encoding($false))
    )

    & node.exe $cli 'dist/meteocampoli/browser' $tmpName '/'

    if ($LASTEXITCODE -ne 0) {
        throw 'Generazione ngsw.json fallita.'
    }

    $manifest = Get-Content `
        (Join-Path $dist 'ngsw.json') `
        -Raw | ConvertFrom-Json

    if ($manifest.index -cne '/app-shell.html' -or
        $manifest.navigationRequestStrategy -ne 'freshness' -or
        $manifest.hashTable.PSObject.Properties.Name -contains '/index.html' -or
        $manifest.hashTable.PSObject.Properties.Name -notcontains '/app-shell.html') {

        throw 'Manifest non coerente.'
    }

    if ($manifest.hashTable.PSObject.Properties.Name -notcontains '/assets/fonts/fontawesome-webfont-v470.woff2') {
        throw 'Font WOFF2 non incluso nel manifest.'
    }

    foreach ($required in @('/assets/css/font-awesome-v95.css', '/assets/img/campoli-verde-min-slider-v95.webp', '/assets/img/campoli-neve-min-slider-v95.webp')) {
        if ($manifest.hashTable.PSObject.Properties.Name -notcontains $required) {
            throw "Risorsa v9.5 mancante nel manifest: $required"
        }
    }

    # ============================================================
    # 3. VERIFICA SEO E HASH
    # ============================================================

    Write-Host ''
    Write-Host '[3/5] Controllo HTML, canonical, H1 e hash' `
        -ForegroundColor Cyan

    $report = foreach ($route in $routes) {

        $relative = $route.TrimStart('/') + '/index.html'

        $file = Join-Path $dist ($relative.Replace('/', '\'))

        $html = [IO.File]::ReadAllText(
            $file,
            [Text.Encoding]::UTF8
        )

        $title = [regex]::Match(
            $html,
            '(?is)<title[^>]*>(.*?)</title>'
        ).Groups[1].Value.Trim()

        $canonical = [regex]::Match(
            $html,
            '(?i)rel="canonical"\s+href="([^"]+)"'
        ).Groups[1].Value

        $h1 = [regex]::Matches(
            $html,
            '(?i)<h1(?:\s|>)'
        ).Count

        if (-not $title -or
            $canonical -cne "$base$route" -or
            $h1 -ne 1) {

            throw "SEO non coerente: $route (title=$title; canonical=$canonical; H1=$h1)"
        }

        [PSCustomObject]@{
            Route     = $route
            Title     = $title
            Canonical = $canonical
            H1        = $h1
        }
    }

    foreach ($entry in $manifest.hashTable.PSObject.Properties) {

        $relative = $entry.Name.TrimStart('/')

        Assert-SafePath $relative

        $file = Join-Path $dist ($relative.Replace('/', '\'))

        $hash = (
            Get-FileHash `
                -LiteralPath $file `
                -Algorithm SHA1
        ).Hash.ToLowerInvariant()

        if ($hash -cne $entry.Value) {
            throw "Hash errato: $relative"
        }
    }

    # ============================================================
    # 4. CARTELLA UNICA DA PUBBLICARE
    # ============================================================

    Write-Host ''
    Write-Host '[4/5] Preparazione cartella FileZilla' `
        -ForegroundColor Cyan

    $stage = Join-Path $root (
        'rilasci\' +
        (Get-Date -Format 'yyyyMMdd-HHmmss') +
        '-' +
        [guid]::NewGuid().ToString('N').Substring(0,6)
    )

    $upload = Join-Path $stage 'DA-COPIARE'

    New-Item `
        -ItemType Directory `
        -Path $upload `
        -Force | Out-Null

    $workers = @(
        'ngsw-worker.js',
        'safety-worker.js',
        'worker-basic.min.js'
    )

    # Bundle JS, CSS, chunk numerici e immagini generate.

    foreach ($file in Get-ChildItem -LiteralPath $dist -File) {

        if (
            ($file.Extension -in @('.js','.css') -and
             $file.Name -notin $workers) -or

            $file.Name -in @(
                'favicon.ico',
                'manifest.webmanifest',
                '3rdpartylicenses.txt'
            ) -or

            $file.Name -match '(?i)\.[a-f0-9]{8,64}\.(png|jpe?g|gif|webp|svg|ico|avif|woff2?|ttf|otf|eot)$'
        ) {

            Copy-ReleaseFile $file.Name $upload
        }
    }

    # Solo asset statici referenziati dal manifest.
    # Non copia integralmente la cartella assets.

    foreach ($entry in $manifest.hashTable.PSObject.Properties) {

        $relative = $entry.Name.TrimStart('/')

        if ($relative.StartsWith('assets/')) {

            Assert-StaticAsset $relative

            Copy-ReleaseFile $relative $upload

        } elseif ($relative -ne 'app-shell.html') {

            if (-not (
                Test-Path `
                    -LiteralPath (Join-Path $upload $relative) `
                    -PathType Leaf
            )) {

                throw "Risorsa manifest non inclusa: $relative"
            }
        }
    }

    # Eventuali asset aggiuntivi richiesti esplicitamente.

    foreach ($relative in $AssetStatici) {

        $relative = $relative.Replace('\','/')

        Assert-StaticAsset $relative

        Copy-ReleaseFile $relative $upload
    }

    # Tutte le pagine prerenderizzate.

    foreach ($route in $routes) {

        Copy-ReleaseFile `
            ($route.TrimStart('/') + '/index.html') `
            $upload
    }

    # HTML principali e service worker.

    foreach ($name in @(
        'index.html',
        'app-shell.html',
        'ngsw-worker.js'
    )) {

        Copy-ReleaseFile $name $upload
    }

    foreach ($name in @(
        'safety-worker.js',
        'worker-basic.min.js'
    )) {

        if (Test-Path `
            -LiteralPath (Join-Path $dist $name) `
            -PathType Leaf) {

            Copy-ReleaseFile $name $upload
        }
    }

    Copy-ReleaseFile 'ngsw.json' $upload

    # File statici discovery e configurazione Apache v4.7 esplicitamente autorizzati.
    foreach ($name in @('llms.txt', '.htaccess')) {
        $source = Join-Path (Join-Path $root 'pubblicazione-v93') $name
        if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
            throw "File pubblicazione mancante: $source"
        }
        Copy-Item -LiteralPath $source -Destination (Join-Path $upload $name) -Force
    }


    # Sitemap inclusa soltanto su richiesta.

    if ($Sitemap) {

        [xml]$xml = [IO.File]::ReadAllText(
            (Resolve-Path -LiteralPath $Sitemap).Path,
            [Text.Encoding]::UTF8
        )

        $urls = @(
            $xml.urlset.url |
            ForEach-Object { [string]$_.loc }
        )

        $expected = @(
            $routes |
            ForEach-Object { "$base$_" }
        )

        if ($urls.Count -ne $routes.Count -or
            (Compare-Object $expected $urls -CaseSensitive)) {

            throw 'Sitemap non coerente con le route.'
        }

        Copy-Item `
            -LiteralPath $Sitemap `
            -Destination (Join-Path $upload 'sitemaps.xml')
    }

    # ============================================================
    # 5. VERIFICA FINALE PACCHETTO
    # ============================================================

    Write-Host ''
    Write-Host '[5/5] Verifica pacchetto finale' `
        -ForegroundColor Cyan

    foreach ($entry in $manifest.hashTable.PSObject.Properties) {

        $relative = $entry.Name.TrimStart('/')

        $hash = (
            Get-FileHash `
                -LiteralPath (
                    Join-Path $upload ($relative.Replace('/','\'))
                ) `
                -Algorithm SHA1
        ).Hash.ToLowerInvariant()

        if ($hash -cne $entry.Value) {
            throw "Hash pacchetto errato: $relative"
        }
    }

    $report |
        ConvertTo-Json -Depth 4 |
        Set-Content `
            (Join-Path $stage 'report-seo.json') `
            -Encoding UTF8

    @(
        'METEO CAMPOLI - RILASCIO PRONTO',
        'Caricare nella root FTP il CONTENUTO della cartella DA-COPIARE.',
        'Report e istruzioni rimangono fuori dalla cartella da pubblicare.',
        'FASE 1: caricare assets e bundle JS/CSS nuovi; verificare il completamento della coda FTP.',
        'FASE 2: caricare .htaccess, pagine prerenderizzate, app-shell e altri file; escludere ngsw.json.',
        'FASE 3: solo dopo verifica risorse, caricare ngsw.json per ultimo e invalidare cache se necessario.',
        'Non usare sincronizzazione con cancellazione.',
        'PHP, cache, archivi e robots.txt non inclusi. .htaccess v4.9 e llms.txt inclusi.',
        'Sitemap inclusa solo con parametro -Sitemap.',
        'Asset statici fuori manifest inclusi solo con -AssetStatici.',
        'Usare modalita trasferimento binaria in FileZilla per preservare gli hash.'
    ) | Set-Content `
        (Join-Path $stage 'LEGGIMI.txt') `
        -Encoding UTF8

    $success = $true

    Write-Host ''
    Write-Host '===============================================' `
        -ForegroundColor Green

    Write-Host "RILASCIO PRONTO - $($routes.Count) pagine verificate" `
        -ForegroundColor Green

    Write-Host '===============================================' `
        -ForegroundColor Green

    Write-Host "Cartella da copiare: $upload"

    & explorer.exe $upload

} catch {

    Write-Host "ERRORE: $($_.Exception.Message)" `
        -ForegroundColor Red

    if ($stage -and (Test-Path -LiteralPath $stage)) {

        if ($upload -and (Test-Path -LiteralPath $upload)) {

            Remove-Item `
                -LiteralPath $upload `
                -Recurse `
                -Force
        }

        'NON PUBBLICARE: preparazione non completata.' |
            Set-Content (Join-Path $stage 'NON-PUBBLICARE.txt')

        Write-Host "Pacchetto incompleto: $stage" `
            -ForegroundColor Red
    }

} finally {

    if ($tmp -and (Test-Path -LiteralPath $tmp)) {

        Remove-Item -LiteralPath $tmp -Force
    }

    Pop-Location
}

if (-not $success) {
    exit 1
}

exit 0
