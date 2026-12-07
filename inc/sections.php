<?php
declare(strict_types=1);

require_once __DIR__ . '/forms.php';
require_once __DIR__ . '/reviews.php';
require_once __DIR__ . '/pricing.php';

/** Hero podstránky služby. $o: crumb, h1, lead, image, alt, facts[], cfg (typ konfigurátora) */
function service_hero(array $o): void
{
    ?>
<section class="hero">
  <div class="container">
    <div class="hero-grid">
      <div class="hero-copy">
        <nav class="crumbs" aria-label="Omrvinková navigácia">
          <a href="/">Domov</a><?= icon('chevron') ?><span><?= e($o['crumb']) ?></span>
        </nav>
        <h1 class="hero-title"><?= e($o['h1']) ?></h1>
        <p class="hero-lead"><?= $o['lead'] ?></p>
        <div class="hero-cta">
          <a class="btn btn--primary btn--lg" href="/kontakt/?sluzba=<?= e($o['cfg']) ?>#dopyt">Chcem cenovú ponuku</a>
          <a class="btn btn--ghost btn--lg" href="/konfigurator/?typ=<?= e($o['cfg']) ?>"><?= icon('cube') ?>3D konfigurátor</a>
        </div>
      </div>
      <div class="hero-photo"><?= pic($o['image'], $o['alt'], ['eager' => true, 'full' => true, 'sizes' => '(min-width: 900px) 55vw, 100vw']) ?></div>
    </div>
<?php if (!empty($o['facts'])): ?>
    <ul class="trust">
<?php foreach ($o['facts'] as $f): ?>
      <li><?= icon($f[0]) ?><span><strong><?= e($f[1]) ?></strong><?= e($f[2]) ?></span></li>
<?php endforeach; ?>
    </ul>
<?php endif; ?>
  </div>
</section>
<?php
}

/** Blok „Prečo práve od nás“ – rovnaký pre všetky služby. */
function why_us_block(): void
{
    ?>
<div class="why-us" data-reveal>
  <h2 class="h3">Prečo práve od nás?</h2>
  <ul class="ticks ticks--lg">
    <li><?= icon('check') ?>Záruka na prácu aj materiál</li>
    <li><?= icon('check') ?>Projekt zrealizujú kvalifikovaní pracovníci s dlhoročnými skúsenosťami</li>
    <li><?= icon('check') ?>Dbáme na dohodnuté termíny projektov</li>
    <li><?= icon('check') ?>Poradenstvo, nacenenie a obhliadka – to všetko zdarma</li>
  </ul>
</div>
<?php
}

/** Galéria pre podstránku – mriežka s lightboxom. */
function gallery_grid(array $items, int $limit = 12): void
{
    echo '<div class="gallery" data-lightbox>';
    foreach (array_slice($items, 0, $limit) as $g) {
        echo '<a class="gallery-item" href="' . e(asset('/assets/img/' . $g['f'] . '.webp')) . '" data-alt="' . e($g['alt']) . '">'
            . pic($g['f'], $g['alt'], ['sizes' => '(min-width: 900px) 25vw, 50vw']) . '</a>';
    }
    echo '</div>';
}

/** Spodný pás s výzvou + odkazy na ďalšie služby. */
function cta_band(string $cfg): void
{
    reviews_section($cfg);
    price_estimator($cfg);
    cfg_promo($cfg);
    ?>
<section class="section section--tight">
  <div class="container">
    <div class="cta-band" data-reveal>
      <div>
        <h2 class="h2">Máte záujem? Nacenime to zdarma.</h2>
        <p class="lead">Zavolajte nám alebo pošlite dopyt. Poradíme, prídeme na obhliadku a pripravíme cenovú ponuku.</p>
      </div>
      <div class="cta-band-actions">
        <a class="btn btn--primary btn--lg" href="/kontakt/?sluzba=<?= e($cfg) ?>#dopyt">Nezáväzný dopyt</a>
        <a class="btn btn--ghost btn--lg" href="<?= e(tel(PHONE_1)) ?>"><?= icon('phone') ?><?= e(PHONE_1) ?></a>
      </div>
    </div>
  </div>
</section>
<?php
}

/** Výzva na 3D konfigurátor zamknutý na danú službu (typ: beton | pletivo | zahony). */
function cfg_promo(string $typ): void
{
    $t = [
        'beton'   => ['Navrhnite si betónový plot v 3D', 'Zvoľte výšku, dĺžku, vzor dosiek aj farbu. Plot si otočíte a porovnáte s postavou človeka.', ['Vzor a farba dosiek, stĺpikov a hlavíc', 'Aj vlastný tvar plota podľa vášho pozemku', 'Hotový návrh nám pošlete jedným klikom'], 'betonovy-plot-6', 'Betónový plot', 'wall'],
        'pletivo' => ['Navrhnite si pletivo v 3D', 'Vyberte 2D alebo 3D panely, farbu, výšku, bránku aj podhrabové dosky a uvidíte, ako bude plot vyzerať.', ['2D aj 3D panely v zelenej, antracitovej, zinkovej', 'Bránky, brány a podhrabové dosky', 'Hotový návrh nám pošlete jedným klikom'], 'img-1128-1', 'Pletivo', 'fence'],
        'zahony'  => ['Navrhnite si betónový záhon v 3D', 'Nastavte rozmery, počet pláty aj zeleň a uvidíte záhon v záhrade pri plote či dome.', ['Dĺžka, šírka a výška záhonu', 'Aj záhon po celej dĺžke plota', 'Hotový návrh nám pošlete jedným klikom'], 'zahony-4', 'Betónové záhony', 'leaf'],
    ][$typ] ?? null;
    if (!$t) { return; }
    ?>
<section class="section section--tight">
  <div class="container">
    <div class="cfg-promo" data-reveal>
      <div class="cfg-promo-copy">
        <span class="badge"><?= icon('cube') ?>3D konfigurátor – <?= e($t[4]) ?></span>
        <h2 class="h2"><?= e($t[0]) ?></h2>
        <p class="lead"><?= e($t[1]) ?></p>
        <ul class="ticks">
<?php foreach ($t[2] as $li): ?>
          <li><?= icon('check') ?><?= e($li) ?></li>
<?php endforeach; ?>
        </ul>
        <a class="btn btn--primary btn--lg" href="/konfigurator/?typ=<?= e($typ) ?>&amp;only=1">Spustiť konfigurátor<?= icon('arrow') ?></a>
      </div>
      <a class="cfg-promo-media" href="/konfigurator/?typ=<?= e($typ) ?>&amp;only=1" tabindex="-1" aria-hidden="true">
        <?= pic($t[3], '', ['sizes' => '(min-width: 900px) 40vw, 100vw']) ?>
        <span class="cfg-promo-chip"><?= icon('cube') ?>Vyskúšať v 3D</span>
      </a>
    </div>
  </div>
</section>
<?php
}

/** Karty ostatných služieb. */
function other_services(string $current): void
{
    $all = [
        'beton'   => ['/betonove-ploty/', 'Betónové ploty', 'betonovy-plot-6', 'Plné oplotenie pre súkromie a pokoj.'],
        'pletivo' => ['/2d-a-3d-pletiva/', '2D a 3D pletivá', 'img-0263-1', 'Rýchle a výhodné pogumované oplotenie.'],
        'zahony'  => ['/zahony/', 'Betónové záhony', 'zahony-2', 'Vyvýšené záhony s dlhou životnosťou.'],
    ];
    echo '<section class="section section--light"><div class="container"><header class="section-head" data-reveal><h2 class="h2">Pozrite si aj ďalšie riešenia</h2></header><div class="svc-grid svc-grid--2">';
    foreach ($all as $k => $s) {
        if ($k === $current) {
            continue;
        }
        echo '<a class="svc-card svc-card--h" href="' . e($s[0]) . '" data-reveal><div class="svc-media">' . pic($s[2], $s[1], ['sizes' => '(min-width: 900px) 25vw, 100vw']) . '</div><div class="svc-body"><h3>' . e($s[1]) . '</h3><p>' . e($s[3]) . '</p><span class="link-arrow">Zistiť viac' . icon('arrow') . '</span></div></a>';
    }
    echo '</div></div></section>';
}

/** Zoznam farebných vzoriek (swatches). */
function swatches(array $list): void
{
    echo '<ul class="swatches">';
    foreach ($list as $s) {
        echo '<li><i style="background:' . e($s[1]) . '"></i>' . e($s[0]) . '</li>';
    }
    echo '</ul>';
}
