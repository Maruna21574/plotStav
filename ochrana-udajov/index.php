<?php
require_once dirname(__DIR__) . '/inc/sections.php';

page_start([
    'title' => 'Ochrana osobných údajov | PlotStav',
    'description' => 'Informácie o spracovaní osobných údajov na webe plotstav.sk.',
    'path' => '/ochrana-udajov/',
    'crumbs' => ['Ochrana osobných údajov' => '/ochrana-udajov/'],
    'noindex' => false,
]);
?>
<section class="page-head">
  <div class="container">
    <nav class="crumbs" aria-label="Omrvinková navigácia"><a href="/">Domov</a><?= icon('chevron') ?><span>Ochrana osobných údajov</span></nav>
    <h1 class="page-title">Ochrana osobných údajov</h1>
  </div>
</section>
<section class="section section--tight">
  <div class="container container--narrow prose">
    <h2>Prevádzkovateľ</h2>
    <p>Prevádzkovateľom osobných údajov je PlotStav, <?= e(ADDRESS) ?>, e-mail <a href="mailto:<?= e(EMAIL) ?>"><?= e(EMAIL) ?></a>, tel. <?= e(PHONE_1) ?>.</p>
    <p class="muted">Pozn.: doplňte obchodné meno, IČO a DIČ prevádzkovateľa podľa registrácie.</p>

    <h2>Aké údaje spracúvame</h2>
    <p>Ak nám pošlete dopyt cez formulár alebo 3D konfigurátor, spracúvame údaje, ktoré uvediete: meno, telefón, e-mail (nepovinný), obec, text správy a parametre navrhnutého plotu.</p>

    <h2>Účel a právny základ</h2>
    <p>Údaje použijeme výlučne na vybavenie vášho dopytu – kontaktovanie, obhliadku a prípravu cenovej ponuky. Právnym základom je váš súhlas a opatrenia pred uzavretím zmluvy na vašu žiadosť.</p>

    <h2>Doba uchovávania</h2>
    <p>Údaje uchovávame po dobu nevyhnutnú na vybavenie dopytu a ďalšiu komunikáciu, najdlhšie však po dobu, ktorú vyžadujú právne predpisy. Súhlas môžete kedykoľvek odvolať.</p>

    <h2>Vaše práva</h2>
    <p>Máte právo na prístup k údajom, ich opravu, vymazanie, obmedzenie spracúvania, prenosnosť a právo namietať. Svoje práva môžete uplatniť e-mailom na <a href="mailto:<?= e(EMAIL) ?>"><?= e(EMAIL) ?></a>. Máte tiež právo podať sťažnosť Úradu na ochranu osobných údajov SR.</p>

    <h2>Cookies a sledovanie</h2>
    <p>Web nepoužíva analytické ani reklamné cookies a nenačítava externé služby tretích strán (fonty, mapy ani skripty sú hosťované priamo na tomto webe). Preto nie je potrebná cookie lišta.</p>

    <h2>Sociálne siete</h2>
    <p>Odkazy na Facebook a Instagram vedú na externé stránky. Pri ich otvorení sa uplatňujú zásady týchto služieb.</p>
  </div>
</section>
<?php page_end(); ?>
