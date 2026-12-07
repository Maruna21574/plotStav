<?php
http_response_code(404);
require_once __DIR__ . '/inc/sections.php';

page_start([
    'title' => 'Stránka sa nenašla | PlotStav',
    'description' => 'Hľadaná stránka neexistuje.',
    'path' => '/404/',
    'noindex' => true,
]);
?>
<section class="section">
  <div class="container container--narrow center">
    <p class="big-404">404</p>
    <h1 class="h2">Táto stránka sa nenašla</h1>
    <p class="lead">Možno ste klikli na starý odkaz. Vráťte sa na úvod alebo si pozrite našu ponuku.</p>
    <p class="hero-cta" style="justify-content:center">
      <a class="btn btn--primary btn--lg" href="/">Na úvodnú stránku</a>
      <a class="btn btn--ghost btn--lg" href="/galeria/">Galéria realizácií</a>
    </p>
  </div>
</section>
<?php page_end(); ?>
