# TSSR.lab — lit la liste locale des mentions interdites (docs/motifs-interdits.txt).
# Ce fichier n'est jamais publié : sur GitHub, la liste est vide et le contrôle est sauté.
# Format : une expression régulière par ligne ; « casse: » en tête = sensible à la casse.
function Get-MotifsInterdits([string]$Racine) {
  $f = Join-Path $Racine 'docs/motifs-interdits.txt'
  if (-not (Test-Path $f)) { return @() }
  @(Get-Content $f -Encoding utf8 | Where-Object { $_.Trim() -and $_ -notmatch '^\s*#' } | ForEach-Object {
    if ($_ -like 'casse:*') { [regex]::new($_.Substring(6)) } else { [regex]::new($_, 'IgnoreCase') }
  })
}
function Find-MentionsInterdites([string]$Texte, $Motifs) {
  foreach ($r in $Motifs) { foreach ($m in $r.Matches($Texte)) { $m.Value } }
}
