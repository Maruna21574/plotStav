<?php
declare(strict_types=1);

/**
 * Dvojice fotiek „pred“ a „po“. Súbory nahrajte do assets/img/ (webp, max ~1440 px, rovnaký pomer strán).
 * Kým je zoznam prázdny, sekcia sa na webe nezobrazí.
 *
 * Formát: ['before' => 'nazov-pred', 'after' => 'nazov-po', 'caption' => 'Betónový plot, Žilina'],
 */
const BEFORE_AFTER = [
    // ['before' => 'plot-pred', 'after' => 'plot-po', 'caption' => 'Betónový plot, Bytča'],
];

function before_after_section(): void
{
    $dir = dirname(__DIR__) . '/assets/img/';
    $pairs = array_values(array_filter(BEFORE_AFTER, fn($p) => is_file($dir . $p['before'] . '.webp') && is_file($dir . $p['after'] . '.webp')));
    if (!$pairs) { return; }
    ?>
<section class="section section--light">
  <div class="container">
    <header class="section-head center" data-reveal>
      <h2 class="h2">Pred a po</h2>
      <p class="lead">Potiahnite posuvník a porovnajte stav pred a po realizácii.</p>
    </header>
    <div class="ba-grid">
<?php foreach ($pairs as $p):
    $size = @getimagesize($dir . $p['after'] . '.webp') ?: [1200, 800];
    ?>
      <figure class="ba" data-ba data-reveal>
        <div class="ba-stage" style="aspect-ratio: <?= (int)$size[0] ?> / <?= (int)$size[1] ?>">
          <img src="<?= e(asset('/assets/img/' . $p['after'] . '.webp')) ?>" alt="<?= e($p['caption']) ?> – po realizácii" loading="lazy" decoding="async">
          <img class="ba-before" src="<?= e(asset('/assets/img/' . $p['before'] . '.webp')) ?>" alt="<?= e($p['caption']) ?> – pred realizáciou" loading="lazy" decoding="async">
          <span class="ba-tag ba-tag--b">Pred</span><span class="ba-tag ba-tag--a">Po</span>
          <span class="ba-handle" aria-hidden="true"></span>
          <input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Porovnanie pred a po: <?= e($p['caption']) ?>">
        </div>
        <figcaption><?= e($p['caption']) ?></figcaption>
      </figure>
<?php endforeach; ?>
    </div>
  </div>
</section>
<?php
}
