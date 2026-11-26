
<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

date_default_timezone_set('Europe/Rome');

function probe(string $url, int $limit = 65536): array {
    if (!function_exists('curl_init')) {
        return [
            'url' => $url,
            'errore' => 'Estensione cURL non disponibile'
        ];
    }

    $body = '';
    $responseHeaders = [];
    $ch = curl_init($url);

    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => false,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 3,
        CURLOPT_CONNECTTIMEOUT => 7,
        CURLOPT_TIMEOUT => 14,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_USERAGENT => 'MeteoCampoli-Diagnostica/1.0',
        CURLOPT_HTTPHEADER => [
            'Accept: application/json,text/html;q=0.9,*/*;q=0.1'
        ],
        CURLOPT_HEADERFUNCTION =>
            static function ($handle, string $header)
                use (&$responseHeaders): int {

                if (preg_match(
                    '/^content-type:\s*(.+)$/i',
                    trim($header),
                    $match
                )) {
                    $responseHeaders['contentType'] = trim($match[1]);
                }

                return strlen($header);
            },
        CURLOPT_WRITEFUNCTION =>
            static function ($handle, string $chunk)
                use (&$body, $limit): int {

                $space = $limit - strlen($body);

                if ($space <= 0) {
                    return 0;
                }

                if (strlen($chunk) > $space) {
                    $body .= substr($chunk, 0, $space);
                    return 0;
                }

                $body .= $chunk;
                return strlen($chunk);
            }
    ]);

    $start = microtime(true);

    curl_exec($ch);

    $err = curl_error($ch);
    $http = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $effective = (string) curl_getinfo(
        $ch,
        CURLINFO_EFFECTIVE_URL
    );

    curl_close($ch);

    $result = [
        'url' => $url,
        'urlFinale' => $effective,
        'http' => $http,
        'tipo' => $responseHeaders['contentType'] ?? '',
        'durataMs' => (int) round(
            (microtime(true) - $start) * 1000
        ),
        'byteCampionati' => strlen($body),
        'erroreRete' => $err !== '' ? $err : null
    ];

    $json = json_decode($body, true);

    if (json_last_error() === JSON_ERROR_NONE) {
        $result['jsonValido'] = true;
        $result['chiaviJson'] = is_array($json)
            ? array_slice(array_keys($json), 0, 15)
            : [];

        if (is_array($json)) {
            foreach (['detail', 'message', 'error'] as $key) {
                if (
                    isset($json[$key]) &&
                    is_scalar($json[$key])
                ) {
                    $result['messaggioApi'] = substr(
                        (string) $json[$key],
                        0,
                        240
                    );
                    break;
                }
            }
        }
    } else {
        $result['jsonValido'] = false;
        $result['htmlRilevato'] =
            stripos($body, '<html') !== false ||
            stripos($body, '<!doctype html') !== false;
    }

    return $result;
}

$base = 'https://meteohub.agenziaitaliameteo.it';

$checks = [
    'mappaOsservazioni' => probe(
        $base . '/app/maps/observations'
    ),
    'apiRichiesteAutenticate' => probe(
        $base . '/api/requests'
    ),
    'apiRadice' => probe(
        $base . '/api/'
    )
];

echo json_encode([
    'fonte' => 'ItaliaMeteo / MeteoHub',
    'controllatoAlle' => date(DATE_ATOM),
    'diagnostica' => $checks,
    'stazioni' => [],
    'nota' =>
        'Test di connettivita, non feed di osservazioni. ' .
        'HTTP 401/403 sulle API protette indica ' .
        'che serve autenticazione.'
], JSON_PRETTY_PRINT |
   JSON_UNESCAPED_UNICODE |
   JSON_UNESCAPED_SLASHES);
