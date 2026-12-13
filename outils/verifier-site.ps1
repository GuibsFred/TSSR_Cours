<#
  Contrôle qualité du site, en local ou sur GitHub (workflow .github/workflows/qualite.yml).
    .\outils\verifier-site.ps1
  Vérifie :
    1. aucune mention interdite (liste locale docs/motifs-interdits.txt, jamais publiée) ;
    2. liens internes (href / src) : chaque fichier visé existe ;
    3. chaque cours et tutoriel cité dans donnees.js a sa page (et son PDF pour les tutoriels) ;
    4. quiz des cours bien formés, et index QCM / fiches à jour par rapport aux cours ;
    5. fichiers à télécharger présents.
  Code de sortie 1 s'il reste une erreur (le workflow GitHub échoue alors).
#>
param([switch]$Strict)   # -Strict : un index pas à jour devient une erreur (utilisé sur GitHub)
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
$erreurs = [Collections.Generic.List[string]]::new()
$avert = [Collections.Generic.List[string]]::new()
$rel = { param($p) [IO.Path]::GetRelativePath($racine, $p) -replace '\\', '/' }
$exclus = '[\\/](\.git|node_modules|_publication|_A_COPIER|docs|labo)[\\/]|[\\/]_[^\\/]*\.html$'

# ---------- 1. Mentions interdites ----------
# La liste est dans docs/motifs-interdits.txt, fichier local jamais publié :
# sur GitHub elle est absente et ce contrôle est sauté (le dépôt ne contient aucun motif).
. (Join-Path $PSScriptRoot 'lire-motifs.ps1')
$motifs = Get-MotifsInterdits $racine
if ($motifs.Count) {
  $fichiers = Get-ChildItem $racine -Recurse -File -Include *.html, *.js, *.css, *.json, *.md, *.ps1, *.yml |
    Where-Object { $_.FullName -notmatch $exclus }
  foreach ($f in $fichiers) {
    foreach ($v in Find-MentionsInterdites ([IO.File]::ReadAllText($f.FullName)) $motifs) { $erreurs.Add("Mention interdite « $v » : $(& $rel $f.FullName)") }
  }
  "1. Mentions : $($fichiers.Count) fichiers lus"
} else { '1. Mentions : contrôle local uniquement (liste absente)' }
# ---------- 2. Liens internes ----------
$pages = Get-ChildItem $racine -Recurse -File -Filter *.html | Where-Object { $_.FullName -notmatch $exclus }
$nLiens = 0
foreach ($f in $pages) {
  # Le code JavaScript (<script>…</script>) est ignoré : il cite des balises comme du texte
  $t = [regex]::Replace([IO.File]::ReadAllText($f.FullName), '(?s)<script>.*?</script>', '')
  foreach ($m in [regex]::Matches($t, '(?:href|src)="([^"]+)"')) {
    $u = $m.Groups[1].Value
    if ($u -match '^(https?:|//|#|mailto:|tel:|data:|javascript:)' -or $u -match '\$\{|''\s*\+|\+\s*''') { continue }
    $chemin = ($u -split '[?#]')[0]
    if (-not $chemin) { continue }
    $nLiens++
    $cible = Join-Path $f.DirectoryName ([Uri]::UnescapeDataString($chemin))
    if (-not (Test-Path -LiteralPath $cible)) { $erreurs.Add("Lien cassé dans $(& $rel $f.FullName) : $u") }
  }
}
"2. Liens internes : $nLiens vérifiés dans $($pages.Count) pages"

# ---------- 3. Cours et tutoriels cités ----------
$donnees = [IO.File]::ReadAllText((Join-Path $racine 'assets/data/donnees.js'))
$nCours = 0
foreach ($m in [regex]::Matches($donnees, 'cours-chapitre\.html\?m=(\d+)&c=(\d+)')) {
  $nCours++
  $fic = 'cours/m{0:D2}-c{1:D2}.html' -f [int]$m.Groups[1].Value, [int]$m.Groups[2].Value
  if (-not (Test-Path (Join-Path $racine $fic))) { $erreurs.Add("Cours cité mais absent : $fic") }
}
$tutos = [regex]::Matches($donnees, "\{\s*id:\s*'([\w-]+)',\s*cat:") | ForEach-Object { $_.Groups[1].Value }
foreach ($id in $tutos) {
  if (-not (Test-Path (Join-Path $racine "cours/t-$id.html"))) { $erreurs.Add("Tutoriel sans page : cours/t-$id.html") }
  if (-not (Test-Path (Join-Path $racine "tutoriels/$id.pdf"))) { $erreurs.Add("Tutoriel sans PDF : tutoriels/$id.pdf") }
}
foreach ($f in Get-ChildItem (Join-Path $racine 'cours') -Filter 'm*-c*.html') {
  $t = [IO.File]::ReadAllText($f.FullName)
  if ($t -notmatch 'window\.COURS\s*=') { $erreurs.Add("Cours sans en-tête window.COURS : cours/$($f.Name)") }
  if ($t -notmatch 'class="recap"') { $avert.Add("Cours sans synthèse (fiche vide) : cours/$($f.Name)") }
  if ($t -notmatch 'quiz:\[') { $avert.Add("Cours sans quiz : cours/$($f.Name)") }
}
"3. Références : $nCours liens de cours, $(@($tutos).Count) tutoriels"

# ---------- 4. Quiz et index générés ----------
$index = 'assets/data/qcm.js', 'assets/data/fiches.js' | ForEach-Object { Join-Path $racine $_ }
$contenu = { param($p) if (-not (Test-Path $p)) { return '' }; $t = [IO.File]::ReadAllText($p); $t.Substring($t.IndexOf('{'), $t.LastIndexOf('}') - $t.IndexOf('{') + 1) | ConvertFrom-Json | ConvertTo-Json -Depth 8 -Compress }
$avant = $index | ForEach-Object { & $contenu $_ }
& (Join-Path $PSScriptRoot 'extraire-qcm.ps1') -WarningVariable wq 3>$null
& (Join-Path $PSScriptRoot 'extraire-fiches.ps1') | Out-Null
foreach ($w in $wq) { $erreurs.Add("Quiz : $w") }
$apres = $index | ForEach-Object { & $contenu $_ }
for ($i = 0; $i -lt $index.Count; $i++) {
  if ($avant[$i] -cne $apres[$i]) { ($Strict ? $erreurs : $avert).Add("$(& $rel $index[$i]) n'était pas à jour : régénéré (lancer outils/relier-cours.ps1 après chaque modification de cours).") }
}
# Cohérence de chaque question : réponses distinctes, explication présente
$q = [IO.File]::ReadAllText($index[0]); $q = $q.Substring($q.IndexOf('{'), $q.LastIndexOf('}') - $q.IndexOf('{') + 1) | ConvertFrom-Json -AsHashtable
$nQ = 0
foreach ($id in $q.Keys) {
  $k = 0
  foreach ($x in $q[$id]) {
    $k++; $nQ++
    $rep = @($x[1])
    if ((@($rep | Sort-Object -Unique -CaseSensitive)).Count -ne $rep.Count) { $erreurs.Add("Quiz $id, question $k : deux réponses identiques") }
    if (-not "$($x[3])".Trim()) { $avert.Add("Quiz $id, question $k : pas d'explication") }
  }
}
"4. Quiz : $nQ questions contrôlées"

# ---------- 5. Téléchargements ----------
foreach ($f in 'telechargements/tssr-outils.html', 'telechargements/tssr-aide-memoire.pdf') {
  if (-not (Test-Path (Join-Path $racine $f))) { $erreurs.Add("Fichier à télécharger absent : $f (lancer outils/construire-outils.ps1)") }
}
# Service worker : chaque fichier mis en cache doit exister
$swf = Join-Path $racine 'sw.js'
if (Test-Path $swf) {
  foreach ($m in [regex]::Matches([IO.File]::ReadAllText($swf), "^\s*'([^']+)',?$", 'Multiline')) {
    $u = $m.Groups[1].Value
    if ($u -ne './' -and -not (Test-Path (Join-Path $racine $u))) { $erreurs.Add("sw.js cite un fichier absent : $u (lancer outils/construire-hors-ligne.ps1)") }
  }
} else { $erreurs.Add('sw.js absent (lancer outils/construire-hors-ligne.ps1)') }
'5. Téléchargements et hors connexion contrôlés'

# ---------- Bilan ----------
''
foreach ($a in $avert) { Write-Warning $a }
if ($erreurs.Count) {
  foreach ($e in $erreurs) { Write-Host "ERREUR : $e" -ForegroundColor Red }
  Write-Host "`n$($erreurs.Count) erreur(s)." -ForegroundColor Red
  exit 1
}
Write-Host "Contrôle qualité : aucune erreur ($($avert.Count) avertissement(s))." -ForegroundColor Green
