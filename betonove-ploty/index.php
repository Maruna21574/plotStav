<?php
require_once dirname(__DIR__) . '/inc/sections.php';

page_start([
    'title' => 'Betónové ploty Žilina, Trenčín, Bytča | Výstavba a montáž | PlotStav',
    'description' => 'Betónové ploty z vibroliateho betónu od slovenského výrobcu. Štiepaný kameň, farebné aj obojstranné prevedenie. Doska 200×50×4,5 cm. Obhliadka a nacenenie zdarma.',
    'path' => '/betonove-ploty/',
    'image' => '/assets/img/og.jpg',
    'crumbs' => ['Betónové ploty' => '/betonove-ploty/'],
    'schema' => [[
        '@type' => 'Service',
        'name' => 'Betónové oplotenie',
        'serviceType' => 'Výstavba betónových plotov',
        'provider' => ['@id' => SITE_URL . '/#business'],
        'areaServed' => ['Žilinský kraj', 'Trenčiansky kraj'],
    ]],
]);

service_hero([
    'crumb' => 'Betónové ploty',
    'h1' => 'Betónové ploty',
    'lead' => 'Plné oplotenie pre súkromie, ticho a bezpečie. Betónové ploty od slovenského výrobcu postavíme rýchlo a na dlhé roky.',
    'image' => 'betonovy-plot-7',
    'alt' => 'Betónový plot so štiepaným kameňom pozdĺž pozemku',
    'cfg' => 'beton',
    'facts' => [
        ['sound', 'Odhlučnenie', 'pokoj od cesty aj susedov'],
        ['lock', 'Súkromie', 'plné oplotenie bez prehľadu'],
        ['medal', 'Certifikát', 'ploty sú ohodnotené certifikátom'],
        ['clock', 'Rýchla montáž', 'oproti inému plnému oploteniu'],
    ],
]);
?>

<section class="section">
  <div class="container split">
    <div class="split-copy" data-reveal>
      <h2 class="h2">Ideálne riešenie pre hlučnú cestu aj pokoj od suseda</h2>
      <p class="lead">Premýšľate nad plným oplotením, bývate pri hlučnej ceste alebo chcete mať pokoj od suseda? Máme pre vás ideálne riešenie.</p>
      <p>Naše betónové ploty nie sú dovážané zo zahraničia, ale pochádzajú priamo od slovenského výrobcu. Materiál je z <strong>vibroliateho betónu</strong> a vďaka použitiu prísad je odolný voči vonkajším vplyvom a má dlhšiu životnosť.</p>
      <h3 class="h4">Aké výhody má betónový plot?</h3>
      <ul class="ticks ticks--lg">
        <li><?= icon('check') ?>súkromie, odhlučnenie, bezpečnosť</li>
        <li><?= icon('check') ?>rýchlejšia a lacnejšia montáž v porovnaní s iným druhom plného oplotenia</li>
        <li><?= icon('check') ?>ploty sú ohodnotené certifikátom</li>
      </ul>
    </div>
    <div class="split-media" data-reveal>
      <div class="frame"><?= pic('betonovy-plot-6', 'Betónový plot od slovenského výrobcu so štiepaným kameňom', ['sizes' => '(min-width: 900px) 40vw, 100vw']) ?></div>
      <div class="frame frame--small"><?= pic('betonovy-plot-8', 'Detail štiepaného kameňa na betónovom plote', ['sizes' => '(min-width: 900px) 20vw, 50vw']) ?></div>
    </div>
  </div>
</section>

<section class="section section--light">
  <div class="container">
    <header class="section-head" data-reveal>
      <h2 class="h2">Tri prevedenia, ktoré si môžete vybrať</h2>
    </header>
    <div class="type-grid">
      <article class="type-card" data-reveal>
        <div class="type-media"><?= pic('betonovy-plot-vzor', 'Vzor štiepaný kameň na betónovej doske', ['sizes' => '(min-width: 900px) 30vw, 100vw']) ?></div>
        <div class="type-body">
          <span class="badge badge--hot">Najpredávanejší</span>
          <h3>Štiepaný kameň</h3>
          <p>Náš najpredávanejší vzor. Nadčasový a najdlhšie na trhu.</p>
        </div>
      </article>
      <article class="type-card" data-reveal>
        <div class="type-media"><?= pic('betonove-ploty-ukazka', 'Farebné betónové dosky – tehlová, antracit, hnedá a sivá', ['sizes' => '(min-width: 900px) 30vw, 100vw']) ?></div>
        <div class="type-body">
          <span class="badge">Za príplatok</span>
          <h3>Farebné prevedenia</h3>
          <p>Plot v inej farbe, než je klasická sivá. Vyberte si, čo sa hodí k vášmu domu.</p>
          <?php swatches([['Sivá', '#a7aaa8'], ['Antracit', '#4a525a'], ['Hnedá', '#8a6a4a'], ['Tehlová', '#b5533c']]); ?>
        </div>
      </article>
      <article class="type-card" data-reveal>
        <div class="type-media"><?= pic('betonove-obojstranne', 'Obojstranné prevedenie betónového plotu', ['sizes' => '(min-width: 900px) 30vw, 100vw']) ?></div>
        <div class="type-body">
          <span class="badge">Za príplatok</span>
          <h3>Obojstranné prevedenie</h3>
          <p>Pekný vzor z oboch strán plotu – ideálne, keď plot vidia aj susedia.</p>
        </div>
      </article>
    </div>

    <div class="spec-wrap" data-reveal>
      <div class="spec">
        <h3 class="h4">Rozmery</h3>
        <dl>
          <div><dt>Doska</dt><dd>200 × 50 × 4,5 cm</dd></div>
          <div><dt>Stĺpik</dt><dd>270 × 13 × 12 cm</dd></div>
        </dl>
        <p class="muted">Po konzultácii vám vieme presne poradiť a naceniť plot, o ktorý máte záujem.</p>
        <a class="btn btn--primary" href="/konfigurator/?typ=beton"><?= icon('cube') ?>Vyskúšať v 3D konfigurátore</a>
      </div>
      <div class="spec spec--why"><?php why_us_block(); ?></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <header class="section-head section-head--row" data-reveal>
      <div><h2 class="h2">Betónové ploty u našich zákazníkov</h2></div>
      <a class="btn btn--ghost" href="/galeria/?kat=beton">Všetky fotky<?= icon('arrow') ?></a>
    </header>
    <?php gallery_grid(gallery('beton'), 12); ?>
  </div>
</section>

<?php cta_band('beton'); other_services('beton'); page_end(); ?>
