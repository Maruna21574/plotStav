<?php
declare(strict_types=1);

/**
 * Kontrola nasadenia na hosting (len pre správcu webu).
 * Otvorte: https://plotstav.sk/kontrola.php?k=KĽÚČ   (kľúč zistíte príkazom: php kontrola.php)
 * Test e-mailu: pridajte &mail=1 (odošle skúšobnú správu na MAIL_TO).
 * Po nasadení a otestovaní tento súbor odporúčame zmazať.
 */
require_once __DIR__ . '/inc/config.php';

$key = substr(hash('sha256', FORM_SECRET . 'kontrola'), 0, 16);
if (PHP_SAPI === 'cli') { echo "Kľúč: $key\n"; exit; }

header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
if (!hash_equals($key, (string)($_GET['k'] ?? ''))) {
    http_response_code(404);
    echo 'Not found';
    exit;
}

$toBytes = function (string $v): int {
    $n = (int)$v; $u = strtolower(substr(trim($v), -1));
    return $u === 'g' ? $n * 1073741824 : ($u === 'm' ? $n * 1048576 : ($u === 'k' ? $n * 1024 : $n));
};
$dataDir = __DIR__ . '/data';
$checks = [
    ['PHP 8.1 alebo novší', version_compare(PHP_VERSION, '8.1.0', '>='), PHP_VERSION],
    ['HTTPS zapnuté', (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'), ''],
    ['Priečinok data/ existuje a dá sa don zapisovať', is_dir($dataDir) && is_writable($dataDir), $dataDir],
    ['Funkcia mail() je dostupná', function_exists('mail'), ''],
    ['MAIL_FROM patrí k doméne webu', str_ends_with(MAIL_FROM, '@' . parse_url(SITE_URL, PHP_URL_HOST)), MAIL_FROM],
    ['FORM_SECRET je zmenený (dlhý náhodný reťazec)', strlen(FORM_SECRET) >= 32 && !str_contains(FORM_SECRET, 'ZMEN'), ''],
    ['Rozšírenie fileinfo (kontrola nahraných fotiek)', class_exists('finfo'), ''],
    ['Nahrávanie súborov povolené', (bool)ini_get('file_uploads'), ''],
    ['upload_max_filesize ≥ 6 MB', $toBytes((string)ini_get('upload_max_filesize')) >= 6 * 1048576, (string)ini_get('upload_max_filesize')],
    ['post_max_size ≥ 16 MB', $toBytes((string)ini_get('post_max_size')) >= 16 * 1048576, (string)ini_get('post_max_size')],
    ['IČO a DIČ doplnené v ochrana-udajov/', !preg_match('/doplňte obchodné meno/ui',(string)@file_get_contents(__DIR__ . '/ochrana-udajov/index.php')), ''],
];

$mailResult = '';
if (!empty($_GET['mail'])) {
    $ok = @mail(MAIL_TO, 'Test odosielania z plotstav.sk', "Ak čítate túto správu, odosielanie e-mailov z webu funguje.\r\n" . date('c'),
        "From: " . MAIL_FROM . "\r\nContent-Type: text/plain; charset=UTF-8", '-f' . MAIL_FROM);
    $mailResult = $ok ? 'Skúšobný e-mail bol odovzdaný poštovému serveru. Skontrolujte schránku ' . MAIL_TO . ' (aj spam).' : 'mail() vrátilo chybu – kontaktujte podporu hostingu.';
}
?><!DOCTYPE html>
<html lang="sk"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kontrola nasadenia</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:720px;margin:2rem auto;padding:0 1rem}li{margin:.35rem 0}.ok{color:#1b7a4b}.no{color:#c0392b;font-weight:600}small{color:#666}</style></head>
<body>
<h1>Kontrola nasadenia – PlotStav</h1>
<ul>
<?php foreach ($checks as [$label, $pass, $info]): ?>
  <li class="<?= $pass ? 'ok' : 'no' ?>"><?= $pass ? '✔' : '✘' ?> <?= htmlspecialchars($label) ?> <?= $info !== '' ? '<small>(' . htmlspecialchars($info) . ')</small>' : '' ?></li>
<?php endforeach; ?>
</ul>
<p><a href="?k=<?= htmlspecialchars($key) ?>&amp;mail=1">Odoslať skúšobný e-mail na <?= htmlspecialchars(MAIL_TO) ?></a></p>
<?php if ($mailResult): ?><p><strong><?= htmlspecialchars($mailResult) ?></strong></p><?php endif; ?>
<p><small>Po otestovaní tento súbor (kontrola.php) zmažte z hostingu.</small></p>
</body></html>
