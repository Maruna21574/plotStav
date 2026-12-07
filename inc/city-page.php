<?php
declare(strict_types=1);

require_once __DIR__ . '/sections.php';
require_once __DIR__ . '/cities.php';

/** Chips s odkazmi na ostatné lokality. */
function city_links(string $current = ''): void
{
    echo '<ul class="city-chips">';
    foreach (CITIES as $slug => $c) {
        if ($slug === $current) { continue; }
        echo '<li><a href="/lokality/' . e($slug) . '/">' . icon('pin') . e($c['name']) . '</a></li>';
    }
    echo '</ul>';
}

function render_city_page(string $slug): void
{
    $c = city_or_404($slug);
    $n = $c['name']; $loc = $c['loc'];
    $faq = [
        ["Robíte obhliadku $loc zdarma?", "Áno. Obhliadka aj cenová ponuka sú zdarma a nezáväzné. Zavolajte alebo pošlite dopyt a dohodneme termín."],
        ["Ako dlho trvá, kým $loc postavíte plot?", "Montáž sa dohaduje podľa rozsahu a aktuálneho vyťaženia. Termín vám povieme pri obhliadke. Betónový plot aj pletivo sa montujú rýchlo."],
        ["Čo potrebujem pripraviť pred obhliadkou?", "Stačí vedieť, kde má plot viesť, a približnú dĺžku. Pomôže aj fotka pozemku. Môžete ju nahrať vo formulári, alebo si trasu nakresliť v <a href=\"/konfigurator/\">3D konfigurátore</a>."],
        ["Z čoho si môžem vybrať?", "Z betónových plotov, 2D a 3D pletív a betónových záhonov. Rozdiely vysvetlíme na stránkach <a href=\"/betonove-ploty/\">betónové ploty</a>, <a href=\"/2d-a-3d-pletiva/\">pletivá</a> a <a href=\"/zahony/\">záhony</a>."],
    ];
    page_start([
        'title' => "Ploty $n – betónové ploty, pletivá a záhony | PlotStav",
        'description' => "Oplotenie $loc: betónové ploty, 2D a 3D pletivá a betónové záhony. Obhliadka a cenová ponuka zdarma. PlotStav z Bytče, {$c['dist']}.",
        'path' => "/lokality/$slug/",
        'image' => '/assets/img/og.jpg',
        'crumbs' => ['Lokality' => '/lokality/', $n => "/lokality/$slug/"],
        'schema' => [[
            '@type' => 'Service',
            'name' => "Oplotenie $loc",
            'serviceType' => 'Výstavba plotov a betónových záhonov',
            'provider' => ['@id' => SITE_URL . '/#business'],
            'areaServed' => ['@type' => 'City', 'name' => $n],
        ], faq_schema($faq)],
    ]);
    ?>
<section class="hero">
  <div class="container">
    <div class="hero-grid">
      <div class="hero-copy">
        <nav class="crumbs" aria-label="Omrvinková navigácia"><a href="/">Domov</a><?= icon('chevron') ?><a href="/lokality/">Lokality</a><?= icon('chevron') ?><span><?= e($n) ?></span></nav>
        <h1 class="hero-title">Ploty <?= e($n) ?></h1>
        <p class="hero-lead">Betónové ploty, 2D a 3D pletivá a betónové záhony <?= e($loc) ?> a okolí. Poradíme, prídeme na obhliadku a pripravíme cenovú ponuku zdarma.</p>
        <div class="hero-cta">
          <a class="btn btn--primary btn--lg" href="/kontakt/?mesto=<?= e($slug) ?>#dopyt">Chcem cenovú ponuku</a>
          <a class="btn btn--ghost btn--lg" href="/konfigurator/"><?= icon('cube') ?>3D konfigurátor</a>
        </div>
      </div>
      <div class="hero-photo"><?= pic('betonovy-plot-7', "Betónový plot – realizácia PlotStav, oplotenie $loc", ['eager' => true, 'full' => true, 'sizes' => '(min-width: 900px) 55vw, 100vw']) ?></div>
    </div>
    <ul class="trust">
      <li><?= icon('pin') ?><span><strong><?= e($n) ?></strong><?= e($c['dist']) ?></span></li>
      <li><?= icon('check') ?><span><strong>Obhliadka zdarma</strong>aj cenová ponuka</span></li>
      <li><?= icon('medal') ?><span><strong>Záruka</strong>na prácu aj materiál</span></li>
      <li><?= icon('clock') ?><span><strong>Rýchla montáž</strong>dohodnutý termín</span></li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div class="split-copy" data-reveal>
      <h2 class="h2">Oplotenie <?= e($loc) ?> od jedného dodávateľa</h2>
      <p class="lead"><?= e($c['note']) ?></p>
      <p>PlotStav sídli v Bytči a pôsobí v Žilinskom a Trenčianskom kraji. Zákazku zvládneme od porady cez obhliadku a cenovú ponuku až po montáž. Plot si môžete vopred pozrieť v 3D a návrh nám rovno poslať.</p>
      <ul class="ticks ticks--lg">
        <li><?= icon('check') ?>obhliadka na mieste a cenová ponuka zdarma</li>
        <li><?= icon('check') ?>betónové ploty od slovenského výrobcu</li>
        <li><?= icon('check') ?>pletivá 2D aj 3D, vrátane podhrabových dosiek a brán</li>
        <li><?= icon('check') ?>betónové záhony na mieru</li>
      </ul>
    </div>
    <div class="split-media" data-reveal>
      <div class="frame"><?= pic('betonovy-plot-6', "Betónový plot so štiepaným kameňom, oplotenie $loc", ['sizes' => '(min-width: 900px) 40vw, 100vw']) ?></div>
      <div class="frame frame--small"><?= pic('zahony-2', 'Betónový záhon', ['sizes' => '(min-width: 900px) 20vw, 50vw']) ?></div>
    </div>
  </div>
</section>

<section class="section section--light">
  <div class="container">
    <header class="section-head" data-reveal><h2 class="h2">Čo vám <?= e($loc) ?> postavíme</h2></header>
    <div class="svc-grid">
      <a class="svc-card" href="/betonove-ploty/" data-reveal><div class="svc-media"><?= pic('betonovy-plot-6', 'Betónové ploty', ['sizes' => '(min-width: 900px) 30vw, 100vw']) ?></div><div class="svc-body"><h3>Betónové ploty <?= e($n) ?></h3><p>Plné oplotenie pre súkromie, ticho a bezpečie.</p><span class="link-arrow">Zistiť viac<?= icon('arrow') ?></span></div></a>
      <a class="svc-card" href="/2d-a-3d-pletiva/" data-reveal><div class="svc-media"><?= pic('img-0263-1', '2D a 3D pletivá', ['sizes' => '(min-width: 900px) 30vw, 100vw']) ?></div><div class="svc-body"><h3>Pletivá 2D a 3D</h3><p>Rýchle a výhodné oplotenie s dlhou životnosťou.</p><span class="link-arrow">Zistiť viac<?= icon('arrow') ?></span></div></a>
      <a class="svc-card" href="/zahony/" data-reveal><div class="svc-media"><?= pic('zahony-2', 'Betónové záhony', ['sizes' => '(min-width: 900px) 30vw, 100vw']) ?></div><div class="svc-body"><h3>Betónové záhony</h3><p>Vyvýšené betónové záhony na mieru.</p><span class="link-arrow">Zistiť viac<?= icon('arrow') ?></span></div></a>
    </div>
  </div>
</section>

<section class="section">
  <div class="container container--narrow">
    <header class="section-head center" data-reveal><h2 class="h2">Časté otázky: ploty <?= e($n) ?></h2></header>
    <?php faq_html($faq); ?>
  </div>
</section>

<section class="section section--light">
  <div class="container split">
    <div class="split-copy" data-reveal>
      <h2 class="h2">Pošlite dopyt <?= e($loc) ?></h2>
      <p class="lead">Napíšte, kde má plot stáť. Ozveme sa a dohodneme obhliadku.</p>
      <?php why_us_block(); ?>
    </div>
    <div class="card card--form" data-reveal>
      <?php render_inquiry_form(['id' => 'dopyt-mesto', 'source' => 'lokalita-' . $slug, 'place' => $n]); ?>
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="container">
    <header class="section-head" data-reveal><h2 class="h3">Pôsobíme aj v týchto mestách</h2></header>
    <?php city_links($slug); ?>
  </div>
</section>
<?php
    page_end();
}
