<?php
require_once __DIR__ . '/inc/forms.php';
require_once __DIR__ . '/inc/city-page.php';
require_once __DIR__ . '/inc/reviews.php';
require_once __DIR__ . '/inc/pricing.php';
require_once __DIR__ . '/inc/before-after.php';
require_once __DIR__ . '/inc/build-section.php';
require_once __DIR__ . '/inc/quiz-section.php';

$faq = [
    ['Koľko stojí plot a ako sa počíta cena?', 'Cena závisí od dĺžky a výšky plotu, typu (betón, 3D panel, rolované pletivo), farby a od terénu. Presnú cenu vám vieme určiť po konzultácii. Poradenstvo, obhliadka aj nacenenie sú u nás <strong>zdarma</strong>. Vopred si môžete plot nakonfigurovať v našom 3D konfigurátore a návrh nám odoslať.'],
    ['Kde pôsobíte?', 'Pôsobíme primárne v <strong>Žilinskom a Trenčianskom kraji</strong>. Sídlo máme v Bytči. Ak sa nachádzate mimo týchto krajov, ozvite sa – radi sa dohodneme individuálne.'],
    ['Aký je rozdiel medzi pogumovaným a striekaným pletivom?', 'Naše pletivá sú od slovenského výrobcu a sú <strong>pogumované</strong>, nielen striekané. Pogumovaná povrchová úprava výrazne lepšie odoláva poveternostným vplyvom, čo sa prejaví na kvalite aj životnosti plotu.'],
    ['Z čoho sú vaše betónové ploty?', 'Betónové ploty nie sú dovážané zo zahraničia – pochádzajú priamo od slovenského výrobcu. Materiál je z <strong>vibroliateho betónu</strong> s prísadami, vďaka ktorým je odolný voči vonkajším vplyvom a má dlhšiu životnosť. Ploty sú ohodnotené certifikátom.'],
    ['Dá sa betónový plot kombinovať so záhonom?', 'Áno. Betónové záhony vieme vyrobiť aj po celej dĺžke plota. Pláty majú výšku 50&nbsp;cm a šírku záhonu prispôsobíme vám – najčastejšie robíme 80&nbsp;cm.'],
    ['Poskytujete záruku?', 'Áno, na prácu aj materiál. Projekt realizujú kvalifikovaní pracovníci s dlhoročnými skúsenosťami a dbáme na dohodnuté termíny.'],
];

page_start([
    'title' => 'Výstavba plotov Žilina a Trenčín | Betónové ploty a pletivá | PlotStav',
    'description' => 'Betónové ploty, 2D a 3D pletivá a betónové záhony na kľúč. Obhliadka a nacenenie zdarma, záruka na prácu aj materiál. Pôsobíme v Žilinskom a Trenčianskom kraji. Nakonfigurujte si plot v 3D.',
    'path' => '/',
    'schema' => [faq_schema($faq)],
    'head' => '<link rel="preload" as="image" href="' . e(asset('/assets/img/img-3462.webp')) . '" fetchpriority="high">',
]);
?>

<!-- HERO -->
<section class="hero hero--full">
  <?php
  $heroSlides = [
      ['img-3462', 'Pletivo pri rodinnom dome'],
      ['betonovy-plot-3', 'Betónový plot so štiepaným kameňom'],
      ['betonovy-plot-9', 'Betónový plot s bránou'],
      ['zahony-4-cover', 'Betónové záhony'],
      ['img-2813-1', 'Svetlý betónový plot'],
  ];
  ?>
  <div class="hero-slides" data-hero-slider>
    <?php foreach ($heroSlides as $i => [$f, $label]): ?>
    <img class="hero-bg hero-slide<?= $i === 0 ? ' is-active' : '' ?>" src="<?= e(asset('/assets/img/' . $f . '.webp')) ?>" width="1440" height="1080" alt="" data-label="<?= e($label) ?>" decoding="async"<?= $i === 0 ? ' fetchpriority="high"' : ' loading="lazy"' ?>>
    <?php endforeach; ?>
  </div>
  <div class="hero-ctrl" data-hero-ctrl role="group" aria-label="Fotky v pozadí">
    <button type="button" class="hero-arrow" data-prev aria-label="Predchádzajúca fotka"><?= icon('arrow') ?></button>
    <div class="hero-dots">
      <?php foreach ($heroSlides as $i => [$f, $label]): ?>
      <button type="button" class="hero-dot<?= $i === 0 ? ' is-active' : '' ?>" data-dot="<?= $i ?>" aria-label="Fotka <?= $i + 1 ?>: <?= e($label) ?>"<?= $i === 0 ? ' aria-current="true"' : '' ?>></button>
      <?php endforeach; ?>
    </div>
    <button type="button" class="hero-arrow" data-next aria-label="Ďalšia fotka"><?= icon('arrow') ?></button>
  </div>
  <div class="container hero-full-in">
    <h1 class="hero-title">Betónové ploty, pletivá a záhony <em>na kľúč</em></h1>
    <p class="hero-lead">Staviame ploty viac ako 10 rokov v Žilinskom a Trenčianskom kraji. Poradíme, prídeme na obhliadku, naceníme a zrealizujeme váš plot. Naša práca, vaša spokojnosť.</p>
    <div class="hero-cta">
      <a class="btn btn--primary btn--lg" href="/kontakt/#dopyt">Chcem cenovú ponuku</a>
      <a class="btn btn--ghost btn--lg" href="/konfigurator/"><?= icon('cube') ?>3D konfigurátor</a>
    </div>
    <ul class="hero-chips">
      <li><?= icon('check') ?>Obhliadka zdarma</li>
      <li><?= icon('shield') ?>Záruka na prácu aj materiál</li>
      <li><?= icon('pin') ?>Žilinský a Trenčiansky kraj</li>
    </ul>
  </div>
</section>
<div class="container trust-wrap">
  <ul class="trust">
      <li><?= icon('calendar') ?><span><strong>10+ rokov</strong>skúseností s oplotením</span></li>
      <li><?= icon('shield') ?><span><strong>Záruka</strong>na prácu aj materiál</span></li>
      <li><?= icon('ruler') ?><span><strong>Zdarma</strong>poradenstvo, obhliadka, nacenenie</span></li>
      <li><?= icon('factory') ?><span><strong>Slovenský výrobca</strong>materiál bez dovozu</span></li>
    </ul>
</div>

<!-- SLUŽBY -->
<section class="section" id="sluzby">
  <div class="container">
    <header class="section-head" data-reveal>
      <h2 class="h2">Vyberte si z našej ponuky</h2>
      <p class="lead">Bývate pri frekventovanej ceste a chcete sa vyhnúť hluku? Potrebujete nový plot so susedom alebo ohradiť záhradu? Poradíme a zrealizujeme.</p>
    </header>
    <div class="svc-grid">
      <a class="svc-card" href="/betonove-ploty/" data-reveal>
        <div class="svc-media"><?= pic('betonovy-plot-6', 'Betónový plot so štiepaným kameňom', ['sizes' => '(min-width: 900px) 33vw, 100vw']) ?></div>
        <div class="svc-body">
          <span class="svc-tag"><?= icon('sound') ?>Súkromie a odhlučnenie</span>
          <h3>Betónové oplotenie</h3>
          <p>Plný plot z vibroliateho betónu od slovenského výrobcu. Najpredávanejší vzor štiepaný kameň, farebné aj obojstranné prevedenie.</p>
          <span class="link-arrow">Zobraziť<?= icon('arrow') ?></span>
        </div>
      </a>
      <a class="svc-card" href="/2d-a-3d-pletiva/" data-reveal>
        <div class="svc-media"><?= pic('img-0263-1', '3D pletivový plot zelenej farby na podhrabovej doske', ['sizes' => '(min-width: 900px) 33vw, 100vw']) ?></div>
        <div class="svc-body">
          <span class="svc-tag"><?= icon('clock') ?>Rýchla a výhodná realizácia</span>
          <h3>2D a 3D pletivá</h3>
          <p>Pogumované, nielen striekané. 3D panely aj klasické rolované pletivo v zelenej, antracitovej a zinkovej farbe.</p>
          <span class="link-arrow">Zobraziť<?= icon('arrow') ?></span>
        </div>
      </a>
      <a class="svc-card" href="/zahony/" data-reveal>
        <div class="svc-media"><?= pic('zahony-2', 'Betónové záhony v záhrade', ['sizes' => '(min-width: 900px) 33vw, 100vw']) ?></div>
        <div class="svc-body">
          <span class="svc-tag"><?= icon('leaf') ?>Mrazuvzdorné a vodeodolné</span>
          <h3>Betónové záhony</h3>
          <p>Vyvýšené záhony na zeleninu alebo kvety s takmer neobmedzenou životnosťou. Aj po celej dĺžke plota.</p>
          <span class="link-arrow">Zobraziť<?= icon('arrow') ?></span>
        </div>
      </a>
    </div>
  </div>
</section>

<!-- KVÍZ: aký plot sa hodí -->
<?php quiz_section(); ?>

<!-- 3D KONFIGURÁTOR -->
<section class="section section--tight">
  <div class="container">
    <div class="cfg-teaser">
      <div class="cfg-teaser-copy">
        <h2 class="h2">Navrhnite si plot online v 3D</h2>
        <p class="lead">Zvoľte typ, výšku, farbu a dĺžku. Plot si otočíte, priblížite a porovnáte s postavou človeka. Hotový návrh nám pošlete a my vám ho nacenime.</p>
        <ul class="ticks">
          <li><?= icon('check') ?>Betónový plot, pletivo aj záhon</li>
          <li><?= icon('check') ?>Prehľad materiálu (dosky, stĺpiky, panely)</li>
          <li><?= icon('check') ?>Návrh si môžete stiahnuť ako obrázok</li>
        </ul>
        <a class="btn btn--white btn--lg" href="/konfigurator/">Otvoriť konfigurátor<?= icon('arrow') ?></a>
      </div>
      <div class="cfg-teaser-visual">
        <?= pic('betonovy-plot-9', 'Betónový plot s antracitovou výplňou a vrátami', ['sizes' => '(min-width: 900px) 40vw, 100vw']) ?>
      </div>
    </div>
  </div>
</section>

<!-- PREČO MY -->
<section class="section section--light">
  <div class="container">
    <header class="section-head" data-reveal>
      <h2 class="h2">Prečo plot od PlotStav</h2>
    </header>
    <div class="why-grid">
      <article class="why" data-reveal><span class="why-ico"><?= icon('shield') ?></span><h3>Záruka na prácu aj materiál</h3><p>Projekt realizujú kvalifikovaní pracovníci s dlhoročnými skúsenosťami.</p></article>
      <article class="why" data-reveal><span class="why-ico"><?= icon('factory') ?></span><h3>Materiál od slovenského výrobcu</h3><p>Vibroliaty betón s prísadami a pogumované pletivo, bez dovozu zo zahraničia.</p></article>
      <article class="why" data-reveal><span class="why-ico"><?= icon('calendar') ?></span><h3>Dodržiavame termíny</h3><p>Dohodnutý termín projektu je pre nás záväzný.</p></article>
      <article class="why" data-reveal><span class="why-ico"><?= icon('ruler') ?></span><h3>Obhliadka a nacenenie zdarma</h3><p>Prídeme na miesto, poradíme s výberom a pripravíme cenovú ponuku.</p></article>
      <article class="why" data-reveal><span class="why-ico"><?= icon('medal') ?></span><h3>Certifikované betónové ploty</h3><p>Naše betónové ploty sú ohodnotené certifikátom a majú dlhšiu životnosť.</p></article>
      <article class="why" data-reveal><span class="why-ico"><?= icon('sound') ?></span><h3>Súkromie a pokoj</h3><p>Plný plot odhlučňuje, chráni pred pohľadmi a rieši aj susedské oplotenie.</p></article>
    </div>
  </div>
</section>

<!-- PROCES: plot sa skladá pri scrollovaní -->
<?php build_section(); ?>

<!-- GALÉRIA -->
<section class="section section--light">
  <div class="container">
    <header class="section-head section-head--row" data-reveal>
      <h2 class="h2">Výsledky našej práce</h2>
      <a class="btn btn--ghost" href="/galeria/">Celá galéria<?= icon('arrow') ?></a>
    </header>
    <?php
    $home = ['betonovy-plot-7', 'img-1128-1', 'zahony-4', 'beton-2023-04-30-072358-010', 'img-6579-1', 'betonovy-plot-9', 'img-0148-1', 'zahony-1'];
    ?>
    <div class="bento" data-lightbox>
      <?php foreach ($home as $i => $f): $g = photo($f); ?>
        <a class="bento-item bento-<?= $i + 1 ?>" href="<?= e(asset('/assets/img/' . $f . '.webp')) ?>" data-reveal data-alt="<?= e($g['alt']) ?>">
          <?= pic($f, $g['alt'], ['sizes' => '(min-width: 900px) 25vw, 50vw']) ?>
        </a>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<?php before_after_section(); ?>
<?php stats_band(); ?>
<?php price_estimator(); ?>
<?php reviews_section(); ?>

<!-- OBLASŤ -->
<section class="section section--tight">
  <div class="container">
    <div class="area" data-reveal>
      <div>
        <h2 class="h2">Žilinský a Trenčiansky kraj</h2>
        <p class="lead">Sídlime v Bytči a ploty staviame primárne v Žilinskom a Trenčianskom kraji. Obhliadka u vás na mieste je zdarma.</p>
        <p style="margin-top:1rem"><a class="link-arrow" href="https://www.google.com/maps/search/?api=1&amp;query=<?= rawurlencode(STREET . ' ' . CITY) ?>" target="_blank" rel="noopener">Zobraziť sídlo na mape<?= icon('arrow') ?></a></p>
      <div class="area-cities">
          <h3 class="h4">Kde stavíme</h3>
          <ul class="city-chips">
  <?php foreach (CITIES as $slug => $c): ?>
            <li><a href="/lokality/<?= e($slug) ?>/"><?= icon('pin') ?><?= e($c['name']) ?></a></li>
  <?php endforeach; ?>
          </ul>
        </div>
      </div>
      <address class="area-card">
        <strong>PlotStav</strong>
        <span><?= e(STREET) ?><br><?= e(ZIP . ' ' . CITY) ?></span>
        <a href="<?= e(tel(PHONE_1)) ?>"><?= icon('phone') ?><?= e(PHONE_1) ?></a>
        <a href="<?= e(tel(PHONE_2)) ?>"><?= icon('phone') ?><?= e(PHONE_2) ?></a>
        <a href="mailto:<?= e(EMAIL) ?>"><?= icon('mail') ?><?= e(EMAIL) ?></a>
      </address>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="section section--light">
  <div class="container container--narrow">
    <header class="section-head center" data-reveal>
      <h2 class="h2">Časté otázky</h2>
    </header>
    <?php faq_html($faq); ?>
  </div>
</section>

<!-- DOPYT -->
<section class="section" id="dopyt-sekcia">
  <div class="container">
    <div class="cta-split">
      <div class="cta-copy" data-reveal>
        <h2 class="h2">Nezáväzná cenová ponuka</h2>
        <p class="lead">Napíšte nám, čo potrebujete. Ozveme sa, dohodneme obhliadku a pripravíme cenovú ponuku zdarma.</p>
        <ul class="contact-list">
          <li><?= icon('phone') ?><span><a href="<?= e(tel(PHONE_1)) ?>"><?= e(PHONE_1) ?></a> · <a href="<?= e(tel(PHONE_2)) ?>"><?= e(PHONE_2) ?></a></span></li>
          <li><?= icon('mail') ?><a href="mailto:<?= e(EMAIL) ?>"><?= e(EMAIL) ?></a></li>
          <li><?= icon('pin') ?><span><?= e(ADDRESS) ?></span></li>
        </ul>
      </div>
      <div class="card card--form" data-reveal>
        <?php render_inquiry_form(['id' => 'dopyt', 'source' => 'uvod']); ?>
      </div>
    </div>
  </div>
</section>

<?php page_end(); ?>
