<?php
require_once dirname(__DIR__) . '/inc/sections.php';
require_once dirname(__DIR__) . '/inc/cities.php';

$svc = $_GET['sluzba'] ?? '';
if (!in_array($svc, ['beton', 'pletivo', 'zahony', 'ine'], true)) { $svc = ''; }
$mesto = CITIES[$_GET['mesto'] ?? '']['name'] ?? '';

page_start([
    'title' => 'Kontakt a cenová ponuka | PlotStav Bytča',
    'description' => 'Kontaktujte PlotStav: telefón +421 944 090 354, +421 949 760 142, e-mail kontakt@plotstav.sk. Sídlo Štefániková 1404, Bytča. Nezáväzná cenová ponuka zdarma.',
    'path' => '/kontakt/',
    'crumbs' => ['Kontakt' => '/kontakt/'],
]);
?>
<section class="page-head page-head--dark">
  <div class="container">
    <nav class="crumbs" aria-label="Omrvinková navigácia"><a href="/">Domov</a><?= icon('chevron') ?><span>Kontakt</span></nav>
    <h1 class="page-title">Ozvite sa nám</h1>
    <p class="page-lead">Obhliadka a cenová ponuka zdarma.</p>
  </div>
</section>

<section class="section section--tight contact-sec">
  <div class="container">
    <ul class="contact-tiles" data-reveal aria-label="Kontaktné údaje">
      <li class="ct">
        <?= icon('phone') ?>
        <div><span class="ct-label">Zavolajte nám</span><a href="<?= e(tel(PHONE_1)) ?>"><?= e(PHONE_1) ?></a><a href="<?= e(tel(PHONE_2)) ?>"><?= e(PHONE_2) ?></a></div>
      </li>
      <li class="ct ct--wa">
        <?= icon('whatsapp') ?>
        <div><span class="ct-label">WhatsApp</span><a class="ct-stretch" href="<?= e(whatsapp_url()) ?>" target="_blank" rel="noopener">Napísať správu</a></div>
      </li>
      <li class="ct">
        <?= icon('mail') ?>
        <div><span class="ct-label">E-mail</span><a class="ct-stretch" href="mailto:<?= e(EMAIL) ?>"><?= e(EMAIL) ?></a></div>
      </li>
      <li class="ct">
        <?= icon('pin') ?>
        <div><span class="ct-label">Adresa</span><a class="ct-stretch" href="https://www.google.com/maps/search/?api=1&amp;query=<?= rawurlencode(STREET . ' ' . CITY) ?>" target="_blank" rel="noopener"><?= e(STREET) ?><br><?= e(ZIP . ' ' . CITY) ?></a></div>
      </li>
    </ul>

    <div class="contact-wrap">
      <div class="card card--form" id="dopyt-karta" data-reveal>
        <h2 class="h3">Nezáväzný dopyt</h2>
        <?php render_inquiry_form(['id' => 'dopyt', 'source' => 'kontakt', 'service' => $svc, 'place' => $mesto]); ?>
      </div>

      <aside class="contact-side" data-reveal>
        <div class="cs-callback">
          <h2 class="h4">Zavolajte mi späť</h2>
          <p class="cs-lead">Nechajte číslo a ozveme sa vám.</p>
          <?php render_callback_form('spat-kontakt'); ?>
        </div>

        <div class="cs-more">
          <p class="cs-area"><?= icon('check') ?>Žilinský a Trenčiansky kraj</p>
          <ul class="social">
            <li><a href="<?= e(FACEBOOK_URL) ?>" target="_blank" rel="noopener" aria-label="PlotStav na Facebooku"><?= icon('facebook') ?></a></li>
            <li><a href="<?= e(INSTAGRAM_URL) ?>" target="_blank" rel="noopener" aria-label="PlotStav na Instagrame"><?= icon('instagram') ?></a></li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</section>
<?php page_end(); ?>
