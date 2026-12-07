<?php
require_once dirname(__DIR__) . '/inc/sections.php';

page_start([
    'title' => 'Betónové záhony na mieru | Vyvýšené záhony Žilina, Trenčín | PlotStav',
    'description' => 'Betónové záhony z vibroliateho betónu – mrazuvzdorné, vodeodolné, s takmer neobmedzenou životnosťou. Výška 50 cm, šírka podľa dohody. Aj po celej dĺžke plota.',
    'path' => '/zahony/',
    'crumbs' => ['Záhony' => '/zahony/'],
    'schema' => [[
        '@type' => 'Service',
        'name' => 'Betónové záhony',
        'serviceType' => 'Výroba a montáž betónových záhonov',
        'provider' => ['@id' => SITE_URL . '/#business'],
        'areaServed' => ['Žilinský kraj', 'Trenčiansky kraj'],
    ]],
]);

service_hero([
    'crumb' => 'Záhony',
    'h1' => 'Betónové záhony',
    'lead' => 'Máte pekné miesto v záhrade, ktoré by ste radi využili? Betónový záhon môže byť to pravé riešenie.',
    'image' => 'zahony-4',
    'alt' => 'Betónové záhony pri betónovom plote v záhrade',
    'cfg' => 'zahony',
    'facts' => [
        ['leaf', 'Zelenina aj kvety', 'vyvýšené miesto na pestovanie'],
        ['shield', 'Takmer večné', 'neobmedzená životnosť'],
        ['wall', 'Mrazuvzdorné', 'a vodeodolné'],
        ['ruler', 'Na mieru', 'výška 50 cm, šírka podľa dohody'],
    ],
]);
?>

<section class="section">
  <div class="container split">
    <div class="split-copy" data-reveal>
      <h2 class="h2">Pestujte pohodlne a na dlhé roky</h2>
      <p class="lead">Je to vyvýšené miestečko pre pestovanie zeleniny alebo kvetov. Naše záhony sú takmer s neobmedzenou životnosťou, mrazuvzdorné a vodeodolné.</p>
      <p>Výroba plátov je z <strong>vibroliateho betónu</strong> a vďaka použitiu prísad je materiál odolný a má veľmi dlhú životnosť.</p>
      <h3 class="h4">Aký typ ponúkame?</h3>
      <p>Všetko závisí na dohode s vami. Vieme urobiť záhony aj po celej dĺžke plota. Z rozmerov je najdôležitejšia hlavne výška, keďže pláty sú vo výške <strong>50&nbsp;cm</strong>. Šírka záhonu môže byť akákoľvek, zvyčajne robievame <strong>80&nbsp;cm</strong>.</p>
      <div class="spec spec--inline">
        <dl>
          <div><dt>Výška plátov</dt><dd>50 cm</dd></div>
          <div><dt>Šírka záhonu</dt><dd>podľa dohody (najčastejšie 80 cm)</dd></div>
          <div><dt>Dĺžka</dt><dd>aj po celej dĺžke plota</dd></div>
        </dl>
      </div>
      <p><a class="btn btn--primary" href="/konfigurator/?typ=zahony"><?= icon('cube') ?>Navrhnúť záhon v 3D</a></p>
    </div>
    <div class="split-media" data-reveal>
      <div class="frame"><?= pic('zahony-2', 'Betónové záhony v záhrade', ['sizes' => '(min-width: 900px) 40vw, 100vw']) ?></div>
      <div class="frame frame--small"><?= pic('zahony-3', 'Betónové pláty záhonov počas montáže', ['sizes' => '(min-width: 900px) 20vw, 50vw']) ?></div>
    </div>
  </div>
</section>

<section class="section section--light">
  <div class="container">
    <header class="section-head" data-reveal>
      <h2 class="h2">Záhon, ktorý vydrží na dlhé roky</h2>
    </header>
    <div class="why-grid why-grid--3">
      <article class="why" data-reveal><span class="why-ico"><?= icon('shield') ?></span><h3>Takmer večná životnosť</h3><p>Vibroliaty betón s prísadami odoláva vlhkosti aj mrazu. Záhon vám vydrží na dlhé roky.</p></article>
      <article class="why" data-reveal><span class="why-ico"><?= icon('leaf') ?></span><h3>Pohodlné pestovanie</h3><p>Vyvýšená výška 50 cm znamená menej zohýnania, menej buriny a ľahšiu starostlivosť.</p></article>
      <article class="why" data-reveal><span class="why-ico"><?= icon('fence') ?></span><h3>Aj po celej dĺžke plota</h3><p>Záhony vieme postaviť pozdĺž plota a využiť tak každý meter pozemku.</p></article>
    </div>
    <div class="spec-wrap spec-wrap--one" data-reveal><div class="spec spec--why"><?php why_us_block(); ?></div></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <header class="section-head section-head--row" data-reveal>
      <div><h2 class="h2">Záhony u našich zákazníkov</h2></div>
      <a class="btn btn--ghost" href="/galeria/?kat=zahony">Všetky fotky<?= icon('arrow') ?></a>
    </header>
    <?php gallery_grid(gallery('zahony'), 6); ?>
  </div>
</section>

<?php cta_band('zahony'); other_services('zahony'); page_end(); ?>
