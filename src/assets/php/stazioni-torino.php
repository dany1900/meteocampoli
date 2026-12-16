<?php
/** Meteo Campoli - adattatore TorinoMeteo -> StazioneMeteoSticker. PHP 7.4+. */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=120');

$endpoint = 'https://www.torinometeo.org/api/v1/realtime/data/?format=json';
$cachePrecedente = sys_get_temp_dir() . '/meteocampoli_torinometeo_stickers_v1.json';
$cacheFile = sys_get_temp_dir() . '/meteocampoli_torinometeo_stickers_v2.json';
$ttl = 300;

function risposta($body, $status = 200) {
    http_response_code($status);
    echo $body;
    exit;
}
function numeroOZero($v) {
    return ($v === null || $v === '' || !is_numeric($v)) ? null : (float)$v;
}
function testoSicuro($v) {
    return is_scalar($v) ? trim((string)$v) : '';
}
function generaJson($righe) {
    $stazioni = [];
    foreach ($righe as $r) {
        if (!is_array($r) || !isset($r['station']) || !is_array($r['station'])) continue;
        $s = $r['station'];
        $slug = testoSicuro($s['slug'] ?? '');
        if ($slug === '' || !preg_match('/^[a-z0-9-]{1,100}$/', $slug)) continue;
        $id = testoSicuro($s['id'] ?? $slug);
        $regione = testoSicuro($s['region']['name'] ?? '');
        // Non si escludono stazioni straniere: a filtrare è il componente padre.
        $stazioni[] = [
            'id' => 'torinometeo-' . $id,
            'tipo' => 'meteo',
            'nome' => testoSicuro($s['name'] ?? $slug),
            'comune' => testoSicuro($s['city'] ?? ''),
            'provincia' => testoSicuro($s['province']['name'] ?? ''),
            'regione' => $regione,
            'quotaM' => numeroOZero($s['elevation'] ?? null),
            'temperaturaC' => numeroOZero($r['temperature'] ?? null),
            'minimaC' => numeroOZero($r['temperature_min'] ?? null),
            'massimaC' => numeroOZero($r['temperature_max'] ?? null),
            'umiditaPct' => numeroOZero($r['relative_humidity'] ?? null),
            'pioggiaOggiMm' => numeroOZero($r['rain'] ?? null),
            'ventoKmh' => numeroOZero($r['wind_strength'] ?? null),
            'pressioneHpa' => numeroOZero($r['pressure'] ?? null),
            'rainRateMmH' => numeroOZero($r['rain_rate'] ?? null),
            'direzioneVentoGradi' => numeroOZero($r['wind_dir'] ?? null),
            'rilevazione' => testoSicuro($r['datetime'] ?? ''),
            'fonte' => 'TorinoMeteo',
            'paginaFonte' => 'https://www.torinometeo.org/realtime/' . rawurlencode($slug)
        ];
    }
    return json_encode([
        'fonte' => 'TorinoMeteo',
        'aggiornatoAlle' => date('c'),
        'cacheObsoleta' => false,
        'stazioni' => $stazioni,
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
}

function leggiCache($file, $obsoleta = false, $http = null, $curl = null) {
    if (!is_file($file)) return null;
    $raw = @file_get_contents($file);
    $d = $raw === false ? null : json_decode($raw, true);
    if (!is_array($d) || empty($d['stazioni']) || !is_array($d['stazioni'])) return null;
    $d['cacheObsoleta'] = $obsoleta;
    if ($obsoleta) { $d['httpFonte'] = $http; $d['curlFonte'] = $curl; }
    return json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
}

// Cache condivisa per evitare di interrogare TorinoMeteo a ogni visitatore.
if (is_file($cacheFile) && time() - filemtime($cacheFile) < $ttl) {
    $cached = leggiCache($cacheFile);
    if ($cached !== null && $cached !== false) risposta($cached);
}

$ch = curl_init($endpoint);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_CONNECTTIMEOUT => 8,
    CURLOPT_TIMEOUT => 22,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_HTTPHEADER => ['Accept: application/json', 'User-Agent: MeteoCampoli/1.0 (weather station display)'],
]);
$body = curl_exec($ch);
$http = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$curlError = curl_errno($ch);
curl_close($ch);

$rows = $body !== false && $http === 200 ? json_decode($body, true) : null;
if (is_array($rows) && isset($rows['station'])) $rows = [$rows];
if (is_array($rows) && isset($rows[0]) && is_array($rows[0])) {
    $json = generaJson($rows);
    if ($json !== false && !empty(json_decode($json, true)['stazioni'])) {
        @file_put_contents($cacheFile, $json, LOCK_EX);
        risposta($json);
    }
}

// Se la sorgente non risponde, usare la cache senza spacciare i dati per recenti:
// ogni stazione conserva la data originale del proprio rilievo.
foreach ([$cacheFile, $cachePrecedente] as $file) {
    $cached = leggiCache($file, true, $http, $curlError);
    if ($cached !== null && $cached !== false) risposta($cached);
}
header('Cache-Control: no-store');
risposta(json_encode(['errore' => 'TorinoMeteo non raggiungibile; nessun dato in cache', 'httpFonte' => $http, 'curlFonte' => $curlError, 'stazioni' => []]), 502);
