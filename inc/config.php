<?php
/**
 * Konfigurácia webu PlotStav.
 * Pred nasadením na hosting skontrolujte MAIL_TO a MAIL_FROM.
 */

const SITE_NAME   = 'PlotStav';
const SITE_URL    = 'https://plotstav.sk';   // bez lomky na konci (používa sa pre canonical, OG a sitemap)
const SITE_LOCALE = 'sk_SK';
const SHARE_HOSTS = ['plotstav.sk', 'plotstav.clicki.sk']; // domény, z ktorých sa berie OG obrázok

// Kontakty
const PHONE_1      = '+421 944 090 354';
const PHONE_2      = '+421 949 760 142';
const EMAIL        = 'kontakt@plotstav.sk';
const ADDRESS      = 'Štefániková 1404, 014 01 Bytča';
const STREET       = 'Štefániková 1404';
const CITY         = 'Bytča';
const ZIP          = '01401';
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=100088880512346';
const INSTAGRAM_URL = 'https://www.instagram.com/plotstav/';

// Odosielanie formulárov
const MAIL_TO   = 'kontakt@plotstav.sk';   // kam chodia dopyty
const MAIL_FROM = 'web@plotstav.sk';       // odosielateľ – musí patriť k doméne webu (SPF/DKIM na Websupporte)
// Tajný kľúč na podpisovanie tokenov formulára je v inc/secret.php (nie je v gite).
// Ak súbor chýba (napr. po nasadení z gitu), vytvorí sa s novým náhodným kľúčom.
if (!is_file(__DIR__ . '/secret.php')) {
    @file_put_contents(__DIR__ . '/secret.php', "<?php
const FORM_SECRET = '" . bin2hex(random_bytes(32)) . "';
", LOCK_EX);
}
if (is_file(__DIR__ . '/secret.php')) {
    require_once __DIR__ . '/secret.php';
} else {
    define('FORM_SECRET', hash('sha256', __DIR__ . php_uname() . filemtime(__FILE__))); // núdzovo, ak sa nedá zapisovať
}
const FORM_MIN_SECONDS = 3;     // formulár odoslaný rýchlejšie ako za 3 s = bot
const FORM_MAX_PER_HOUR = 6;    // limit odoslaní z jednej IP za hodinu

// Verzia assetov (cache busting) – ak je true, použije sa filemtime
const ASSET_VERSIONING = true;

// Navigácia (poradie v hlavnom menu)
const NAV = [
    ['href' => '/betonove-ploty/',  'label' => 'Betónové ploty'],
    ['href' => '/2d-a-3d-pletiva/', 'label' => 'Pletivá'],
    ['href' => '/zahony/',          'label' => 'Záhony'],
    ['href' => '/galeria/',         'label' => 'Galéria'],
    ['href' => '/konfigurator/',    'label' => '3D konfigurátor', 'accent' => true],
    ['href' => '/kontakt/',         'label' => 'Kontakt'],
];
