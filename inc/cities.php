<?php
declare(strict_types=1);

/** Lokality, v ktorých pôsobíme (slúžia pre stránky /lokality/<mesto>/). Vzdialenosti sú orientačné, od sídla v Bytči. */
const CITIES = [
    'bytca' => ['name' => 'Bytča', 'loc' => 'v Bytči', 'gen' => 'Bytče', 'region' => 'Žilinský kraj', 'dist' => 'naše sídlo',
        'note' => 'Bytča je naše sídlo, takže k vám prídeme na obhliadku najrýchlejšie a bez cestovného.'],
    'zilina' => ['name' => 'Žilina', 'loc' => 'v Žiline', 'gen' => 'Žiliny', 'region' => 'Žilinský kraj', 'dist' => 'cca 15 km od Bytče',
        'note' => 'V Žiline a okolí (Teplička, Budatín, Strážov, Bánová) sa ľudia najčastejšie pýtajú na odhlučnenie od cesty a na plné oplotenie rodinných domov.'],
    'kysucke-nove-mesto' => ['name' => 'Kysucké Nové Mesto', 'loc' => 'v Kysuckom Novom Meste', 'gen' => 'Kysuckého Nového Mesta', 'region' => 'Žilinský kraj', 'dist' => 'cca 25 km od Bytče',
        'note' => 'Na Kysuciach býva častejšie svahovitý pozemok, preto pri obhliadke riešime aj stupňovitú montáž a podhrabové dosky.'],
    'povazska-bystrica' => ['name' => 'Považská Bystrica', 'loc' => 'v Považskej Bystrici', 'gen' => 'Považskej Bystrice', 'region' => 'Trenčiansky kraj', 'dist' => 'cca 35 km od Bytče',
        'note' => 'Z Považskej Bystrice a okolia sa na nás obracajú majitelia domov aj firmy, ktorí chcú oplotiť pozemok rýchlo a bez zbytočných nákladov.'],
    'cadca' => ['name' => 'Čadca', 'loc' => 'v Čadci', 'gen' => 'Čadce', 'region' => 'Žilinský kraj', 'dist' => 'cca 40 km od Bytče',
        'note' => 'V Čadci a na Horných Kysuciach pomáhame s oplotením domov a záhrad.'],
    'martin' => ['name' => 'Martin', 'loc' => 'v Martine', 'gen' => 'Martina', 'region' => 'Žilinský kraj', 'dist' => 'cca 45 km od Bytče',
        'note' => 'Do Martina a okolia vyrážame na obhliadku po dohode, termín prispôsobíme vašej dostupnosti.'],
    'puchov' => ['name' => 'Púchov', 'loc' => 'v Púchove', 'gen' => 'Púchova', 'region' => 'Trenčiansky kraj', 'dist' => 'cca 50 km od Bytče',
        'note' => 'Pre Púchov a Považie pripravujeme ponuky betónových plotov aj pletív s montážou na kľúč.'],
    'trencin' => ['name' => 'Trenčín', 'loc' => 'v Trenčíne', 'gen' => 'Trenčína', 'region' => 'Trenčiansky kraj', 'dist' => 'cca 70 km od Bytče',
        'note' => 'V Trenčíne a okolí realizujeme zákazky podľa dohody. Pri väčších oploteniach sa vám oplatí domluviť termín vopred.'],
];

function city_or_404(string $slug): array
{
    if (!isset(CITIES[$slug])) {
        http_response_code(404);
        require dirname(__DIR__) . '/404.php';
        exit;
    }
    return CITIES[$slug];
}
