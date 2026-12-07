<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

/** Podpísaný časový token (bez session) – ochrana proti botom. */
function form_token(): string
{
    $ts = (string)time();
    return $ts . '.' . hash_hmac('sha256', $ts, FORM_SECRET);
}

function form_token_valid(string $token): bool
{
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2 || !ctype_digit($parts[0])) {
        return false;
    }
    if (!hash_equals(hash_hmac('sha256', $parts[0], FORM_SECRET), $parts[1])) {
        return false;
    }
    $age = time() - (int)$parts[0];
    return $age >= FORM_MIN_SECONDS && $age < 86400 * 2;
}

/**
 * Vykreslí dopytový formulár.
 * $o: id, source (odkiaľ prišiel dopyt), service (predvolená služba), config (bool – formulár nesie konfiguráciu z 3D konfigurátora),
 *     title, lead, compact
 */
function render_inquiry_form(array $o = []): void
{
    $id = $o['id'] ?? 'dopyt';
    $source = $o['source'] ?? 'web';
    $service = $o['service'] ?? '';
    $withConfig = $o['config'] ?? false;
    $services = [
        'beton'   => 'Betónový plot',
        'pletivo' => '2D / 3D pletivo',
        'zahony'  => 'Betónový záhon',
        'ine'     => 'Niečo iné / neviem',
    ];
    ?>
<form class="form" id="<?= e($id) ?>" action="/odoslat.php" method="post" enctype="multipart/form-data" data-inquiry-form novalidate>
  <input type="hidden" name="token" value="<?= e(form_token()) ?>">
  <input type="hidden" name="source" value="<?= e($source) ?>">
<?php if ($withConfig): ?>
  <input type="hidden" name="config" value="" data-config-field>
<?php endif; ?>
  <div class="form-hp" aria-hidden="true">
    <label>Nechajte prázdne<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
  </div>

  <div class="form-grid">
    <div class="field">
      <label for="<?= e($id) ?>-name">Meno *</label>
      <input id="<?= e($id) ?>-name" name="name" type="text" autocomplete="name" required maxlength="120" placeholder="Ján Novák">
    </div>
    <div class="field">
      <label for="<?= e($id) ?>-phone">Telefón *</label>
      <input id="<?= e($id) ?>-phone" name="phone" type="tel" autocomplete="tel" required maxlength="40" placeholder="+421 9xx xxx xxx" inputmode="tel">
    </div>
    <div class="field">
      <label for="<?= e($id) ?>-email">E-mail</label>
      <input id="<?= e($id) ?>-email" name="email" type="email" autocomplete="email" maxlength="160" placeholder="jan@priklad.sk">
    </div>
    <div class="field">
      <label for="<?= e($id) ?>-place">Obec</label>
      <input id="<?= e($id) ?>-place" name="place" type="text" maxlength="120" value="<?= e((string)($o['place'] ?? '')) ?>" placeholder="napr. Bytča" autocomplete="address-level2">
    </div>
<?php if (!$withConfig): ?>
    <fieldset class="field field--full pills">
      <legend>Čo vás zaujíma?</legend>
      <div class="pill-row">
<?php foreach ($services as $k => $label): ?>
        <label class="pill"><input type="radio" name="service" value="<?= e($k) ?>"<?= $service === $k ? ' checked' : '' ?>><span><?= e($label) ?></span></label>
<?php endforeach; ?>
      </div>
    </fieldset>
<?php endif; ?>
    <div class="field field--full">
      <label for="<?= e($id) ?>-msg">Správa</label>
      <textarea id="<?= e($id) ?>-msg" name="message" rows="4" maxlength="3000" placeholder="Dĺžka, výška, termín… čokoľvek, čo nám pomôže"></textarea>
    </div>
    <div class="field field--full">
      <span class="field-label" id="<?= e($id) ?>-photos-l">Fotky miesta <span class="opt">(nepovinné)</span></span>
      <div class="file-pick">
        <input id="<?= e($id) ?>-photos" class="file-input" name="photos[]" type="file" accept="image/*" multiple data-photos aria-labelledby="<?= e($id) ?>-photos-l">
        <label class="file-btn" for="<?= e($id) ?>-photos"><?= icon('plus') ?>Vybrať fotky</label>
        <span class="file-status" data-photo-status>Zatiaľ žiadne fotky</span>
      </div>
      <small class="field-hint">Max. 3 fotky miesta – ponuka bude presnejšia.</small>
      <ul class="photo-prev" data-photo-prev aria-live="polite"></ul>
    </div>
  </div>

  <label class="check">
    <input type="checkbox" name="consent" value="1" required>
    <span>Súhlasím so spracovaním osobných údajov. <a href="/ochrana-udajov/" target="_blank">Viac</a></span>
  </label>

  <div class="form-actions">
    <button class="btn btn--primary btn--lg" type="submit"><span>Odoslať dopyt</span><?= icon('arrow') ?></button>
    <p class="form-note"><?= icon('shield') ?>Zdarma a nezáväzne</p>
  </div>
  <p class="form-status" role="status" aria-live="polite" data-form-status></p>
</form>
<?php
}


/** Krátky formulár „Zavolajte mi späť“ (len telefón). */
function render_callback_form(string $id = 'spat'): void
{
    ?>
<form class="form form--callback" id="<?= e($id) ?>" action="/odoslat.php" method="post" data-inquiry-form data-callback novalidate>
  <input type="hidden" name="token" value="<?= e(form_token()) ?>">
  <input type="hidden" name="source" value="spatny-hovor">
  <div class="form-hp" aria-hidden="true">
    <label>Nechajte prázdne<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
  </div>
  <div class="callback-row">
    <div class="field">
      <label for="<?= e($id) ?>-phone">Telefón *</label>
      <input id="<?= e($id) ?>-phone" name="phone" type="tel" autocomplete="tel" required maxlength="40" placeholder="+421 9xx xxx xxx" inputmode="tel">
    </div>
    <div class="field">
      <label for="<?= e($id) ?>-name">Meno</label>
      <input id="<?= e($id) ?>-name" name="name" type="text" autocomplete="name" maxlength="120" placeholder="Nepovinné">
    </div>
    <button class="btn btn--primary" type="submit"><span>Zavolajte mi</span><?= icon('phone') ?></button>
  </div>
  <label class="check check--small">
    <input type="checkbox" name="consent" value="1" required>
    <span>Súhlasím so spracovaním osobných údajov na účely spätného hovoru. <a href="/ochrana-udajov/" target="_blank">Viac</a></span>
  </label>
  <p class="form-status" role="status" aria-live="polite" data-form-status></p>
</form>
<?php
}
