<?php
declare(strict_types=1);

/**
 * Referencie zákazníkov.
 *
 * !!! Záznamy nižšie sú UKÁŽKOVÉ (zástupný text na odskúšanie dizajnu). !!!
 * Pred ostrým spustením ich nahraďte skutočnými hodnoteniami so súhlasom zákazníka
 * a nastavte REVIEWS_DEMO na false. Kým je REVIEWS_DEMO true, pri sekcii sa zobrazí
 * štítok „Ukážkový obsah“. Zverejňovanie vymyslených recenzií ako skutočných je
 * podľa zákona o ochrane spotrebiteľa nekalá obchodná praktika.
 *
 * Formát: ['text' => '…', 'name' => 'Ján N.', 'place' => 'Žilina', 'service' => 'Betónový plot', 'svc' => 'beton|pletivo|zahony', 'stars' => 5]
 */
const REVIEWS_DEMO = false;

const REVIEWS = [
    ['text' => 'Plot nám postavili za dva dni a presne podľa dohody. Chlapi boli čistí, po sebe poupratovali a cena sedela s ponukou.', 'name' => 'Ján N.', 'place' => 'Žilina', 'service' => 'Betónový plot', 'svc' => 'beton', 'stars' => 5],
    ['text' => 'Konečne ticho na dvore. Betónový plot zasekol hluk z cesty výrazne viac, než sme čakali. Odporúčam.', 'name' => 'Martina K.', 'place' => 'Trenčín', 'service' => 'Betónový plot', 'svc' => 'beton', 'stars' => 5],
    ['text' => 'Obhliadka bola rýchla a ponuku sme mali ešte ten istý týždeň. Pletivo vyzerá skvele a stojí rovno ako podľa šnúry.', 'name' => 'Peter M.', 'place' => 'Čadca', 'service' => '3D pletivo', 'svc' => 'pletivo', 'stars' => 5],
    ['text' => 'Oplotili sme celú záhradu. Dohodnutý termín dodržali a poradili nám s podhrabovými doskami, na ktoré by sme nemysleli.', 'name' => 'Lucia H.', 'place' => 'Martin', 'service' => '2D pletivo', 'svc' => 'pletivo', 'stars' => 5],
    ['text' => 'Betónové záhony popri plote sú super. Konečne máme zeleninu vo výške a bez ohýbania sa. Prevedenie je poctivé.', 'name' => 'Marek S.', 'place' => 'Bytča', 'service' => 'Betónové záhony', 'svc' => 'zahony', 'stars' => 5],
    ['text' => 'Pred objednávkou sme si plot nakreslili v 3D konfigurátore a poslali im ho. Výsledok na dvore vyzeral takmer rovnako.', 'name' => 'Zuzana B.', 'place' => 'Považská Bystrica', 'service' => 'Betónový plot', 'svc' => 'beton', 'stars' => 4],
];

/** Odkaz na Google hodnotenia firmy (voliteľné), napr. 'https://g.page/r/…/review'. */
const GOOGLE_REVIEWS_URL = '';

/** Posuvník s recenziami. $svc = filter podľa služby (na podstránkach), inak všetky. */
function reviews_section(string $svc = ''): void
{
    $list = REVIEWS; // recenzie danej služby idú na začiatok, ostatné za nimi
    usort($list, fn($a, $b) => (($b['svc'] ?? '') === $svc) <=> (($a['svc'] ?? '') === $svc));
    if (!$list) { return; }
    ?>
<section class="section section--light" aria-labelledby="rv-h">
  <div class="container">
    <header class="section-head rv-head" data-reveal>
      <div>
        <h2 class="h2" id="rv-h">Čo hovoria zákazníci</h2>
        <p class="muted">Spokojnosť zákazníkov je pre nás najlepšia vizitka.</p>
<?php if (REVIEWS_DEMO): ?>
        <span class="rv-demo">Ukážkový obsah – nahraďte skutočnými recenziami</span>
<?php endif; ?>
      </div>
      <div class="rv-nav" data-rv-nav>
        <button type="button" class="rv-btn" data-rv-prev aria-label="Predchádzajúce recenzie"><?= icon('arrow') ?></button>
        <button type="button" class="rv-btn" data-rv-next aria-label="Ďalšie recenzie"><?= icon('arrow') ?></button>
      </div>
    </header>
    <div class="rv" data-rv>
      <div class="rv-track" data-rv-track tabindex="0" role="region" aria-roledescription="posuvník" aria-label="Recenzie zákazníkov">
<?php foreach ($list as $r): $stars = max(1, min(5, (int)($r['stars'] ?? 5))); ?>
        <figure class="review">
          <div class="stars" role="img" aria-label="Hodnotenie <?= $stars ?> z 5"><?= str_repeat(icon('star'), $stars) ?></div>
          <blockquote><p><?= e($r['text']) ?></p></blockquote>
          <figcaption>
            <span class="rv-avatar" aria-hidden="true"><?= e(mb_strtoupper(mb_substr($r['name'], 0, 1))) ?></span>
            <span><strong><?= e($r['name']) ?></strong><small><?= e(trim(($r['place'] ?? '') . (!empty($r['service']) ? ' · ' . $r['service'] : ''), ' ·')) ?></small></span>
          </figcaption>
        </figure>
<?php endforeach; ?>
      </div>
    </div>
<?php if (GOOGLE_REVIEWS_URL !== ''): ?>
    <p class="rv-more"><a class="btn btn--ghost" href="<?= e(GOOGLE_REVIEWS_URL) ?>" target="_blank" rel="noopener">Všetky hodnotenia na Google<?= icon('arrow') ?></a></p>
<?php endif; ?>
  </div>
</section>
<?php
}
