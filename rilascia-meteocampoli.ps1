param(
    [string[]]$AssetStatici = @(),
    [string]$Sitemap = '',
    [switch]$IncludiConfigurazioneServer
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
$transcribing = $false
$env:Path = 'C:\nvm4w\nodejs;' + $env:Path
$publicationFiles = @('llms.txt', '.well-known/ard.json', 'agent-skills/meteocampoli/SKILL.md')
$publicationFiles += '.htaccess'
if (-not $Sitemap) { $Sitemap = Join-Path $root 'src\sitemaps.xml' }

function Assert-SafePath([string]$relative) {
    if ($relative -notmatch '^[A-Za-z0-9_./ -]+$' -or
        $relative -match '(^|/)\.{1,2}(/|$)' -or
        $relative.StartsWith('/')) {

        throw "Percorso non sicuro: $relative"
    }
}

function Assert-StaticAsset([string]$relative) {
    Assert-SafePath $relative

    if ($relative -notmatch '^(assets|media)/' -or
        $relative -match '(?i)(^|/)(cache[^/]*|logs?|archiv[^/]*|backup[^/]*|uploads?|data|dati|ecowitt)(/|$)' -or
        $relative -notmatch '(?i)\.(css|m?js|wasm|woff2?|ttf|otf|eot|svg|png|jpe?g|gif|webp|ico|avif)$') {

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
    $log = Join-Path $root ('rilascio-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
    Start-Transcript -Path $log | Out-Null
    $transcribing = $true

    if (-not (Test-Path 'package.json' -PathType Leaf) -or
        -not (Test-Path 'angular.json' -PathType Leaf)) {

        throw 'Cartella progetto non valida: package.json o angular.json mancante.'
    }

    # Conserva la lista canonica; non ricostruirla automaticamente.
    # Non sovrascrive una lista esistente.

    if (-not (Test-Path 'prerender-routes.txt' -PathType Leaf)) { throw 'Lista route mancante.' }

    $routes = @(
        [IO.File]::ReadAllLines(
            (Join-Path $root 'prerender-routes.txt')
        ) |
        ForEach-Object { $_.Trim() } |
        Where-Object { $_ }
    )

    [xml]$sitemapXml = Get-Content ".\src\sitemaps.xml" -Raw

    $routes = @(
        $sitemapXml.urlset.url |
        ForEach-Object {
            ([uri]$_.loc).AbsolutePath.TrimEnd('/')
        } |
        Where-Object { $_ }
    )

    if ($routes.Count -eq 0) {
        throw 'Nessuna route trovata.'
    }

    if (@($routes | Sort-Object -Unique).Count -ne $routes.Count) {
        throw 'Sono presenti route duplicate.'
    }

    Write-Host "Route da verificare: $($routes.Count)" -ForegroundColor Cyan

    foreach ($route in $routes) {

        if ($route -notmatch '^/(dati-attuali|riepilogo|stazioni-meteo|webcam|satellite|previsioni|terremoti|info|geoexplorer|mappa-meteo)(/[A-Za-z0-9-]+)*$') {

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

    foreach ($name in $publicationFiles) {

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

    $angular = Get-Content 'angular.json' -Raw | ConvertFrom-Json
    $build = $angular.projects.meteocampoli.architect.build
    if ($build.builder -ne '@angular/build:application') { throw 'Builder non previsto.' }
    & .\node_modules\.bin\ng.cmd build --configuration production --stats-json

    if ($LASTEXITCODE -ne 0) {
        throw 'Prerendering fallito.'
    }

    # ============================================================
    # 2. APP SHELL E SERVICE WORKER
    # ============================================================

    Write-Host ''
    Write-Host '[2/5] App shell e manifest service worker' `
        -ForegroundColor Cyan

    $csr = Join-Path $dist 'index.csr.html'
    if (-not (Test-Path -LiteralPath $csr -PathType Leaf)) {
        $csr = Join-Path $dist 'index.html'
    }
    if (-not (Test-Path -LiteralPath $csr -PathType Leaf)) { throw 'HTML CSR mancante.' }
    $shell = [IO.File]::ReadAllText($csr)
    if ($shell -match '__nghData__|\bngh\s*=|http-equiv=["'']refresh' -or
        $shell -notmatch '(?is)<app-root(?:\s[^>]*)?>\s*</app-root>' -or
        $shell -notmatch '(?i)<script[^>]+src=["''][^"'']*main[-.]') {
        throw 'Fallback CSR non valido. Non usare HTML prerenderizzato come app-shell.'
    }
    Copy-Item -LiteralPath $csr -Destination (Join-Path $dist 'app-shell.html') -Force
    if (-not (Test-Path (Join-Path $dist 'index.html'))) {
        Copy-Item -LiteralPath $csr -Destination (Join-Path $dist 'index.html')
    }
    $configPath = $build.configurations.production.serviceWorker
    if ($configPath -isnot [string]) { throw 'Configurazione SW non valida.' }

    if (-not (Test-Path -LiteralPath $configPath -PathType Leaf)) {
        throw "Configurazione SW mancante: $configPath"
    }

    $config = Get-Content `
        -LiteralPath $configPath `
        -Raw | ConvertFrom-Json

    $config.index = '/app-shell.html'
    $config.assetGroups[2].resources.files = @($config.assetGroups[2].resources.files) + @('/assets/pdfjs/6.5.438/*.mjs')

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

        if ($html -notmatch '(?i)name=["'']description["'']' -or $html -notmatch '\bngh\s*=' -or $html -notmatch '__nghData__') { throw "Description o Hydration mancante: $route" }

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
            ($file.Extension -in @('.js','.mjs','.css') -and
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

        if ($relative.StartsWith('assets/') -or $relative.StartsWith('media/')) {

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

    # Worker e renderer PDF ESM obbligatori nel pacchetto.
    foreach ($name in @('pdf.worker.min.mjs','pdf.renderer.min.mjs','pdf.worker.mjs','pdf.renderer.mjs')) {
        Copy-ReleaseFile ('assets/pdfjs/6.5.438/' + $name) $upload
    }

    # Immagini statiche della sezione Info, anche fuori dal manifest SW.
    $infoAssets = @(
        'assets/img/albicocco.png',
        'assets/img/allegazione.png',
        'assets/img/anomalie.png',
        'assets/img/articolo-atmosfera.png',
        'assets/img/articolo-caldo-2017.png',
        'assets/img/articolo-inquinamento.png',
        'assets/img/articolo-qualita-aria.png',
        'assets/img/articolo-stratwarming.png',
        'assets/img/articolo-vortice-polare.png',
        'assets/img/caco.png',
        'assets/img/ciliegio.png',
        'assets/img/fico.png',
        'assets/img/fioritura.png',
        'assets/img/invaiatura.png',
        'assets/img/limone.png',
        'assets/img/melo.png',
        'assets/img/mignolatura.png',
        'assets/img/new.gif',
        'assets/img/nocciolo.png',
        'assets/img/pero.png',
        'assets/img/pesco.png',
        'assets/img/rosa-venti-2.png',
        'assets/img/rosa-venti-completa.png',
        'assets/img/rosa-venti.png',
        'assets/img/ulivo.png',
        'assets/img/vite.png'
    )
    foreach ($relative in $infoAssets) {
        Assert-StaticAsset $relative
        Copy-ReleaseFile $relative $upload
    }

    # MC_REQUIRED_ASSETS_V39
    # Solo archivi geografici statici autorizzati.
    $requiredGeoAssets = @(
        'assets/data/geo-comuni.json',
        'assets/data/geo-comuni-v37.json',
        'assets/data/geo-archivio-v8.json',
        'assets/data/geo-coordinate.json',
        'assets/css/font-awesome-v38.min.css'
    )

    foreach ($relative in $requiredGeoAssets) {
        Assert-SafePath $relative

        $source = Join-Path $dist $relative
        $target = Join-Path $upload $relative

        if (!(Test-Path -LiteralPath $source -PathType Leaf)) {
            throw "Asset obbligatorio mancante: $relative"
        }

        if ($relative.EndsWith('.json')) {
            $null = Get-Content -LiteralPath $source -Raw |
                ConvertFrom-Json
        }

        New-Item -ItemType Directory `
            -Path (Split-Path -Parent $target) `
            -Force | Out-Null

        Copy-Item -LiteralPath $source `
            -Destination $target -Force

        $hashSource = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
        $hashTarget = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash

        if ($hashSource -ne $hashTarget) {
            throw "Hash non coerente: $relative"
        }

        Write-Host "OK asset obbligatorio: $relative" `
            -ForegroundColor Green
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

    # MC SEO 6.3.2 BEGIN
    # GeoExplorer resta fuori dalla sitemap, ma il suo HTML noindex va pubblicato.
    if ($routes -contains '/geoexplorer') {
        throw 'GeoExplorer non deve essere incluso nella sitemap pubblica.'
    }
    $mcGeoFile = Join-Path $dist 'geoexplorer\index.html'
    if (-not (Test-Path -LiteralPath $mcGeoFile -PathType Leaf)) {
        throw 'HTML prerender GeoExplorer mancante.'
    }
    $mcGeoHtml = [IO.File]::ReadAllText($mcGeoFile)
    $mcGeoRobots = @(
        [regex]::Matches($mcGeoHtml, '(?is)<meta\b[^>]*>') |
        ForEach-Object { $_.Value } |
        Where-Object { $_ -match '(?i)\bname\s*=\s*["'']robots["'']' }
    )
    if ($mcGeoRobots.Count -ne 1 -or $mcGeoRobots[0] -notmatch '(?i)\bcontent\s*=\s*["''][^"'']*\bnoindex\b') {
        throw 'GeoExplorer: direttiva robots noindex mancante o duplicata.'
    }
    if ($mcGeoHtml -notmatch '\bngh\s*=' -or $mcGeoHtml -notmatch '__nghData__') {
        throw 'GeoExplorer: HTML prerender/hydration non valido.'
    }
    Copy-ReleaseFile 'geoexplorer/index.html' $upload
    Write-Host 'GeoExplorer: HTML noindex incluso (fuori sitemap).' -ForegroundColor Green
    # MC SEO 6.3.2 END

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
    if (Test-Path (Join-Path $dist 'index.csr.html')) { Copy-ReleaseFile 'index.csr.html' $upload }

    # File statici discovery e configurazione Apache v4.7 esplicitamente autorizzati.
    foreach ($name in $publicationFiles) {
        $source = Join-Path (Join-Path $root 'pubblicazione-v93') $name
        if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
            throw "File pubblicazione mancante: $source"
        }
        $target = Join-Path $upload $name
        New-Item -ItemType Directory -Path (Split-Path -Parent $target) -Force | Out-Null
        if ($name -eq '.htaccess') {
            $config = [IO.File]::ReadAllText($source)
            $pattern = (($routes | ForEach-Object { [regex]::Escape($_.TrimStart('/')) }) -join '|')
            $block = @'
  # MC SEO 5.0 BEGIN
  RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$ [NC]
  RewriteCond %{THE_REQUEST} "\s/+[^?\s]+/(?:index\.html)?(?:[?\s])"
  RewriteRule ^(PATTERN)/(?:index\.html)?$ https://meteocampoli.altervista.org/$1 [R=301,L]

  RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$ [NC]
  RewriteRule ^(PATTERN)$ /$1/index.html [END]
  # MC SEO 5.0 END
'@
            $block = $block.Replace('PATTERN', $pattern)
            $marker = '(?ms)^  # MC SEO 5\.0 BEGIN\r?\n.*?^  # MC SEO 5\.0 END'
            if ([regex]::Matches($config, $marker).Count -ne 1) { throw 'Blocco SEO 5.0 mancante o duplicato.' }
            $config = [regex]::Replace($config, $marker, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $block })
            [IO.File]::WriteAllText($target, $config, (New-Object System.Text.UTF8Encoding($false)))
        } else {
            Copy-Item -LiteralPath $source -Destination $target -Force
        }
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

    $checksums = foreach ($f in Get-ChildItem -LiteralPath $upload -Recurse -File -Force) {
        $rel = $f.FullName.Substring($upload.Length + 1).Replace('\','/')
        if ($rel -match '(?i)\.(php[0-9]?|phtml|phar)$' -or $rel -match '(?i)(^|/)(cache[^/]*|logs?|archiv[^/]*|backup[^/]*|uploads?)(/|$)') { throw "File protetto nel rilascio: $rel" }
        '{0}  {1}' -f (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash.ToLowerInvariant(), $rel
    }
    $checksums | Set-Content (Join-Path $stage 'CHECKSUM-SHA256.txt') -Encoding UTF8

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
        'FASE 2: caricare pagine prerenderizzate, app-shell e altri file; escludere ngsw.json.',
        'FASE 3: solo dopo verifica risorse, caricare ngsw.json per ultimo e invalidare cache se necessario.',
        'Non usare sincronizzazione con cancellazione.',
        'PHP, cache, archivi e robots.txt non inclusi. Discovery incluso automaticamente; .htaccess incluso automaticamente.',
        'Prima della pubblicazione verificare MIME JavaScript dei file .mjs su Altervista e fallback Apache /app-shell.html.',
        'COLLAUDO OBBLIGATORIO: Hydration, Zoneless, PDF e radiosondaggi. Non cancellare i vecchi bundle.',
        'Sitemap ufficiale inclusa automaticamente.',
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

    if ($transcribing) {
        Stop-Transcript | Out-Null
        if ($stage -and (Test-Path -LiteralPath $stage)) { Copy-Item -LiteralPath $log -Destination (Join-Path $stage 'LOG-BUILD.txt') -Force }
    }
    Pop-Location
}

if (-not $success) {
    exit 1
}

exit 0


