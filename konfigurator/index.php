<?php
require_once dirname(__DIR__) . '/inc/sections.php';

$typ = $_GET['typ'] ?? 'beton';
if (!in_array($typ, ['beton', 'pletivo', 'zahony'], true)) { $typ = 'beton'; }
$only = !empty($_GET['only']); // konfigurátor zamknutý na jednu službu (zo stránky služby)
$tabs = [
    'beton'   => ['wall', 'Betónový plot'],
    'pletivo' => ['fence', '2D / 3D pletivo'],
    'zahony'  => ['leaf', 'Betónový záhon'],
];

$importmap = '<script type="importmap">{"imports":{"three":"' . asset('/assets/js/vendor/three.module.js') . '"}}</script>'
    . '<link rel="modulepreload" href="' . e(asset('/assets/js/vendor/three.module.js')) . '">';

page_start([
    'title' => '3D konfigurátor plotov a záhonov | Navrhnite si plot online | PlotStav',
    'description' => 'Navrhnite si betónový plot, 2D/3D pletivo alebo betónový záhon v 3D. Zvoľte dĺžku, výšku, farbu a príslušenstvo, plot si otočte a návrh nám pošlite na nacenenie zdarma.',
    'path' => '/konfigurator/',
    'crumbs' => ['3D konfigurátor' => '/konfigurator/'],
    'body' => 'page-cfg',
    'head' => $importmap,
]);
?>
<section class="page-head page-head--cfg">
  <div class="container">
    <nav class="crumbs" aria-label="Omrvinková navigácia"><a href="/">Domov</a><?= icon('chevron') ?><span>3D konfigurátor</span></nav>
    <h1 class="page-title">3D konfigurátor plotov a záhonov</h1>
    <p class="page-lead">Vyskladajte si plot alebo záhon, otočte ho a porovnajte s postavou človeka. Hotový návrh nám pošlete a my vám ho zdarma nacenime.</p>
  </div>
</section>

<section class="cfg" data-configurator data-initial="<?= e($typ) ?>">
  <div class="container">
    <div class="cfg-tabs" role="tablist" aria-label="Typ konfigurácie" data-tabs>
<?php foreach ($tabs as $k => [$ic, $label]): if ($only && $k !== $typ) { continue; } ?>
      <button class="cfg-tab" role="tab" type="button" data-type="<?= e($k) ?>"><?= icon($ic) ?><span><?= e($label) ?></span></button>
<?php endforeach; ?>
<?php if ($only): ?>
      <a class="cfg-all" href="/konfigurator/?typ=<?= e($typ) ?>">Ukázať všetky typy</a>
<?php endif; ?>
    </div>

    <div class="cfg-layout">
      <div class="cfg-stage" data-stage>
        <canvas class="cfg-canvas" data-canvas aria-label="3D náhľad konfigurácie. Ťahaním otáčate, kolieskom približujete." role="img"></canvas>
        <div class="cfg-loading" data-loading><span class="spinner"></span><span>Načítavam 3D scénu…</span></div>
        <div class="cfg-fallback" data-fallback hidden>
          <?= icon('cube') ?>
          <p>3D náhľad sa vo vašom prehliadači nepodarilo spustiť. Konfiguráciu môžete aj tak vyplniť a odoslať.</p>
        </div>
        <div class="cfg-toolbar">
          <button type="button" class="tool" data-act="rotate" aria-pressed="false" title="Automatické otáčanie"><?= icon('rotate') ?><span>Otáčať</span></button>
          <button type="button" class="tool" data-act="top" title="Pohľad zhora"><?= icon('cube') ?><span>Zhora</span></button>
          <button type="button" class="tool" data-act="reset" title="Pôvodný pohľad"><?= icon('arrow') ?><span>Spredu</span></button>
          <button type="button" class="tool is-on" data-act="person" aria-pressed="true" title="Zobraziť postavu pre mierku"><?= icon('hand') ?><span>Postava</span></button>
          <button type="button" class="tool is-on" data-act="house" aria-pressed="true" title="Zobraziť dom a okolie"><?= icon('home') ?><span>Dom</span></button>
          <button type="button" class="tool is-on" data-act="dims" aria-pressed="true" title="Zobraziť rozmery"><?= icon('ruler') ?><span>Rozmery</span></button>
          <button type="button" class="tool" data-act="shot" title="Stiahnuť obrázok návrhu"><?= icon('download') ?><span>Obrázok</span></button>
        </div>
        <p class="cfg-hint"><span>Ťahaním otáčate</span><span>Koliesko / štipnutie priblíži</span></p>
      </div>

      <aside class="cfg-panel" aria-label="Nastavenia konfigurácie">
        <div class="cfg-controls" data-controls></div>
        <div class="cfg-summary" data-summary aria-live="polite"></div>
        <a class="btn btn--primary btn--lg btn--block" href="#cfg-dopyt" data-to-inquiry>Chcem cenovú ponuku<?= icon('arrow') ?></a>
        <p class="cfg-fine">Vizualizácia je orientačná. Presné rozmery, farby a cenu určíme po obhliadke – zdarma.</p>
      </aside>
    </div>
  </div>
</section>

<section class="section" id="cfg-dopyt">
  <div class="container">
    <div class="cta-split">
      <div class="cta-copy" data-reveal>
        <h2 class="h2">Pošlite nám svoj návrh</h2>
        <p class="lead">Navrhnutú konfiguráciu pripojíme k dopytu. Ozveme sa, spresníme detaily a pripravíme nezáväznú cenovú ponuku.</p>
        <div class="cfg-recap" data-recap></div>
      </div>
      <div class="card card--form" data-reveal>
        <?php render_inquiry_form(['id' => 'cfg-form', 'source' => '3d-konfigurator', 'config' => true]); ?>
      </div>
    </div>
  </div>
</section>

<section class="section section--light">
  <div class="container container--narrow">
    <header class="section-head center" data-reveal>
      <h2 class="h2">Konfigurátor v troch krokoch</h2>
    </header>
    <ol class="steps steps--compact">
      <li data-reveal><span class="step-n">1</span><h3>Vyberte typ</h3><p>Betónový plot, pletivo alebo betónový záhon.</p></li>
      <li data-reveal><span class="step-n">2</span><h3>Nastavte parametre</h3><p>Dĺžku, výšku, farbu a príslušenstvo meníte a plot vidíte okamžite.</p></li>
      <li data-reveal><span class="step-n">3</span><h3>Odošlite návrh</h3><p>Návrh vám zdarma nacenime a dohodneme obhliadku.</p></li>
    </ol>
  </div>
</section>

<?php
// 3D knižnica (~700 kB) sa načíta až po vykreslení stránky, aby text a menu naskočili okamžite
page_end(['scripts' => '<script type="module">const go = () => import(' . json_encode(asset('/assets/js/configurator.js')) . ');'
    . ' "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 200);</script>']);
?>
