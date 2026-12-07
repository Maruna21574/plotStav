<?php
require_once dirname(__DIR__) . '/inc/city-page.php';

page_start([
    'title' => 'Kde pôsobíme – ploty Žilina, Trenčín, Čadca, Martin | PlotStav',
    'description' => 'PlotStav z Bytče stavia betónové ploty, pletivá a záhony v Žilinskom a Trenčianskom kraji: Žilina, Čadca, Martin, Považská Bystrica, Púchov, Trenčín a okolie.',
    'path' => '/lokality/',
    'crumbs' => ['Lokality' => '/lokality/'],
]);
?>
<section class="page-head">
  <div class="container">
    <nav class="crumbs" aria-label="Omrvinková navigácia"><a href="/">Domov</a><?= icon('chevron') ?><span>Lokality</span></nav>
    <h1 class="page-title">Kde pôsobíme</h1>
    <p class="page-lead">Sídlime v Bytči a stavíme ploty a záhony v Žilinskom a Trenčianskom kraji. Vyberte si mesto a zistite, čo vám tam vieme postaviť.</p>
  </div>
</section>
<section class="section section--tight">
  <div class="container">
    <ul class="city-grid">
<?php foreach (CITIES as $slug => $c): ?>
      <li><a class="city-card" href="/lokality/<?= e($slug) ?>/" data-reveal><?= icon('pin') ?><span><strong><?= e($c['name']) ?></strong><small><?= e($c['dist']) ?></small></span><?= icon('arrow') ?></a></li>
<?php endforeach; ?>
    </ul>
    <p class="muted center" style="margin-top:1.5rem">Nenašli ste svoje mesto? Pôsobíme aj v okolí, <a href="/kontakt/">napíšte nám</a>.</p>
  </div>
</section>
<?php page_end(); ?>
