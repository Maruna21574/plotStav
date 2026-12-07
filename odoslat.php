<?php
declare(strict_types=1);

require_once __DIR__ . '/inc/forms.php';

/* Spracovanie dopytového formulára (kontakt + 3D konfigurátor). */

$wantsJson = (stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false)
    || (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch');

function respond(bool $ok, string $message, int $status = 200): void
{
    global $wantsJson;
    if ($wantsJson) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
        exit;
    }
    http_response_code($status);
    page_start([
        'title' => ($ok ? 'Ďakujeme za dopyt' : 'Odoslanie sa nepodarilo') . ' | PlotStav',
        'description' => '',
        'path' => '/odoslat.php',
        'noindex' => true,
    ]);
    echo '<section class="section"><div class="container container--narrow center">';
    echo '<h1 class="h2">' . ($ok ? 'Ďakujeme, ozveme sa vám čoskoro' : 'Odoslanie sa nepodarilo') . '</h1>';
    echo '<p class="lead">' . e($message) . '</p>';
    echo '<p><a class="btn btn--primary" href="' . ($ok ? '/' : 'javascript:history.back()') . '">' . ($ok ? 'Späť na úvod' : 'Späť na formulár') . '</a></p>';
    echo '</div></section>';
    page_end();
    exit;
}

function clean(string $s, int $max): string
{
    $s = mb_scrub($s, 'UTF-8'); // neplatné UTF-8 sekvencie by inak zhodili preg_replace
    $s = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '');
    return mb_substr($s, 0, $max);
}

function one_line(string $s, int $max): string
{
    return clean(preg_replace('/\s+/u', ' ', $s) ?? '', $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /kontakt/', true, 303);
    exit;
}

// Honeypot – boti vypĺňajú všetky polia
if (!empty($_POST['website'])) {
    respond(true, 'Ďakujeme, dopyt sme prijali.');
}

if (!form_token_valid((string)($_POST['token'] ?? ''))) {
    respond(false, 'Formulár vypršal alebo bol odoslaný príliš rýchlo. Obnovte stránku a skúste to znova.', 400);
}

// Rate limit podľa IP (súborový)
$dataDir = __DIR__ . '/data';
$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$rlDir = $dataDir . '/rl';
if (!is_dir($rlDir)) {
    @mkdir($rlDir, 0755, true);
}
$rlFile = $rlDir . '/' . hash('sha256', $ip . date('YmdH')) . '.cnt';
$count = is_file($rlFile) ? (int)@file_get_contents($rlFile) : 0;
if ($count >= FORM_MAX_PER_HOUR) {
    respond(false, 'Z vašej adresy prišlo príliš veľa dopytov. Skúste to prosím neskôr alebo nám zavolajte.', 429);
}
foreach (glob($rlDir . '/*.cnt') ?: [] as $old) { // upratovanie starých súborov
    if (filemtime($old) < time() - 7200) {
        @unlink($old);
    }
}

$name    = one_line((string)($_POST['name'] ?? ''), 120);
$phone   = one_line((string)($_POST['phone'] ?? ''), 40);
$email   = one_line((string)($_POST['email'] ?? ''), 160);
$place   = one_line((string)($_POST['place'] ?? ''), 120);
$message = clean((string)($_POST['message'] ?? ''), 3000);
$source  = one_line((string)($_POST['source'] ?? 'web'), 60);
$service = (string)($_POST['service'] ?? '');
$consent = !empty($_POST['consent']);
$isCallback = $source === 'spatny-hovor';
if ($isCallback && $name === '') { $name = '(zavolať späť)'; }

$errors = [];
if (mb_strlen($name) < 2) { $errors[] = 'Zadajte meno.'; }
if (!preg_match('/^[+\d][\d\s\/()-]{5,}$/', $phone)) { $errors[] = 'Zadajte platné telefónne číslo.'; }
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) { $errors[] = 'E-mail nemá správny tvar.'; }
if (!$consent) { $errors[] = 'Potvrďte súhlas so spracovaním údajov.'; }
if ($errors) {
    respond(false, implode(' ', $errors), 422);
}

// Konfigurácia z 3D konfigurátora
$configLines = [];
$configType = '';
if (!empty($_POST['config'])) {
    $cfg = json_decode((string)$_POST['config'], true);
    if (is_array($cfg)) {
        $configType = one_line((string)($cfg['type'] ?? ''), 60);
        foreach ((array)($cfg['summary'] ?? []) as $row) {
            if (is_array($row) && count($row) >= 2) {
                $configLines[] = one_line((string)$row[0], 60) . ': ' . one_line((string)$row[1], 160);
            }
            if (count($configLines) >= 30) { break; }
        }
    }
}

$serviceNames = ['beton' => 'Betónový plot', 'pletivo' => '2D / 3D pletivo', 'zahony' => 'Betónový záhon', 'ine' => 'Iné / neviem'];
$serviceLabel = $isCallback ? 'Spätný hovor' : ($configType !== '' ? $configType : ($serviceNames[$service] ?? 'Iné / neviem'));

/* ---------- Prílohy: fotky miesta + obrázky z 3D konfigurátora ---------- */
const UPLOAD_MAX_FILE  = 6 * 1024 * 1024;
const UPLOAD_MAX_TOTAL = 16 * 1024 * 1024;
$attachments = [];   // [názov, mime, obsah]
$totalBytes = 0;
function take_upload(array $file, string $baseName, array &$attachments, int &$totalBytes): void
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file((string)$file['tmp_name'])) { return; }
    $size = (int)($file['size'] ?? 0);
    if ($size < 100 || $size > UPLOAD_MAX_FILE || $totalBytes + $size > UPLOAD_MAX_TOTAL) { return; }
    $fi = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string)$fi->file($file['tmp_name']);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$mime] ?? null;
    if ($ext === null) { return; }
    $info = @getimagesize($file['tmp_name']);
    if (!$info || $info[0] > 8000 || $info[1] > 8000) { return; }
    $bytes = file_get_contents($file['tmp_name']);
    if ($bytes === false) { return; }
    $totalBytes += $size;
    $attachments[] = [$baseName . '.' . $ext, $mime, $bytes];
}
if (!$isCallback) {
    if (!empty($_FILES['config_image']) && is_array($_FILES['config_image'])) { take_upload($_FILES['config_image'], 'navrh-3d', $attachments, $totalBytes); }
    if (!empty($_FILES['config_plan']) && is_array($_FILES['config_plan'])) { take_upload($_FILES['config_plan'], 'pôdorys-trasy', $attachments, $totalBytes); }
    if (!empty($_FILES['photos']['name']) && is_array($_FILES['photos']['name'])) {
        $n = min(3, count($_FILES['photos']['name']));
        for ($i = 0; $i < $n; $i++) {
            take_upload([
                'name' => $_FILES['photos']['name'][$i], 'type' => $_FILES['photos']['type'][$i], 'tmp_name' => $_FILES['photos']['tmp_name'][$i],
                'error' => $_FILES['photos']['error'][$i], 'size' => $_FILES['photos']['size'][$i],
            ], 'foto-miesta-' . ($i + 1), $attachments, $totalBytes);
        }
    }
}
foreach ($attachments as $k => $a) { $attachments[$k][0] = preg_replace('/[^A-Za-z0-9._-]/', '', iconv('UTF-8', 'ASCII//TRANSLIT', $a[0]) ?: 'priloha') ?: ('priloha-' . $k); }

$lines = [];
$lines[] = 'Nový dopyt z webu plotstav.sk';
$lines[] = str_repeat('-', 40);
$lines[] = 'Meno:     ' . $name;
$lines[] = 'Telefón:  ' . $phone;
$lines[] = 'E-mail:   ' . ($email ?: '—');
$lines[] = 'Miesto:   ' . ($place ?: '—');
$lines[] = 'Záujem:   ' . $serviceLabel;
$lines[] = 'Zdroj:    ' . $source;
if ($configLines) {
    $lines[] = '';
    $lines[] = 'NAVRHNUTÁ KONFIGURÁCIA (3D konfigurátor)';
    $lines[] = str_repeat('-', 40);
    foreach ($configLines as $l) { $lines[] = $l; }
}
if ($attachments) {
    $lines[] = '';
    $lines[] = 'Prílohy: ' . count($attachments) . ' (' . implode(', ', array_map(fn($a) => $a[0], $attachments)) . ')';
}
if ($message !== '') {
    $lines[] = '';
    $lines[] = 'SPRÁVA';
    $lines[] = str_repeat('-', 40);
    $lines[] = $message;
}
$lines[] = '';
$lines[] = '— odoslané ' . date('d.m.Y H:i') . ', IP ' . $ip;
$body = implode("\r\n", $lines);

$subject = 'Dopyt z webu: ' . $serviceLabel . ' – ' . $name;
$encSubject = mb_encode_mimeheader($subject, 'UTF-8', 'B', "\r\n");

$headers = [
    'From: ' . mb_encode_mimeheader('PlotStav web', 'UTF-8', 'B') . ' <' . MAIL_FROM . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: PlotStav-web',
];
if ($email !== '') {
    $headers[] = 'Reply-To: ' . $email;
}

// Správa s prílohami (multipart)
if ($attachments) {
    $boundary = 'ps_' . bin2hex(random_bytes(8));
    $headers = array_values(array_filter($headers, fn($h) => !str_starts_with($h, 'Content-Type:') && !str_starts_with($h, 'Content-Transfer-Encoding:')));
    $headers[] = 'Content-Type: multipart/mixed; boundary="' . $boundary . '"';
    $mime = "--$boundary
Content-Type: text/plain; charset=UTF-8
Content-Transfer-Encoding: base64

" . chunk_split(base64_encode($body));
    foreach ($attachments as [$fname, $ftype, $bytes]) {
        $mime .= "--$boundary
Content-Type: $ftype; name=\"$fname\"
Content-Transfer-Encoding: base64
Content-Disposition: attachment; filename=\"$fname\"

" . chunk_split(base64_encode($bytes));
    }
    $body = $mime . "--$boundary--
";
}

// Záloha dopytu do súboru (ak by e-mail zlyhal) – priečinok /data je chránený cez .htaccess
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}
$savedFiles = [];
if ($attachments) {
    $upDir = $dataDir . '/uploads';
    if (!is_dir($upDir)) { @mkdir($upDir, 0755, true); }
    $stamp = date('Ymd-His') . '-' . bin2hex(random_bytes(3));
    foreach ($attachments as [$fname, , $bytes]) {
        $path = $upDir . '/' . $stamp . '-' . $fname;
        if (@file_put_contents($path, $bytes) !== false) { $savedFiles[] = basename($path); }
    }
}
@file_put_contents(
    $dataDir . '/inquiries.log',
    json_encode(['t' => date('c'), 'name' => $name, 'phone' => $phone, 'email' => $email, 'place' => $place, 'service' => $serviceLabel, 'source' => $source, 'config' => $configLines, 'files' => $savedFiles, 'message' => $message], JSON_UNESCAPED_UNICODE) . "\n",
    FILE_APPEND | LOCK_EX
);

$sent = @mail(MAIL_TO, $encSubject, $body, implode("\r\n", $headers), '-f' . MAIL_FROM);
@file_put_contents($rlFile, (string)($count + 1), LOCK_EX);

if (!$sent) {
    // Na lokálnom vývoji (bez SMTP) nechceme blokovať testovanie – dopyt je uložený v /data/inquiries.log
    $isLocal = in_array($_SERVER['SERVER_NAME'] ?? '', ['localhost', '127.0.0.1', 'plotstav.test'], true);
    if (!$isLocal) {
        respond(false, 'Dopyt sa nepodarilo odoslať e-mailom. Zavolajte nám prosím na ' . PHONE_1 . '.', 500);
    }
}

respond(true, 'Dopyt sme prijali. Ozveme sa vám čo najskôr.');
