<?php
require_once dirname(__DIR__) . '/inc/sections.php';

$cats = ['all' => 'Všetko', 'beton' => 'Betónové ploty', 'pletivo' => 'Pletivá', 'zahony' => 'Záhony'];
$items = gallery();
$counts = ['all' => count($items)];
foreach ($items as $g) { $counts[$g['c']] = ($counts[$g['c']] ?? 0) + 1; }
$active = $_GET['kat'] ?? 'all';
if (!isset($cats[$active])) { $active = 'all'; }

page_start([
    'title' => 'Galéria realizácií – betónové ploty, pletivá, záhony | PlotStav',
    'description' => 'Fotogaléria našich realizácií: betónové ploty, 2D a 3D pletivové ploty a betónové záhony. Pozrite si, ako vyzerá práca PlotStav.',
    'path' => '/galeria/',
    'crumbs' => ['Galéria' => '/galeria/'],
]);
?>
<section class="page-head">
  <div class="container">
    <nav class="crumbs" aria-label="Omrvinková navigácia"><a href="/">Domov</a><?= icon('chevron') ?><span>Galéria</span></nav>
    <h1 class="page-title">Galéria našich realizácií</h1>
    <p class="page-lead">Skutočné ploty a záhony od PlotStav. Kliknutím na fotku ju zväčšíte.</p>
    <div class="filters" role="group" aria-label="Filter galérie" data-filters>
      <?php foreach ($cats as $k => $label): ?>
        <a class="filter<?= $k === $active ? ' is-active' : '' ?>" href="/galeria/<?= $k === 'all' ? '' : '?kat=' . e($k) ?>" data-filter="<?= e($k) ?>" <?= $k === $active ? 'aria-current="true"' : '' ?>><?= e($label) ?> <span><?= (int)($counts[$k] ?? 0) ?></span></a>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="container">
    <div class="masonry" data-lightbox data-gallery>
      <?php foreach ($items as $i => $g):
          $hidden = ($active !== 'all' && $g['c'] !== $active);
          ?>
        <a class="masonry-item" href="<?= e(asset('/assets/img/' . $g['f'] . '.webp')) ?>" data-cat="<?= e($g['c']) ?>" data-alt="<?= e($g['alt']) ?>"<?= $hidden ? ' hidden' : '' ?>>
          <?= pic($g['f'], $g['alt'], ['sizes' => '(min-width: 1100px) 25vw, (min-width: 700px) 33vw, 50vw', 'eager' => $i < 4 && !$hidden]) ?>
        </a>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<?php cta_band('beton'); page_end(); ?>
