<#
  Journal TSSR : collecte quotidienne des flux RSS de sites informatiques reconnus.
  Produit assets/data/journal.js (window.TSSR_JOURNAL), lu par l'accueil et journal.html.
  Lancé chaque matin par .github/workflows/journal.yml ; peut aussi se lancer à la main :
    pwsh ./outils/journal-rss.ps1
  Pour chaque article : titre, résumé publié par le site, source, date et lien vers l'article.
#>
param(
  [int]$Jours = 10,          # ancienneté maximale d'un article
  [int]$ParCategorie = 6,    # nombre d'articles gardés par catégorie
  [int]$ParSource = 2        # au plus N articles d'une même source par catégorie
)
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
$sortie = Join-Path $racine 'assets/data/journal.js'

# Flux suivis. cat : catégorie imposée ; '' = classement par mots-clés
$flux = @(
  @{ src = 'CERT-FR';               url = 'https://cert.cyber.gouv.fr/alerte/feed/'; cat = 'Cybersécurité' }
  @{ src = 'ZATAZ';                 url = 'https://www.zataz.com/feed/';            cat = 'Cybersécurité' }
  @{ src = 'LinuxFr.org';           url = 'https://linuxfr.org/news.atom';          cat = '' }
  @{ src = 'Debian';                url = 'https://www.debian.org/News/news';       cat = 'Linux' }
  @{ src = 'ESX Virtualization';    url = 'https://vladan.fr/feed/';                cat = 'Virtualisation' }
  @{ src = 'IT-Connect';            url = 'https://www.it-connect.fr/feed/';        cat = '' }
  @{ src = 'Le Monde Informatique'; url = 'https://www.lemondeinformatique.fr/flux-rss/thematique/toutes-les-actualites/rss.xml'; cat = '' }
  @{ src = 'LeMagIT';               url = 'https://www.lemagit.fr/rss/ContentSyndication.xml'; cat = '' }
  @{ src = 'ZDNet';                 url = 'https://www.zdnet.fr/feeds/rss/actualites/'; cat = '' }
  @{ src = 'Next';                  url = 'https://next.ink/feed/';                 cat = '' }
)

# Classement par mots-clés (titre + résumé), dans cet ordre
$regles = [ordered]@{
  'Virtualisation' = '\b(vmware|vsphere|esxi|vcenter|proxmox|hyper-v|virtualis\w*|machine virtuelle|kvm|xcp-ng|nutanix|conteneur\w*|docker|kubernetes)\b'
  'Linux'          = '\b(linux|debian|ubuntu|red hat|rhel|fedora|almalinux|rocky linux|noyau|kernel|systemd|gnome|kde|bash)\b'
  'Windows'        = '\b(windows|microsoft|active directory|exchange|powershell|intune|entra|patch tuesday|office 365|microsoft 365|azure)\b'
  'Cybersécurité'  = '\b(faille\w*|vuln[ée]rabilit\w*|cve-\d|ran[cç]ongiciel\w*|ransomware|cyberattaque\w*|malware|logiciel malveillant|phishing|hame[cç]onnage|piratage|fuite de donn[ée]es|zero-day|anssi|cert-fr)\b'
}

$mois = 'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'
$moisLong = 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
$inv = [Globalization.CultureInfo]::InvariantCulture

function Read-Date([string]$s) {
  if (-not $s) { return $null }
  $s = $s.Trim()
  $d = [DateTimeOffset]::MinValue
  if ([DateTimeOffset]::TryParse($s, $inv, [Globalization.DateTimeStyles]::AssumeUniversal, [ref]$d)) { return $d }
  # RFC 822 : « Thu, 11 Dec 2026 08:00:00 +0100 » ou « … GMT »
  $t = ($s -replace '^\w{3},\s*', '') -replace '\s+(GMT|UT|UTC)$', ' +0000'
  $t = $t -replace '([+-]\d{2})(\d{2})$', '$1:$2'
  foreach ($f in 'd MMM yyyy HH:mm:ss zzz', 'dd MMM yyyy HH:mm:ss zzz', 'd MMM yyyy HH:mm zzz') {
    if ([DateTimeOffset]::TryParseExact($t, $f, $inv, 0, [ref]$d)) { return $d }
  }
  return $null
}

function Get-Texte([string]$html, [int]$max = 280) {
  if (-not $html) { return '' }
  $t = $html -replace '(?s)<(script|style)[^>]*>.*?</\1>', ' '
  $t = $t -replace '<[^>]+>', ' '
  $t = [Net.WebUtility]::HtmlDecode($t)
  $t = ($t -replace '\s+', ' ').Trim()
  $t = $t -replace '\s*(L.article|The post) .{0,160} (est apparu en premier sur|appeared first on) .*$', ''
  $t = $t -replace '\s*(Lire la suite|Read more|\[…\]|\[\.\.\.\]|…)\s*$', ''
  if ($t.Length -gt $max) {
    $c = $t.Substring(0, $max)
    $i = $c.LastIndexOf(' ')
    if ($i -gt $max * 0.6) { $c = $c.Substring(0, $i) }
    $t = $c.TrimEnd(' ', ',', ';', ':') + '…'
  }
  return $t
}

function Get-Noeud($n, [string[]]$noms) {
  foreach ($nom in $noms) {
    $x = $n.SelectSingleNode("*[local-name()='$nom']")
    if ($x) { return $x }
  }
  return $null
}

$articles = New-Object System.Collections.Generic.List[object]
$limite = [DateTimeOffset]::UtcNow.AddDays(-$Jours)

foreach ($f in $flux) {
  try {
    $r = Invoke-WebRequest -Uri $f.url -TimeoutSec 25 -UserAgent 'Mozilla/5.0 (Journal TSSR ; veille RSS quotidienne)' -MaximumRedirection 3
    $brut = if ($r.Content -is [byte[]]) { [Text.Encoding]::UTF8.GetString($r.Content) } else { [string]$r.Content }
    $brut = $brut -replace '^[^<]+', ''
    $xml = New-Object Xml.XmlDocument
    $xml.XmlResolver = $null
    $xml.LoadXml($brut)
    $items = $xml.SelectNodes("//*[local-name()='item' or local-name()='entry']")
    $n = 0
    foreach ($it in $items) {
      $titre = Get-Texte ((Get-Noeud $it 'title').InnerText) 200
      $lienN = Get-Noeud $it 'link'
      $lien = if ($lienN -and $lienN.GetAttribute('href')) { $lienN.GetAttribute('href') } elseif ($lienN) { $lienN.InnerText.Trim() } else { '' }
      if (-not $titre -or $lien -notmatch '^https://') { continue }
      $resN = Get-Noeud $it 'description', 'summary', 'content', 'encoded'
      $resume = Get-Texte ($(if ($resN) { $resN.InnerText } else { '' }))
      $dateN = Get-Noeud $it 'pubDate', 'published', 'updated', 'date'
      $date = Read-Date ($(if ($dateN) { $dateN.InnerText } else { '' }))
      if (-not $date -or $date -lt $limite -or $date -gt [DateTimeOffset]::UtcNow.AddDays(1)) { continue }
      $cat = $f.cat
      if (-not $cat) {
        $texte = "$titre $resume".ToLowerInvariant()
        foreach ($k in $regles.Keys) {
          # Cybersécurité : le mot-clé doit figurer dans le titre (sinon trop de faux positifs)
          $cible = if ($k -eq 'Cybersécurité') { $titre.ToLowerInvariant() } else { $texte }
          if ($cible -match $regles[$k]) { $cat = $k; break }
        }
        if (-not $cat -and $f.defaut) { $cat = $f.defaut }
      }
      if (-not $cat) { continue }
      $articles.Add([pscustomobject]@{ cat = $cat; titre = $titre; resume = $resume; source = $f.src; url = $lien; d = $date; fixe = [bool]$f.cat })
      $n++
    }
    Write-Host ("{0,-24} {1,3} article(s) retenu(s)" -f $f.src, $n)
  } catch {
    Write-Warning ("{0} : flux indisponible ({1})" -f $f.src, $_.Exception.Message)
  }
}

# Dédoublonnage (même lien ou même titre), puis les plus récents par catégorie
$vus = @{}
$uniques = foreach ($a in ($articles | Sort-Object d -Descending)) {
  $cle1 = $a.url.ToLowerInvariant(); $cle2 = ($a.titre.ToLowerInvariant() -replace '\W', '')
  if ($vus[$cle1] -or $vus[$cle2]) { continue }
  $vus[$cle1] = 1; $vus[$cle2] = 1; $a
}
$ordre = 'Cybersécurité', 'Linux', 'Windows', 'Virtualisation'
$choix = foreach ($c in $ordre) {
  # d'abord les sources spécialisées de la catégorie (CERT-FR, ZATAZ…), puis les généralistes
  $parSrc = @{}
  $liste = @($uniques | Where-Object { $_.cat -eq $c -and $_.fixe }) + @($uniques | Where-Object { $_.cat -eq $c -and -not $_.fixe })
  $liste | Where-Object { $parSrc[$_.source] = 1 + [int]$parSrc[$_.source]; $parSrc[$_.source] -le $ParSource } |
    Select-Object -First $ParCategorie | Sort-Object d -Descending
}

if (@($choix).Count -lt 4) {
  Write-Warning "Moins de 4 articles collectés : journal.js n'est pas modifié."
  exit 0
}

$paris = [TimeZoneInfo]::FindSystemTimeZoneById($(if ($IsWindows) { 'Romance Standard Time' } else { 'Europe/Paris' }))
$fmt = { param($d) $l = [TimeZoneInfo]::ConvertTime($d, $paris); '{0} {1} {2}' -f $l.Day, $mois[$l.Month - 1], $l.Year }
$now = [TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow, $paris)
$data = [ordered]@{
  maj      = '{0} {1} {2}' -f $now.Day, $moisLong[$now.Month - 1], $now.Year
  articles = @($choix | ForEach-Object { [ordered]@{ cat = $_.cat; titre = $_.titre; resume = $_.resume; source = $_.source; date = (& $fmt $_.d); url = $_.url } })
}
$json = ($data | ConvertTo-Json -Depth 5 -Compress).Replace('<', '<')
$js = "/* Journal TSSR : fichier généré chaque matin par outils/journal-rss.ps1 (tâche GitHub). Ne pas modifier à la main. */`nwindow.TSSR_JOURNAL = $json;`n"
[IO.File]::WriteAllText($sortie, $js, (New-Object Text.UTF8Encoding $false))
Write-Host ("journal.js : {0} articles ({1})" -f $data.articles.Count, (($ordre | ForEach-Object { $c = $_; "$c " + @($choix | Where-Object cat -eq $c).Count }) -join ', '))
