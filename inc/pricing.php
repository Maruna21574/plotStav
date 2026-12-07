<?php
declare(strict_types=1);

/**
 * Orientačný cenový odhad (kalkulačka) a číselný pás.
 *
 * !!! Ceny nižšie sú UKÁŽKOVÉ – pred spustením ich nahraďte vlastnými orientačnými cenami
 * (eur za bežný meter, od – do) a nastavte PRICING_DEMO na false. Kým je PRICING_DEMO true,
 * pri kalkulačke sa zobrazí štítok „Ukážkové ceny“. Ak kalkulačku nechcete, vyprázdnite PRICING.
 */
const PRICING_DEMO = false;

const PRICING = [
    'beton'   => ['label' => 'Betónový plot',    'sluzba' => 'beton',   'min' => 55, 'max' => 85],
    'pletivo' => ['label' => '2D / 3D pletivo',  'sluzba' => 'pletivo', 'min' => 20, 'max' => 35],
    'zahony'  => ['label' => 'Betónový záhon',   'sluzba' => 'zahony',  'min' => 90, 'max' => 140],
];

/**
 * Číselný pás. Čísla musia byť pravdivé. Pridajte vlastné (napr. počet realizácií),
 * ['n' => 250, 'suffix' => '+', 'label' => 'postavených plotov'].
 */
const STATS = [
    ['n' => 10, 'suffix' => '+', 'label' => 'rokov skúseností s oplotením'],
    ['n' => 8,  'suffix' => '',  'label' => 'miest, kde pravidelne staviame'],
    ['n' => 3,  'suffix' => '',  'label' => 'typy plotov a záhonov'],
    ['n' => 0,  'suffix' => ' €', 'label' => 'za obhliadku a nacenenie'],
];

function stats_band(): void
{
    if (!STATS) { return; }
    ?>
<section class="stats" aria-label="PlotStav v číslach">
  <div class="container">
    <ul class="stats-grid">
<?php foreach (STATS as $s): ?>
      <li data-reveal>
        <span class="stat-n"><span data-count="<?= (int)$s['n'] ?>"><?= (int)$s['n'] ?></span><?= e($s['suffix'] ?? '') ?></span>
        <span class="stat-l"><?= e($s['label']) ?></span>
      </li>
<?php endforeach; ?>
    </ul>
  </div>
</section>
<?php
}

/** Cenový orientátor. $typ = predvolený typ (beton | pletivo | zahony), prázdny = prvý. */
function price_estimator(string $typ = ''): void
{
    if (!PRICING) { return; }
    if (!isset(PRICING[$typ])) { $typ = (string)array_key_first(PRICING); }
    ?>
<section class="section section--tight" aria-labelledby="pe-h">
  <div class="container">
    <div class="pe" data-estimator data-reveal>
      <div class="pe-copy">
        <h2 class="h2" id="pe-h">Koľko to zhruba bude stáť?</h2>
        <p class="lead">Zvoľte typ a dĺžku a hneď uvidíte orientačné rozpätie ceny. Presnú ponuku pripravíme po obhliadke zdarma.</p>
<?php if (PRICING_DEMO): ?>
        <span class="rv-demo">Ukážkové ceny – nastavte v inc/pricing.php</span>
<?php endif; ?>
      </div>
      <div class="pe-box">
        <div class="field">
          <label for="pe-typ">Typ</label>
          <select id="pe-typ" data-pe-typ>
<?php foreach (PRICING as $k => $p): ?>
            <option value="<?= e($k) ?>" data-min="<?= (int)$p['min'] ?>" data-max="<?= (int)$p['max'] ?>" data-sluzba="<?= e($p['sluzba']) ?>"<?= $k === $typ ? ' selected' : '' ?>><?= e($p['label']) ?></option>
<?php endforeach; ?>
          </select>
        </div>
        <div class="field">
          <label for="pe-len">Dĺžka: <strong data-pe-len-out>20</strong> m</label>
          <input id="pe-len" type="range" min="5" max="150" step="1" value="20" data-pe-len>
        </div>
        <div class="pe-result" aria-live="polite">
          <span class="pe-lab">Orientačne</span>
          <span class="pe-price" data-pe-price>–</span>
          <small>Konečná cena závisí od terénu, výšky, farby a príslušenstva.</small>
        </div>
        <a class="btn btn--primary btn--lg btn--block" data-pe-cta href="/kontakt/#dopyt">Chcem presnú ponuku<?= icon('arrow') ?></a>
      </div>
    </div>
  </div>
</section>
<?php
}
