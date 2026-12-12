<#
  Index des QCM : relit le quiz de chaque cours (window.COURS.quiz dans cours/mXX-cYY.html)
  et produit assets/data/qcm.js (window.TSSR_QCM), lu par l'onglet QCM.
  À relancer après tout ajout ou modification de cours (relier-cours.ps1 le fait).
    .\outils\extraire-qcm.ps1
  Format d'une question : [énoncé, [réponses], index de la bonne réponse, explication]
#>
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
$sortie = Join-Path $racine 'assets/data/qcm.js'

# Convertit un tableau JavaScript (chaînes entre apostrophes, nombres, crochets) en JSON
function ConvertTo-JsonTexte([string]$js) {
  $sb = New-Object Text.StringBuilder
  $i = 0; $n = $js.Length
  while ($i -lt $n) {
    $c = $js[$i]
    if ($c -eq "'" -or $c -eq '"') {
      $q = $c; $i++; $str = New-Object Text.StringBuilder
      while ($i -lt $n -and $js[$i] -ne $q) {
        if ($js[$i] -eq '\' -and $i + 1 -lt $n) {
          $e = $js[$i + 1]
          switch -CaseSensitive ($e) { 'n' { [void]$str.Append("`n") } 't' { [void]$str.Append("`t") } default { [void]$str.Append($e) } }
          $i += 2; continue
        }
        [void]$str.Append($js[$i]); $i++
      }
      $i++
      [void]$sb.Append((ConvertTo-Json $str.ToString() -Compress))
      continue
    }
    [void]$sb.Append($c); $i++
  }
  # virgules finales tolérées en JS, pas en JSON
  return ($sb.ToString() -replace ',(\s*[\]\}])', '$1')
}

$qcm = [ordered]@{}
$total = 0; $erreurs = 0
foreach ($f in Get-ChildItem (Join-Path $racine 'cours') -Filter 'm*-c*.html' | Sort-Object Name) {
  $src = [IO.File]::ReadAllText($f.FullName)
  $d = $src.IndexOf('quiz:[')
  if ($d -lt 0) { continue }
  $fin = $src.IndexOf('}</script>', $d)
  $bloc = $src.Substring($d + 5, $fin - $d - 5).Trim()
  try {
    $liste = ConvertTo-JsonTexte $bloc | ConvertFrom-Json -NoEnumerate
    $ok = @($liste | Where-Object { $_.Count -ge 3 -and $_[1].Count -ge 2 -and [int]$_[2] -lt $_[1].Count })
    if ($ok.Count -ne @($liste).Count) { Write-Warning "$($f.BaseName) : $(@($liste).Count - $ok.Count) question(s) mal formée(s) ignorée(s)"; $erreurs++ }
    $qcm[$f.BaseName] = @($ok | ForEach-Object { , @($_[0], @($_[1]), [int]$_[2], $(if ($_.Count -gt 3) { $_[3] } else { '' })) })
    $total += $ok.Count
  } catch {
    Write-Warning "$($f.BaseName) : quiz illisible ($($_.Exception.Message))"; $erreurs++
  }
}

$json = ($qcm | ConvertTo-Json -Depth 6 -Compress).Replace('<', '<')
$js = "/* Index des QCM : généré par outils/extraire-qcm.ps1 depuis les cours. Ne pas modifier à la main. */`nwindow.TSSR_QCM = $json;`n"
[IO.File]::WriteAllText($sortie, $js, (New-Object Text.UTF8Encoding $false))
Write-Host ("QCM : {0} cours, {1} questions{2}" -f $qcm.Count, $total, $(if ($erreurs) { " ($erreurs avertissement(s))" } else { '' }))
