
<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

date_default_timezone_set('Europe/Rome');

$source = 'https://siarl.arsial.it/?page_id=2105';

$result = [
    'fonte' => 'ARSIAL - SIARL',
    'controllatoAlle' => date(DATE_ATOM),
    'paginaOpenData' => $source,
    'httpRemoto' => null,
    'durataMs' => null,
    'contentType' => null,
    'byteRicevuti' => 0,
    'archiviTrovati' => [],
    'stazioni' => [],
    'nota' =>
        'Solo diagnostica. Gli archivi annuali ' .
        'non sono dati in tempo reale.'
];

if (!function_exists('curl_init')) {
    $result['errore'] = 'cURL non disponibile';
} else {

    $ch = curl_init($source);

    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 3,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 18,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_USERAGENT =>
            'Mozilla/5.0 (compatible; MeteoCampoli-Diagnostica/1.0)',
        CURLOPT_HTTPHEADER => [
            'Accept: text/html,application/xhtml+xml'
        ]
    ]);

    $start = microtime(true);
    $html = curl_exec($ch);

    $result['durataMs'] = (int) round(
        (microtime(true) - $start) * 1000
    );

    $result['httpRemoto'] = (int) curl_getinfo(
        $ch,
        CURLINFO_HTTP_CODE
    );

    $result['contentType'] = (string) curl_getinfo(
        $ch,
        CURLINFO_CONTENT_TYPE
    );

    $result['urlFinale'] = (string) curl_getinfo(
        $ch,
        CURLINFO_EFFECTIVE_URL
    );

    if ($html === false) {
        $result['errore'] = curl_error($ch);
    } else {

        $result['byteRicevuti'] = strlen($html);

        if (strlen($html) > 2000000) {
            $result['errore'] =
                'Pagina troppo grande per analisi sicura';
        } elseif (class_exists('DOMDocument')) {

            $dom = new DOMDocument();

            $old = libxml_use_internal_errors(true);

            $loaded = $dom->loadHTML(
                '<?xml encoding="utf-8"?>' . $html
            );

            libxml_clear_errors();
            libxml_use_internal_errors($old);

            if ($loaded) {

                $links = [];

                foreach (
                    $dom->getElementsByTagName('a') as $a
                ) {
                    $href = trim(
                        (string) $a->getAttribute('href')
                    );

                    $label = trim(
                        preg_replace(
                            '/\s+/u',
                            ' ',
                            (string) $a->textContent
                        ) ?? ''
                    );

                    if (
                        $href === '' ||
                        stripos($href, 'javascript:') === 0
                    ) {
                        continue;
                    }

                    if (!preg_match(
                        '/2026|2025|\.csv(?:$|\?)|' .
                        '\.zip(?:$|\?)|\.txt(?:$|\?)/i',
                        $href . ' ' . $label
                    )) {
                        continue;
                    }

                    if (
                        strpos($href, '/') === 0 &&
                        strpos($href, '//') !== 0
                    ) {
                        $href =
                            'https://siarl.arsial.it' . $href;
                    } elseif (strpos($href, 'http') !== 0) {
                        $href =
                            'https://siarl.arsial.it/' .
                            ltrim($href, '/');
                    }

                    $host = parse_url(
                        $href,
                        PHP_URL_HOST
                    );

                    if (!in_array(
                        $host,
                        [
                            'siarl.arsial.it',
                            'www.siarl.arsial.it'
                        ],
                        true
                    )) {
                        continue;
                    }

                    $links[$href] = [
                        'testo' => substr($label, 0, 100),
                        'url' => $href
                    ];

                    if (count($links) >= 20) {
                        break;
                    }
                }

                $result['archiviTrovati'] =
                    array_values($links);

                $title = $dom
                    ->getElementsByTagName('title')
                    ->item(0);

                $result['titoloPagina'] = $title
                    ? trim($title->textContent)
                    : null;
            }
        } else {
            $result['errore'] =
                'DOMDocument non disponibile';
        }
    }

    curl_close($ch);
}

echo json_encode(
    $result,
    JSON_PRETTY_PRINT |
    JSON_UNESCAPED_UNICODE |
    JSON_UNESCAPED_SLASHES
);
