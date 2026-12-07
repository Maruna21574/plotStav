<?php
declare(strict_types=1);

/**
 * Sekcia „Aký plot sa k vám hodí?“ – tri otázky a odporúčanie.
 * Body: každá odpoveď pridáva body typom plota (beton | panel | rolovane); vyhrá najvyšší súčet.
 * Texty výsledkov aj bodovanie sa dajú upraviť tu.
 */
const QUIZ = [
    ['Čo je pre vás najdôležitejšie?', [
        ['Súkromie pred pohľadmi', ['beton' => 4]],
        ['Menej hluku od cesty', ['beton' => 5]],
        ['Vzdušnosť a svetlo', ['panel' => 3, 'rolovane' => 2]],
        ['Čo najnižšia cena', ['rolovane' => 4, 'panel' => 1]],
    ]],
    ['Kde bude plot stáť?', [
        ['Pri ulici alebo ceste', ['beton' => 2, 'panel' => 1]],
        ['Medzi susedmi', ['beton' => 1, 'panel' => 2]],
        ['Okolo záhrady či pozemku', ['rolovane' => 2, 'panel' => 1]],
    ]],
    ['Aký vzhľad sa vám páči?', [
        ['Pevný, so vzorom kameňa', ['beton' => 2]],
        ['Moderný a čistý', ['panel' => 2]],
        ['Jednoduchý a nenápadný', ['rolovane' => 2]],
    ]],
];

const QUIZ_RESULTS = [
    'beton' => ['title' => 'Betónový plot', 'img' => 'betonovy-plot-3', 'sluzba' => 'beton', 'typ' => 'beton',
        'text' => 'Plný plot z vibroliateho betónu od slovenského výrobcu.',
        'points' => ['Súkromie a odhlučnenie', 'Vzor štiepaný kameň, aj farebné prevedenie', 'Certifikovaný materiál s dlhou životnosťou']],
    'panel' => ['title' => '3D panelový plot', 'img' => 'img-0263-1', 'sluzba' => 'pletivo', 'typ' => 'pletivo',
        'text' => 'Pevné pogumované panely, ktoré vyzerajú moderne a neberú svetlo.',
        'points' => ['Pogumované, nielen striekané', 'Zelená, antracitová alebo zinková farba', 'Rýchla realizácia']],
    'rolovane' => ['title' => 'Rolované pletivo', 'img' => 'img-0148-1', 'sluzba' => 'pletivo', 'typ' => 'pletivo',
        'text' => 'Klasické a výhodné riešenie na oplotenie záhrady alebo väčšieho pozemku.',
        'points' => ['Priaznivá cena', 'Pogumované pletivo od slovenského výrobcu', 'Rýchla realizácia']],
];

function quiz_section(): void
{
    ?>
<section class="section quiz-sec" aria-labelledby="quiz-h" data-quiz hidden>
  <div class="container">
    <div class="quiz">
      <div class="quiz-intro">
        <h2 class="h2" id="quiz-h">Aký plot sa k vám hodí?</h2>
        <p>Odpovedzte na tri otázky a hneď uvidíte naše odporúčanie.</p>
      </div>

      <div class="quiz-card">
        <div class="quiz-progress" aria-hidden="true"><?php foreach (QUIZ as $q): ?><span data-quiz-dot></span><?php endforeach; ?></div>

<?php foreach (QUIZ as $i => [$question, $answers]): ?>
        <fieldset class="quiz-step" data-quiz-step<?= $i ? ' hidden' : '' ?>>
          <legend tabindex="-1"><small>Otázka <?= $i + 1 ?> z <?= count(QUIZ) ?></small><?= e($question) ?></legend>
          <div class="quiz-options">
<?php foreach ($answers as [$label, $score]): ?>
            <button type="button" class="quiz-option" data-score="<?= e(json_encode($score)) ?>"><?= e($label) ?><?= icon('arrow') ?></button>
<?php endforeach; ?>
          </div>
<?php if ($i): ?>
          <button type="button" class="quiz-back" data-quiz-back>Späť</button>
<?php endif; ?>
        </fieldset>
<?php endforeach; ?>

<?php foreach (QUIZ_RESULTS as $key => $r): ?>
        <div class="quiz-result" data-quiz-result="<?= e($key) ?>" hidden>
          <div class="quiz-photo"><?= pic($r['img'], $r['title'] . ' – realizácia PlotStav', ['sizes' => '(min-width: 900px) 22vw, 100vw']) ?></div>
          <div>
            <small>Odporúčame vám</small>
            <h3 tabindex="-1"><?= e($r['title']) ?></h3>
            <p><?= e($r['text']) ?></p>
            <ul>
<?php foreach ($r['points'] as $point): ?>
              <li><?= icon('check') ?><?= e($point) ?></li>
<?php endforeach; ?>
            </ul>
            <div class="quiz-actions">
              <a class="btn btn--primary" href="/kontakt/?sluzba=<?= e($r['sluzba']) ?>#dopyt">Chcem ponuku</a>
              <a class="btn btn--ghost" href="/konfigurator/?typ=<?= e($r['typ']) ?>"><?= icon('cube') ?>Pozrieť v 3D</a>
            </div>
            <button type="button" class="quiz-back" data-quiz-restart>Začať znova</button>
          </div>
        </div>
<?php endforeach; ?>
      </div>
    </div>
  </div>
</section>
<?php
}
