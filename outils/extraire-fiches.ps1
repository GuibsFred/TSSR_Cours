<#
  Fiches de révision et glossaire : relit chaque cours (cours/mXX-cYY.html) et produit
  assets/data/fiches.js (window.TSSR_FICHES), lu par l'onglet « Fiches de révision ».
    - fiche d'un cours = sa synthèse (.recap : notion + explication) et ses encadrés « À retenir » ;
    - glossaire = les encadrés « Définition » (.box def) de tous les cours, par ordre alphabétique.
  À relancer après tout ajout ou modification de cours (relier-cours.ps1 le fait).
    .\outils\extraire-fiches.ps1
#>
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
$sortie = Join-Path $racine 'assets/data/fiches.js'

# Ne garde que les balises de mise en forme simples, sans attribut
function Get-HtmlPropre([string]$h) {
  $h = $h -replace '\s+', ' '
  $h = [regex]::Replace($h, '<(/?)([a-zA-Z0-9]+)[^>]*>', {
      param($m)
      $t = $m.Groups[2].Value.ToLower()
      if (@('b', 'strong', 'i', 'em', 'code', 'kbd') -contains $t) { "<$($m.Groups[1].Value)$t>" } else { '' }
    })
  return $h.Trim()
}
function Get-Texte([string]$h) { return ((Get-HtmlPropre $h) -replace '<[^>]+>', '').Trim() }
function Get-Cle([string]$t) {
  $t = $t.ToLowerInvariant().Normalize([Text.NormalizationForm]::FormD) -replace '\p{Mn}', ''
  $t = $t -replace "^(le |la |les |l'|l’|un |une )", ''
  return ($t -replace '[^a-z0-9 ]', '').Trim()
}

$cours = [ordered]@{}
$gloss = @{}
$nbRecap = 0; $nbRet = 0
foreach ($f in Get-ChildItem (Join-Path $racine 'cours') -Filter 'm*-c*.html' | Sort-Object Name) {
  if ($f.BaseName -notmatch '^m\d\d-c\d\d$') { continue }
  $id = $f.BaseName
  $h = Get-Content $f.FullName -Raw -Encoding UTF8

  # Synthèse : <div class="recap"><div><code>…</code><p>…</p></div>…
  $recap = @()
  $i = $h.IndexOf('class="recap"')
  if ($i -ge 0) {
    $fin = $h.IndexOf('</section>', $i); if ($fin -lt 0) { $fin = $h.Length }
    $bloc = $h.Substring($i, $fin - $i)
    $j = $bloc.IndexOf('<h3'); if ($j -gt 0) { $bloc = $bloc.Substring(0, $j) }
    foreach ($m in [regex]::Matches($bloc, '<div>\s*<code>([\s\S]*?)</code>\s*<p>([\s\S]*?)</p>\s*</div>')) {
      $recap += , @((Get-HtmlPropre $m.Groups[1].Value), (Get-HtmlPropre $m.Groups[2].Value))
    }
  }
  # Encadrés « À retenir »
  $ret = @()
  foreach ($m in [regex]::Matches($h, '<div class="box retiens">\s*<b>[^<]*</b>((?:(?!<div)[\s\S])*?)</div>')) {
    $ret += Get-HtmlPropre $m.Groups[1].Value
  }
  # Définitions : <div class="box def"><b>Terme</b>texte</div> ; si le titre est « Définition », le terme est le premier <b> du texte
  foreach ($m in [regex]::Matches($h, '<div class="box def">\s*<b>([\s\S]*?)</b>((?:(?!<div)[\s\S])*?)</div>')) {
    $titre = Get-Texte $m.Groups[1].Value
    $def = Get-HtmlPropre $m.Groups[2].Value
    if ($titre -match '^D[ée]finition') {
      $b = [regex]::Match($m.Groups[2].Value, '<b>([\s\S]*?)</b>')
      if (-not $b.Success) { continue }
      $titre = Get-Texte $b.Groups[1].Value
    }
    if (-not $titre -or -not $def) { continue }
    $titre = $titre.Substring(0, 1).ToUpper() + $titre.Substring(1)
    $cle = Get-Cle $titre
    if ($gloss.ContainsKey($cle)) {
      $g = $gloss[$cle]
      if ($g.ids -notcontains $id) { $g.ids += $id }
      if ($def.Length -gt $g.def.Length) { $g.def = $def }
    } else {
      $gloss[$cle] = @{ terme = $titre; def = $def; ids = @($id); cle = $cle }
    }
  }
  if ($recap.Count -or $ret.Count) {
    $cours[$id] = [ordered]@{ r = $recap; a = $ret }
    $nbRecap += $recap.Count; $nbRet += $ret.Count
  }
}

# Tri ordinal (identique sous Windows et Linux, pour que l'index généré soit le même partout)
$cles = [string[]]@($gloss.Keys); [Array]::Sort($cles, [StringComparer]::Ordinal)
$liste = @($cles | ForEach-Object { $g = $gloss[$_]; , @($g.terme, $g.def, $g.ids) })
$data = [ordered]@{ cours = $cours; glossaire = $liste }
$json = ($data | ConvertTo-Json -Depth 6 -Compress) -replace '</', '<\/'
$entete = '/* Fiches de révision et glossaire : générés par outils/extraire-fiches.ps1 depuis les cours. Ne pas modifier à la main. */'
[IO.File]::WriteAllText($sortie, "$entete`nwindow.TSSR_FICHES = $json;`n", (New-Object Text.UTF8Encoding $false))
"Fiches : $($cours.Count) cours · $nbRecap notions · $nbRet « À retenir » · glossaire : $($liste.Count) termes"
