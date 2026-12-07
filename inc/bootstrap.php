<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/* ---------- Pomocné funkcie ---------- */

function e(?string $s): string
{
    return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** URL assetu s verziou podľa času úpravy súboru (cache busting). */
function asset(string $path): string
{
    $path = '/' . ltrim($path, '/');
    $file = dirname(__DIR__) . $path;
    if (ASSET_VERSIONING && is_file($file)) {
        return $path . '?v=' . filemtime($file);
    }
    return $path;
}

/** Odkaz na WhatsApp (číslo bez medzier a plusu). */
function whatsapp_url(string $text = 'Dobrý deň, mám záujem o cenovú ponuku na plot.'): string
{
    return 'https://wa.me/' . preg_replace('/D+/', '', PHONE_1) . '?text=' . rawurlencode($text);
}

function tel(string $phone): string
{
    return 'tel:' . preg_replace('/[^\d+]/', '', $phone);
}

/** Inline SVG ikona zo sprite (viď partials/sprite.php). */
function icon(string $name, string $class = ''): string
{
    return '<svg class="i ' . e($class) . '" aria-hidden="true" focusable="false"><use href="#i-' . e($name) . '"/></svg>';
}

/** Zoznam fotiek galérie, voliteľne filtrovaný podľa kategórie. */
function gallery(?string $cat = null): array
{
    static $all = null;
    $all ??= require __DIR__ . '/gallery-data.php';
    if ($cat === null) {
        return $all;
    }
    return array_values(array_filter($all, fn($g) => $g['c'] === $cat));
}

/** Obrázok z galérie podľa názvu súboru. */
function photo(string $file): array
{
    foreach (gallery() as $g) {
        if ($g['f'] === $file) {
            return $g;
        }
    }
    return ['f' => $file, 'c' => '', 'w' => 1440, 'h' => 1080, 'alt' => ''];
}

/**
 * Responzívny <img>/<picture>. $file je názov bez prípony v /assets/img.
 * Používa thumbnail (640 px) a plnú verziu (1440 px) ako srcset.
 */
function pic(string $file, string $alt, array $o = []): string
{
    $g = photo($file);
    $w = $o['w'] ?? $g['w'];
    $h = $o['h'] ?? $g['h'];
    $sizes = $o['sizes'] ?? '(min-width: 900px) 33vw, 100vw';
    $class = isset($o['class']) ? ' class="' . e($o['class']) . '"' : '';
    $loading = ($o['eager'] ?? false) ? 'eager' : 'lazy';
    $fetch = ($o['eager'] ?? false) ? ' fetchpriority="high"' : '';
    $thumbW = 640;
    $full = '/assets/img/' . $file . '.webp';
    $thumb = '/assets/img/t/' . $file . '.webp';
    $ratio = $g['w'] > 0 ? $g['w'] / $g['h'] : 1.33;
    $thumbH = (int)round($thumbW / $ratio);
    $srcset = e(asset($thumb)) . ' ' . min($thumbW, $g['w']) . 'w, ' . e(asset($full)) . ' ' . $g['w'] . 'w';
    $src = ($o['full'] ?? false) ? $full : $thumb;
    return '<img' . $class . ' src="' . e(asset($src)) . '" srcset="' . $srcset . '" sizes="' . e($sizes) . '" width="' . (int)$w . '" height="' . (int)$h . '" alt="' . e($alt) . '" loading="' . $loading . '" decoding="async"' . $fetch . '>';
}

/** Aktuálna cesta (pre aktívnu položku menu). */
function current_path(): string
{
    $p = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    return rtrim(str_replace('/index.php', '/', $p), '/') . '/';
}

/* ---------- Layout ---------- */

/**
 * Začiatok stránky.
 * $m: title, description, path (canonical), image, hero (bool – priehľadná hlavička), schema (extra JSON-LD), noindex, body
 */
function page_start(array $m): void
{
    $title = $m['title'];
    $desc = $m['description'] ?? '';
    $path = $m['path'] ?? current_path();
    $canonical = SITE_URL . $path;
    // náhľad pri zdieľaní musí ukazovať na doménu, kde web práve beží (aj na testovacej subdoméne)
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $origin = in_array($host, SHARE_HOSTS, true) ? 'https://' . $host : SITE_URL;
    $image = $origin . ($m['image'] ?? '/assets/img/og.jpg');
    $bodyClass = trim(($m['hero'] ?? false ? 'has-hero ' : '') . ($m['body'] ?? ''));
    $robots = ($m['noindex'] ?? false) ? 'noindex,follow' : 'index,follow,max-image-preview:large';

    header('Content-Type: text/html; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    ?>
<!DOCTYPE html>
<html lang="sk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($title) ?></title>
<meta name="description" content="<?= e($desc) ?>">
<meta name="robots" content="<?= e($robots) ?>">
<meta name="theme-color" content="#143d2b">
<link rel="canonical" href="<?= e($canonical) ?>">
<link rel="icon" href="<?= e(asset('/favicon.svg')) ?>" type="image/svg+xml">
<link rel="icon" href="<?= e(asset('/favicon.ico')) ?>" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="<?= e(asset('/favicon-32.png')) ?>">
<link rel="apple-touch-icon" href="<?= e(asset('/apple-touch-icon.png')) ?>">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:locale" content="<?= SITE_LOCALE ?>">
<meta property="og:site_name" content="<?= SITE_NAME ?>">
<meta property="og:title" content="<?= e($title) ?>">
<meta property="og:description" content="<?= e($desc) ?>">
<meta property="og:url" content="<?= e($origin . $path) ?>">
<meta property="og:image" content="<?= e($image) ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/poppins-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/poppins-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= e(asset('/assets/css/main.css')) ?>">
<?php if (!empty($m['head'])) echo $m['head']; ?>
<script type="application/ld+json"><?= json_encode(schema_graph($m, $canonical), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?></script>
</head>
<body class="<?= e($bodyClass) ?>">
<?php require __DIR__ . '/partials/sprite.php'; ?>
<a class="skip-link" href="#main">Preskočiť na obsah</a>
<header class="site-header" data-header>
  <div class="container header-inner">
    <a class="brand" href="/" aria-label="PlotStav – domovská stránka">
      <img src="<?= e(asset('/assets/img/logo.png')) ?>" width="560" height="144" alt="PlotStav" decoding="async">
    </a>
    <nav class="nav" id="site-nav" aria-label="Hlavné menu" data-nav>
      <ul class="nav-list">
<?php foreach (NAV as $n):
    $active = current_path() === $n['href'];
    $cls = 'nav-link' . (!empty($n['accent']) ? ' nav-link--accent' : '') . ($active ? ' is-active' : '');
    ?>
        <li><a class="<?= $cls ?>" href="<?= e($n['href']) ?>"<?= $active ? ' aria-current="page"' : '' ?>><?php if (!empty($n['accent'])) echo icon('cube'); ?><?= e($n['label']) ?></a></li>
<?php endforeach; ?>
      </ul>
      <div class="nav-foot">
        <a class="nav-phone" href="<?= e(tel(PHONE_1)) ?>"><?= icon('phone') ?><?= e(PHONE_1) ?></a>
        <a class="nav-phone" href="<?= e(tel(PHONE_2)) ?>"><?= icon('phone') ?><?= e(PHONE_2) ?></a>
        <a class="nav-phone" href="mailto:<?= e(EMAIL) ?>"><?= icon('mail') ?><?= e(EMAIL) ?></a>
      </div>
    </nav>
    <div class="header-actions">
      <a class="header-phone" href="<?= e(tel(PHONE_1)) ?>"><?= icon('phone') ?><span><?= e(PHONE_1) ?></span></a>
      <a class="btn btn--sm btn--primary header-cta" href="/kontakt/#dopyt">Cenová ponuka</a>
      <button class="burger" type="button" aria-label="Otvoriť menu" aria-expanded="false" aria-controls="site-nav" data-burger>
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</header>
<main id="main">
<?php
}

/** Koniec stránky: pätička, mobilný CTA pruh, skripty. */
function page_end(array $o = []): void
{
    $year = date('Y');
    ?>
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="/" aria-label="PlotStav"><img src="<?= e(asset('/assets/img/logo.png')) ?>" width="560" height="144" alt="PlotStav" loading="lazy" decoding="async"></a>
        <p>Betónové ploty, 2D a 3D pletivá a betónové záhony. Staviame ploty viac ako 10 rokov – poradíme, naceníme a zrealizujeme.</p>
        <ul class="social">
          <li><a href="<?= e(FACEBOOK_URL) ?>" target="_blank" rel="noopener" aria-label="PlotStav na Facebooku"><?= icon('facebook') ?></a></li>
          <li><a href="<?= e(INSTAGRAM_URL) ?>" target="_blank" rel="noopener" aria-label="PlotStav na Instagrame"><?= icon('instagram') ?></a></li>
          <li><a href="<?= e(whatsapp_url()) ?>" target="_blank" rel="noopener" aria-label="Napísať na WhatsApp"><?= icon('whatsapp') ?></a></li>
        </ul>
      </div>
      <nav aria-label="Ponuka">
        <h2 class="footer-title">Ponuka</h2>
        <ul class="footer-links">
          <li><a href="/betonove-ploty/">Betónové ploty</a></li>
          <li><a href="/2d-a-3d-pletiva/">2D a 3D pletivá</a></li>
          <li><a href="/zahony/">Betónové záhony</a></li>
          <li><a href="/konfigurator/">3D konfigurátor</a></li>
          <li><a href="/galeria/">Galéria realizácií</a></li>
        </ul>
      </nav>
      <nav aria-label="Lokality">
        <h2 class="footer-title">Pôsobíme</h2>
        <ul class="footer-links">
          <li><a href="/lokality/zilina/">Žilina</a></li>
          <li><a href="/lokality/trencin/">Trenčín</a></li>
          <li><a href="/lokality/cadca/">Čadca</a></li>
          <li><a href="/lokality/martin/">Martin</a></li>
          <li><a href="/lokality/">Všetky lokality</a></li>
        </ul>
      </nav>
      <div>
        <h2 class="footer-title">Kontakt</h2>
        <ul class="footer-contact">
          <li><?= icon('phone') ?><span><a href="<?= e(tel(PHONE_1)) ?>"><?= e(PHONE_1) ?></a><a href="<?= e(tel(PHONE_2)) ?>"><?= e(PHONE_2) ?></a></span></li>
          <li><?= icon('mail') ?><span><a href="mailto:<?= e(EMAIL) ?>"><?= e(EMAIL) ?></a></span></li>
          <li><?= icon('pin') ?><span><?= e(STREET) ?><br><?= e(ZIP . ' ' . CITY) ?></span></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <?= $year ?> PlotStav. Všetky práva vyhradené.</span>
      <span class="footer-bottom-links"><a href="/ochrana-udajov/">Ochrana osobných údajov</a><a href="#top" class="to-top">Hore <?= icon('arrow') ?></a></span>
    </div>
  </div>
</footer>

<div class="mobile-bar" data-mobile-bar>
  <a class="btn btn--ghost" href="<?= e(tel(PHONE_1)) ?>"><?= icon('phone') ?>Zavolať</a>
  <a class="btn btn--primary" href="/kontakt/#dopyt">Cenová ponuka</a>
</div>

<?php if (!in_array(current_path(), ['/konfigurator/', '/kontakt/'], true)): ?>
<aside class="cfg-pop" data-cfg-pop aria-label="3D konfigurátor" hidden>
  <button class="cfg-pop-close" type="button" aria-label="Zavrieť" data-cfg-pop-close><?= icon('close') ?></button>
  <span class="cfg-pop-ico"><?= icon('cube') ?></span>
  <div>
    <strong>Navrhnite si plot v 3D</strong>
    <p>Vyberte typ, výšku a farbu a pošlite nám návrh.</p>
    <a class="btn btn--sm btn--primary" href="/konfigurator/">Vyskúšať<?= icon('arrow') ?></a>
  </div>
</aside>
<?php endif; ?>

<?php if (!empty($o['scripts'])) echo $o['scripts']; ?>
<script src="<?= e(asset('/assets/js/main.js')) ?>" defer></script>
</body>
</html>
<?php
}

/* ---------- Štruktúrované dáta (JSON-LD) ---------- */

function schema_graph(array $m, string $canonical): array
{
    $biz = [
        '@type' => ['LocalBusiness', 'HomeAndConstructionBusiness'],
        '@id' => SITE_URL . '/#business',
        'name' => SITE_NAME,
        'url' => SITE_URL . '/',
        'logo' => SITE_URL . '/assets/img/logo.png',
        'image' => SITE_URL . '/assets/img/og.jpg',
        'description' => 'Výstavba betónových plotov, 2D a 3D pletivových plotov a betónových záhonov v Žilinskom a Trenčianskom kraji.',
        'telephone' => [preg_replace('/\s+/', '', PHONE_1), preg_replace('/\s+/', '', PHONE_2)],
        'email' => EMAIL,
        'address' => [
            '@type' => 'PostalAddress',
            'streetAddress' => STREET,
            'addressLocality' => CITY,
            'postalCode' => ZIP,
            'addressCountry' => 'SK',
        ],
        'areaServed' => [
            ['@type' => 'AdministrativeArea', 'name' => 'Žilinský kraj'],
            ['@type' => 'AdministrativeArea', 'name' => 'Trenčiansky kraj'],
        ],
        'sameAs' => [FACEBOOK_URL, INSTAGRAM_URL],
    ];
    $graph = [$biz];
    $graph[] = [
        '@type' => 'WebSite',
        '@id' => SITE_URL . '/#website',
        'url' => SITE_URL . '/',
        'name' => SITE_NAME,
        'inLanguage' => 'sk-SK',
        'publisher' => ['@id' => SITE_URL . '/#business'],
    ];
    if (!empty($m['crumbs'])) {
        $items = [['@type' => 'ListItem', 'position' => 1, 'name' => 'Domov', 'item' => SITE_URL . '/']];
        $pos = 2;
        foreach ($m['crumbs'] as $label => $href) {
            $items[] = ['@type' => 'ListItem', 'position' => $pos++, 'name' => $label, 'item' => SITE_URL . $href];
        }
        $graph[] = ['@type' => 'BreadcrumbList', 'itemListElement' => $items];
    }
    if (!empty($m['schema'])) {
        foreach ($m['schema'] as $s) {
            $graph[] = $s;
        }
    }
    return ['@context' => 'https://schema.org', '@graph' => $graph];
}

/** FAQ blok + JSON-LD FAQPage. Vráti HTML, JSON-LD pridajte cez 'schema' v page_start. */
function faq_schema(array $items): array
{
    return [
        '@type' => 'FAQPage',
        'mainEntity' => array_map(fn($q) => [
            '@type' => 'Question',
            'name' => $q[0],
            'acceptedAnswer' => ['@type' => 'Answer', 'text' => strip_tags($q[1])],
        ], $items),
    ];
}

function faq_html(array $items): void
{
    echo '<div class="faq" data-reveal>';
    foreach ($items as $i => $q) {
        echo '<details class="faq-item"' . ($i === 0 ? ' open' : '') . '><summary>' . e($q[0]) . icon('plus', 'faq-plus') . '</summary><div class="faq-body"><p>' . $q[1] . '</p></div></details>';
    }
    echo '</div>';
}
