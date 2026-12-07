<?php
declare(strict_types=1);

/**
 * Sekcia „Plot sa postaví pred vašimi očami“.
 * 3D scénu kreslí assets/js/build3d.js, krok sa mení podľa scrollovania (assets/js/main.js).
 * Bez WebGL alebo JavaScriptu zostane namiesto nej fotka.
 */
const BUILD_STEPS = [
    ['Obhliadka a trasa', 'Prídeme na miesto, poradíme s výberom, pripravíme cenovú ponuku a vytýčime trasu. Obhliadka aj nacenenie sú zdarma.'],
    ['Stĺpiky', 'Stĺpiky osadíme presne do roviny a vo výške, na ktorej sa dohodneme.'],
    ['Betónové dosky', 'Do drážok stĺpikov zasúvame dosky jednu po druhej, až po zvolenú výšku.'],
    ['Brána a hotovo', 'Doplníme bránu a plot odovzdáme. Na prácu aj materiál dávame záruku.'],
];

function build_section(): void
{
    ?>
<section class="build" data-build data-src="<?= e(asset('/assets/js/build3d.js')) ?>" aria-labelledby="build-h">
  <div class="build-stick">
    <div class="build-scene">
      <?= pic('betonovy-plot-9', 'Betónový plot s antracitovou bránou', ['sizes' => '100vw']) ?>
      <canvas data-build-canvas role="img" aria-label="3D ukážka stavby betónového plota: vytýčenie trasy, stĺpiky, dosky a brána"></canvas>
    </div>

    <div class="container build-ui">
      <header class="build-head">
        <h2 class="h2" id="build-h">Plot sa postaví pred vašimi očami</h2>
      </header>

      <ol class="build-steps">
<?php foreach (BUILD_STEPS as $i => [$title, $text]): ?>
        <li data-build-step>
          <span class="build-bar" aria-hidden="true"><span></span></span>
          <h3><span><?= sprintf('%02d', $i + 1) ?></span><?= e($title) ?></h3>
          <p><?= e($text) ?></p>
        </li>
<?php endforeach; ?>
      </ol>
    </div>
  </div>
</section>
<?php
}
