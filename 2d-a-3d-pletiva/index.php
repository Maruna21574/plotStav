<?php
require_once dirname(__DIR__) . '/inc/sections.php';

page_start([
    'title' => '2D a 3D pletivá, pletivové ploty Žilina, Trenčín | PlotStav',
    'description' => 'Pogumované 2D a 3D pletivá od slovenského výrobcu v zelenej, antracitovej a zinkovej farbe. Podhrabové dosky, stĺpiky, montáž na kľúč. Nacenenie zdarma.',
    'path' => '/2d-a-3d-pletiva/',
    'crumbs' => ['2D a 3D pletivá' => '/2d-a-3d-pletiva/'],
    'schema' => [[
        '@type' => 'Service',
        'name' => 'Pletivové oplotenie – 2D a 3D pletivá',
        'serviceType' => 'Výstavba pletivových plotov',
        'provider' => ['@id' => SITE_URL . '/#business'],
        'areaServed' => ['Žilinský kraj', 'Trenčiansky kraj'],
    ]],
]);

service_hero([
    'crumb' => '2D a 3D pletivá',
    'h1' => '2D a 3D pletivá',
    'lead' => 'Nový plot v krátkom čase a za rozumnú cenu. Pogumované pletivá od slovenského výrobcu – nie len striekané.',
    'image' => 'img-1549-1',
    'alt' => 'Pletivový plot zo zelených 3D panelov na podhrabovej doske',
    'cfg' => 'pletivo',
    'facts' => [
        ['shield', 'Pogumované', 'nie len striekané'],
        ['factory', 'Slovenský výrobca', 'kvalita a životnosť'],
        ['clock', 'Rýchla realizácia', 'v krátkom čase'],
        ['ruler', 'Nacenenie zdarma', 'aj obhliadka na mieste'],
    ],
]);
?>

<section class="section">
  <div class="container split">
    <div class="split-copy" data-reveal>
      <h2 class="h2">Pravé riešenie, keď potrebujete plot rýchlo a výhodne</h2>
      <p class="lead">3D panely sú v súčasnosti najobľúbenejším prvkom na stavbu plotu. Je možné ich kombinovať aj s podhrabovými doskami s výškou 30&nbsp;cm.</p>
      <p>Naše pletivá sú od slovenského výrobcu a sú <strong>pogumované</strong>, nie len striekané. To znamená veľký rozdiel v kvalite a v životnosti.</p>
      <?php why_us_block(); ?>
    </div>
    <div class="split-media" data-reveal>
      <div class="frame"><?= pic('img-0263-1', '3D pletivový plot s podhrabovou doskou a zelenými stĺpikmi', ['sizes' => '(min-width: 900px) 40vw, 100vw']) ?></div>
      <div class="frame frame--small"><?= pic('pletivo-zelene-edited', 'Detail zeleného 3D panelu a stĺpika', ['sizes' => '(min-width: 900px) 20vw, 50vw']) ?></div>
    </div>
  </div>
</section>

<section class="section section--light">
  <div class="container">
    <header class="section-head" data-reveal>
      <h2 class="h2">3D panely alebo rolované pletivo</h2>
    </header>

    <div class="product" data-reveal>
      <div class="product-copy">
        <span class="badge badge--hot">Najobľúbenejšie</span>
        <h3 class="h3">3D pletivá</h3>
        <p>3D pletivá ponúkame vo farbe <strong>zelená</strong>, <strong>antracit</strong> a <strong>zinok</strong>. Po konzultácii naceníme aj stĺpiky a úchytky.</p>
        <p>Na výber sú dva druhy pletiva s veľkosťou oka <strong>50×200&nbsp;mm</strong> a <strong>55×200&nbsp;mm</strong>.</p>
        <?php swatches([['Zelená', '#1f6b3d'], ['Antracit', '#3a4047'], ['Zinok', '#b9bec2']]); ?>
        <div class="table-wrap">
          <table class="table">
            <caption class="sr-only">Rozmery 3D panelov</caption>
            <thead><tr><th scope="col">Výška panelu</th><th scope="col">Hrúbka drôtu</th></tr></thead>
            <tbody>
              <tr><td>1,03 m</td><td>4 alebo 5 mm</td></tr>
              <tr><td>1,23 m</td><td>4 alebo 5 mm</td></tr>
              <tr><td>1,53 m</td><td>4 alebo 5 mm</td></tr>
              <tr><td>1,73 m</td><td>4 alebo 5 mm</td></tr>
              <tr><td>2,03 m</td><td>4 alebo 5 mm</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="product-media">
        <figure class="frame"><?= pic('pletivo-zelene-edited', '3D pletivo – farba zelená', ['sizes' => '(min-width: 900px) 25vw, 50vw']) ?><figcaption>Farba zelená</figcaption></figure>
        <figure class="frame"><?= pic('pletivo-cierne-edited', '3D pletivo – farba antracit', ['sizes' => '(min-width: 900px) 25vw, 50vw']) ?><figcaption>Farba antracit</figcaption></figure>
      </div>
    </div>

    <div class="product product--rev" data-reveal>
      <div class="product-copy">
        <span class="badge">Klasika</span>
        <h3 class="h3">Rolované pletivo</h3>
        <p>V ponuke máme aj klasické rolované pletivo vo farbe <strong>zelená</strong> a <strong>antracit</strong>. Po konzultácii naceníme aj stĺpiky, úchytky a podhrabové dosky.</p>
        <p>Na výber sú dva druhy pletiva s veľkosťou oka <strong>60×60&nbsp;mm</strong> a <strong>53×53&nbsp;mm</strong>.</p>
        <?php swatches([['Zelená', '#1f6b3d'], ['Antracit', '#3a4047']]); ?>
        <div class="table-wrap">
          <table class="table">
            <caption class="sr-only">Rozmery rolovaného pletiva</caption>
            <thead><tr><th scope="col">Výška pletiva</th><th scope="col">Hrúbka drôtu</th></tr></thead>
            <tbody>
              <tr><td>100 cm</td><td>2 alebo 2,5 mm</td></tr>
              <tr><td>125 cm</td><td>2 alebo 2,5 mm</td></tr>
              <tr><td>150 cm</td><td>2 alebo 2,5 mm</td></tr>
              <tr><td>160 cm</td><td>2 alebo 2,5 mm</td></tr>
              <tr><td>180 cm</td><td>2 alebo 2,5 mm</td></tr>
              <tr><td>200 cm</td><td>2 alebo 2,5 mm</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="product-media">
        <figure class="frame"><?= pic('pletivo-2d-priklad-2', 'Rolované pletivo so zeleným stĺpikom', ['sizes' => '(min-width: 900px) 25vw, 50vw']) ?><figcaption>Rolované pletivo, zelená</figcaption></figure>
        <figure class="frame"><?= pic('pletivo-2d-priklad', 'Rolované pletivo s antracitovým stĺpikom', ['sizes' => '(min-width: 900px) 25vw, 50vw']) ?><figcaption>Rolované pletivo, antracit</figcaption></figure>
      </div>
    </div>

    <div class="product" data-reveal>
      <div class="product-copy">
        <span class="badge">Doplnok</span>
        <h3 class="h3">Podhrabové dosky</h3>
        <p>K pletivu ponúkame podhrabové dosky s rozmermi <strong>250×30&nbsp;mm</strong>. Zabránia podhrabávaniu plotu zvieratami, držia tvar a plot pôsobí upravenejšie.</p>
        <p class="muted">Po konzultácii vám vieme presne poradiť a naceniť plot, o ktorý máte záujem.</p>
        <a class="btn btn--primary" href="/konfigurator/?typ=pletivo"><?= icon('cube') ?>Nakonfigurovať plot v 3D</a>
      </div>
      <div class="product-media product-media--single">
        <figure class="frame"><?= pic('podhrabove-dosky', 'Podhrabové dosky naskladané na palete', ['sizes' => '(min-width: 900px) 35vw, 100vw']) ?><figcaption>Podhrabové dosky</figcaption></figure>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <header class="section-head section-head--row" data-reveal>
      <div><h2 class="h2">Pletivové ploty u našich zákazníkov</h2></div>
      <a class="btn btn--ghost" href="/galeria/?kat=pletivo">Všetky fotky<?= icon('arrow') ?></a>
    </header>
    <?php gallery_grid(gallery('pletivo'), 12); ?>
  </div>
</section>

<?php cta_band('pletivo'); other_services('pletivo'); page_end(); ?>
