const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REPO='GuibsFred/TSSR_Cours', DATA='data/custom.json';
const completeModuleCatalog=[{"title":"Microsoft 365 — Outils collaboratifs","kind":"cours","file":"content/01-microsoft-365--outils-collaboratifs.md","category":"01 — Microsoft 365 — Outils collaboratifs"},{"title":"Bases des réseaux","kind":"cours","file":"content/02-bases-des-r-seaux.md","category":"02 — Bases des réseaux"},{"title":"Systèmes clients Microsoft (1/2)","kind":"cours","file":"content/03-syst-mes-clients-microsoft-1-2.md","category":"03 — Systèmes clients Microsoft (1/2)"},{"title":"Systèmes clients Microsoft (2/2)","kind":"cours","file":"content/04-syst-mes-clients-microsoft-2-2.md","category":"04 — Systèmes clients Microsoft (2/2)"},{"title":"Utilisation d’une distribution GNU/Linux","kind":"cours","file":"content/05-utilisation-d-une-distribution-gnu-linux.md","category":"05 — Utilisation d’une distribution GNU/Linux"},{"title":"Administration GNU/Linux (1/2)","kind":"cours","file":"content/06-administration-gnu-linux-1-2.md","category":"06 — Administration GNU/Linux (1/2)"},{"title":"Administration GNU/Linux (2/2)","kind":"cours","file":"content/07-administration-gnu-linux-2-2.md","category":"07 — Administration GNU/Linux (2/2)"},{"title":"Mise en situation — Systèmes clients","kind":"cours","file":"content/08-mise-en-situation--syst-mes-clients.md","category":"08 — Mise en situation — Systèmes clients"},{"title":"ITIL et gestion de parc (1/2)","kind":"cours","file":"content/09-itil-et-gestion-de-parc-1-2.md","category":"09 — ITIL et gestion de parc (1/2)"},{"title":"ITIL et gestion de parc (2/2)","kind":"cours","file":"content/10-itil-et-gestion-de-parc-2-2.md","category":"10 — ITIL et gestion de parc (2/2)"},{"title":"Infrastructures réseaux (1/2)","kind":"cours","file":"content/11-infrastructures-r-seaux-1-2.md","category":"11 — Infrastructures réseaux (1/2)"},{"title":"Infrastructures réseaux (2/2)","kind":"cours","file":"content/12-infrastructures-r-seaux-2-2.md","category":"12 — Infrastructures réseaux (2/2)"},{"title":"Services réseau Microsoft (1/2)","kind":"cours","file":"content/13-services-r-seau-microsoft-1-2.md","category":"13 — Services réseau Microsoft (1/2)"},{"title":"Services réseau Microsoft (2/2)","kind":"cours","file":"content/14-services-r-seau-microsoft-2-2.md","category":"14 — Services réseau Microsoft (2/2)"},{"title":"Services réseau Linux","kind":"cours","file":"content/15-services-r-seau-linux.md","category":"15 — Services réseau Linux"},{"title":"Mise en situation — Services réseau","kind":"cours","file":"content/16-mise-en-situation--services-r-seau.md","category":"16 — Mise en situation — Services réseau"},{"title":"Initiation au scripting Bash","kind":"cours","file":"content/17-initiation-au-scripting-bash.md","category":"17 — Initiation au scripting Bash"},{"title":"Initiation à PowerShell","kind":"cours","file":"content/18-initiation--powershell.md","category":"18 — Initiation à PowerShell"},{"title":"Virtualisation de serveurs","kind":"cours","file":"content/19-virtualisation-de-serveurs.md","category":"19 — Virtualisation de serveurs"},{"title":"Messagerie Cloud","kind":"cours","file":"content/20-messagerie-cloud.md","category":"20 — Messagerie Cloud"},{"title":"Sauvegarde et restauration","kind":"cours","file":"content/21-sauvegarde-et-restauration.md","category":"21 — Sauvegarde et restauration"},{"title":"Réseau et sécurité (1/2)","kind":"cours","file":"content/22-r-seau-et-s-curit--1-2.md","category":"22 — Réseau et sécurité (1/2)"},{"title":"Réseau et sécurité (2/2)","kind":"cours","file":"content/23-r-seau-et-s-curit--2-2.md","category":"23 — Réseau et sécurité (2/2)"},{"title":"Services transverses Microsoft — RDS/WDS","kind":"cours","file":"content/24-services-transverses-microsoft--rds-wds.md","category":"24 — Services transverses Microsoft — RDS/WDS"},{"title":"Stage en entreprise","kind":"cours","file":"content/25-stage-en-entreprise.md","category":"25 — Stage en entreprise"}];
let builtInCommands=Array.isArray(window.TSSR_COMMANDES_INTEGREES)?window.TSSR_COMMANDES_INTEGREES:[],catalog=[],custom={pages:[],quizzes:[],commands:[]},token='',sha='',section='accueil',current=null,editing=false,dirty=false;
// V61 : les commandes d'administration ne sont disponibles qu'après vérification du jeton GitHub.
let tssrAdminVerified=false;
const tssrAdminActions='[data-edit],[data-delete],[data-manage-course],[data-hide-course],[data-manage-module],[data-gold-module],[data-remove-module],[data-edit-quiz],[data-delete-quiz],[data-revision-edit],[data-edit-cheat],[data-delete-cheat],[data-edit-command],[data-delete-command],[data-edit-note],[data-remove-note],#newPage,#newBtn,#createModule,#restoreCourses,#addChapter,#newQuiz,#newCommand,#importCommands,#newCheat,#v54AddNote,#newCommand,#exportCommands';
function tssrSetAdmin(enabled){tssrAdminVerified=Boolean(enabled);document.body.classList.toggle('tssr-admin',tssrAdminVerified);const btn=document.querySelector('#connectBtn');if(btn){btn.textContent=tssrAdminVerified?'✓ GitHub connecté':'⚙ Connexion GitHub';btn.title=tssrAdminVerified?'Administration activée — cliquer pour se déconnecter':'Connexion nécessaire pour modifier le site';}render();}
// Capture : empêche aussi les commandes lancées par un clic artificiel ou un élément masqué.
document.addEventListener('click',e=>{if(!tssrAdminVerified&&e.target.closest(tssrAdminActions)){e.preventDefault();e.stopImmediatePropagation();toast('Connecte-toi à GitHub pour modifier le site.');}},true);
const labels={accueil:['⌂','Accueil'],cours:['▤','Cours'],tutoriels:['▤','Tutoriels techniques'],tp:['🛠','Outils & Utilitaires TSSR'],fiches:['✦','Fiches de révision'],quiz:['✓','QCM interactifs'],commandes:['⌘','Commandes'],cheats:['▧','Cheatsheets'],journal:['☕','Le Journal TSSR'],homelab:['▣','Homelab']};
const V57_ICON={accueil:'⌂',cours:'▤',tp:'⚒',fiches:'✦',quiz:'✓',commandes:'⌘',cheats:'▧',carnet:'▣',journal:'☕',homelab:'▣'};
const v57Read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||fallback}catch(e){return fallback}};
const v57Save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const v57Usage=()=>v57Read('tssr-v57-note-usage',{});
const v57SortedNotes=notes=>{const u=v57Usage();return [...notes].sort((a,b)=>(u[b.cmd]||0)-(u[a.cmd]||0))};
const v57Bookmarks=()=>v57Read('tssr-v57-bookmarks',[]);
const v57SafeUrl=url=>/^https:\/\/[^\s]+$/i.test(String(url||''))?String(url):'#';
const v57Icons={'Sécurité':'🛡️','Cybersécurité':'🔐','Infrastructures':'🖥️','Linux':'🐧','Réseaux':'🌐','Microsoft':'🪟','Windows':'🪟','Cloud':'☁️'};
const v57NewsIcon=n=>{const t=(n.title||'')+' '+(n.category||'');const f=/Windows|Microsoft|Active Directory/i.test(t)?'windows':/Linux|Debian|Ubuntu/i.test(t)?'linux':/sécurité|MFA|cyber/i.test(t)?'security':/USB|NAS|stockage|chargeur/i.test(t)?'backup':/réseau|RDMA|routeur/i.test(t)?'network':'monitor';return `<img src="assets/icon3d-${f}.png" alt="">`};
const v58CleanSummary=n=>{
 let summary=String(n.summary||'').trim();
 // Suppression uniquement des phrases automatiques ajoutées par notre collecteur.
 summary=summary.replace(/\s*(?:Le post|L’article|L'article) .{0,300}? a été publié sur [^.\n]+\.?\s*$/iu,'').trim();
 return summary||'Résumé indisponible pour cette publication. Consulte la source originale.';
};
const v57NewsCard=(n,compact=false)=>`<article class="v57-article ${compact?'compact':''}"><div class="v57-news-icon">${v57NewsIcon(n)}</div><div class="v57-news-body"><small>${esc(n.category||'Actualités')} · ${esc(n.source||'')} · ${esc(n.date||'')}</small><h3>${esc(n.title)}</h3>${compact?'':`<p>${esc(v58CleanSummary(n))}</p>`}<div class="v57-article-actions"><a href="${esc(v57SafeUrl(n.url))}" target="_blank" rel="noopener noreferrer" data-news-open="1">Lire la source ↗</a><button type="button" class="v57-save-news" data-news-save="${esc(n.url)}" title="Sauvegarder cet article">${v57Bookmarks().some(b=>b.url===n.url)?'★ Enregistré':'☆ Sauvegarder'}</button></div></div></article>`;
const v57NewsCount=async()=>{const el=document.querySelector('#v54-reads');if(!el)return;try{const cfg=window.TSSR_SCORE_CONFIG;if(!cfg?.url||!cfg?.anonKey)throw Error('config');const r=await fetch(cfg.url+'/rest/v1/tssr_journal_counter?id=eq.1&select=reads',{headers:{apikey:cfg.anonKey,Authorization:'Bearer '+cfg.anonKey}});if(!r.ok)throw Error('table');const a=await r.json();if(a.length)el.textContent=Number(a[0].reads).toLocaleString('fr-FR');else throw Error('empty')}catch(e){el.textContent='—';el.title='Compteur partagé indisponible : vérifier Supabase';}};
// V58 : une consultation par navigateur et par tranche de 30 minutes.
// Le compteur public est stocké dans Supabase ; aucune valeur locale ne remplace le total partagé.
const v58TrackJournalVisit=async()=>{
 const key='tssr-v58-journal-last-visit',windowMs=30*60*1000;
 try{
  const last=Number(localStorage.getItem(key)||0);
  if(last&&Date.now()-last<windowMs)return;
  const cfg=window.TSSR_SCORE_CONFIG;
  if(!cfg?.url||!cfg?.anonKey)return;
  // Evite les doubles requêtes lors du rendu et du changement de hash.
  if(v58TrackJournalVisit.pending)return;
  v58TrackJournalVisit.pending=true;
  const response=await fetch(cfg.url+'/rest/v1/rpc/tssr_increment_journal_reads',{
   method:'POST',headers:{apikey:cfg.anonKey,Authorization:'Bearer '+cfg.anonKey,'Content-Type':'application/json'},body:'{}'
  });
  if(!response.ok)throw Error('Compteur journal HTTP '+response.status);
  localStorage.setItem(key,String(Date.now()));
  v57NewsCount();
 }catch(err){console.warn('Compteur Journal TSSR :',err)}
 finally{v58TrackJournalVisit.pending=false}
};
const toast=s=>{let t=$('#toast');t.textContent=s;t.style.display='block';setTimeout(()=>t.style.display='none',4500)};
const storageKey='tssr-clean-v76';
const oldStorageKey='viking-tssr-draft-v3';
let revisionModule='',quizFilter='all';
function updateHomeClock(){const d=new Date(),opts={weekday:'long',day:'numeric',month:'long',year:'numeric'};const date=document.querySelector('#liveDate'),time=document.querySelector('#liveClock');if(date)date.textContent='▣ '+d.toLocaleDateString('fr-FR',opts);if(time)time.textContent='◷ '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});}
setInterval(updateHomeClock,15000);
let activeFolder='',commandEnvironment='',commandCategory='',commandLetter='';
const folderParts=x=>String(x||'').split('/').map(v=>v.trim()).filter(Boolean);
const folderMatches=(p,path)=>!path||folderParts(p.category).join(' / ').toLowerCase().startsWith(path.toLowerCase());
const folderIcon='📁';
const chapterSeeds=[{"id": "chapter:01:01", "kind": "cours", "title": "Découverte de l’environnement Microsoft 365", "category": "01 — Microsoft 365 — Outils collaboratifs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:01:02", "kind": "cours", "title": "Installation et paramétrage de Microsoft 365", "category": "01 — Microsoft 365 — Outils collaboratifs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:01:03", "kind": "cours", "title": "Bases de Word", "category": "01 — Microsoft 365 — Outils collaboratifs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:01:04", "kind": "cours", "title": "Bases d’Excel", "category": "01 — Microsoft 365 — Outils collaboratifs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:01:05", "kind": "cours", "title": "Utilisation et dépannage d’Outlook", "category": "01 — Microsoft 365 — Outils collaboratifs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:01:06", "kind": "cours", "title": "Utilisation de Teams", "category": "01 — Microsoft 365 — Outils collaboratifs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:01:07", "kind": "cours", "title": "Utilisation de OneDrive", "category": "01 — Microsoft 365 — Outils collaboratifs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:02:01", "kind": "cours", "title": "Le modèle OSI", "category": "02 — Bases des réseaux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:02:02", "kind": "cours", "title": "Les unités informatiques", "category": "02 — Bases des réseaux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:02:03", "kind": "cours", "title": "L’adressage IP", "category": "02 — Bases des réseaux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:02:04", "kind": "cours", "title": "La communication", "category": "02 — Bases des réseaux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:02:05", "kind": "cours", "title": "Les premières commandes", "category": "02 — Bases des réseaux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:01", "kind": "cours", "title": "Présentation du matériel et initiation à VMware Workstation", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:02", "kind": "cours", "title": "Présentation de l’écosystème Microsoft", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:03", "kind": "cours", "title": "Installation de Windows Client", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:04", "kind": "cours", "title": "Tour d’horizon du système", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:05", "kind": "cours", "title": "Introduction à la ligne de commande et à PowerShell", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:06", "kind": "cours", "title": "Gestion du stockage", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:07", "kind": "cours", "title": "Gestion des utilisateurs", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:08", "kind": "cours", "title": "Permissions NTFS", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:09", "kind": "cours", "title": "Gestion du réseau et des partages", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:10", "kind": "cours", "title": "Utilisation à distance", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:03:11", "kind": "cours", "title": "Gestion des pilotes et des imprimantes", "category": "03 — Systèmes clients Microsoft (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:01", "kind": "cours", "title": "Caractéristiques générales des systèmes GNU/Linux", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:02", "kind": "cours", "title": "Syntaxe des commandes", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:03", "kind": "cours", "title": "Connexion à un terminal", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:04", "kind": "cours", "title": "Le Shell Bash", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:05", "kind": "cours", "title": "Utiliser l’aide", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:06", "kind": "cours", "title": "Comprendre l’arborescence", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:07", "kind": "cours", "title": "Gérer les fichiers", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:08", "kind": "cours", "title": "Les expressions régulières", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:09", "kind": "cours", "title": "Les commandes de recherche", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:10", "kind": "cours", "title": "L’éditeur de texte Vim", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:11", "kind": "cours", "title": "Processus, redirections et pipelines", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:05:12", "kind": "cours", "title": "Archivage et compression", "category": "05 — Utilisation d’une distribution GNU/Linux / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:01", "kind": "cours", "title": "Installation d’une distribution Debian", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:02", "kind": "cours", "title": "Gestion des paquets", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:03", "kind": "cours", "title": "Gestion du démarrage de Linux", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:04", "kind": "cours", "title": "Gestion des utilisateurs, des groupes et des mots de passe", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:05", "kind": "cours", "title": "Gestion des droits utilisateurs", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:06", "kind": "cours", "title": "Gestion des disques", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:07", "kind": "cours", "title": "Gestion de l’adressage IP", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:08", "kind": "cours", "title": "Gestion de la mémoire et des processus", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:09", "kind": "cours", "title": "Gestion de la planification", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:06:10", "kind": "cours", "title": "Utilisation de la journalisation", "category": "06 — Administration GNU/Linux (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:08:01", "kind": "cours", "title": "Mise en situation — Bases des réseaux", "category": "08 — Mise en situation — Systèmes clients / Cours", "chapter": true, "readonly": true}, {"id": "chapter:08:02", "kind": "cours", "title": "Mise en situation — Systèmes clients Microsoft", "category": "08 — Mise en situation — Systèmes clients / Cours", "chapter": true, "readonly": true}, {"id": "chapter:08:03", "kind": "cours", "title": "Mise en situation — Utilisation de Linux", "category": "08 — Mise en situation — Systèmes clients / Cours", "chapter": true, "readonly": true}, {"id": "chapter:08:04", "kind": "cours", "title": "Mise en situation — Administration Linux", "category": "08 — Mise en situation — Systèmes clients / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:01", "kind": "cours", "title": "ITIL — Les principes", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:02", "kind": "cours", "title": "ITIL — Le vocabulaire", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:03", "kind": "cours", "title": "Le centre de support", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:04", "kind": "cours", "title": "Gestion de parc et centre de support", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:05", "kind": "cours", "title": "Communication verbale et non verbale", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:06", "kind": "cours", "title": "GLPI — Présentation", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:07", "kind": "cours", "title": "GLPI — Configuration générale", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:08", "kind": "cours", "title": "GLPI — Notion d’entité", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:09:09", "kind": "cours", "title": "GLPI — Gestion des utilisateurs et des groupes", "category": "09 — ITIL et gestion de parc (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:16:01", "kind": "cours", "title": "Mise en situation — Services réseau Microsoft", "category": "16 — Mise en situation — Services réseau / Cours", "chapter": true, "readonly": true}, {"id": "chapter:16:02", "kind": "cours", "title": "Mise en situation — Services réseau Linux", "category": "16 — Mise en situation — Services réseau / Cours", "chapter": true, "readonly": true}, {"id": "chapter:17:01", "kind": "cours", "title": "L’algorithmique", "category": "17 — Initiation au scripting Bash / Cours", "chapter": true, "readonly": true}, {"id": "chapter:17:02", "kind": "cours", "title": "Les variables", "category": "17 — Initiation au scripting Bash / Cours", "chapter": true, "readonly": true}, {"id": "chapter:17:03", "kind": "cours", "title": "L’enchaînement de commandes", "category": "17 — Initiation au scripting Bash / Cours", "chapter": true, "readonly": true}, {"id": "chapter:17:04", "kind": "cours", "title": "Les conditions et les tests", "category": "17 — Initiation au scripting Bash / Cours", "chapter": true, "readonly": true}, {"id": "chapter:17:05", "kind": "cours", "title": "Les mécanismes de boucles", "category": "17 — Initiation au scripting Bash / Cours", "chapter": true, "readonly": true}, {"id": "chapter:17:06", "kind": "cours", "title": "Les fonctions", "category": "17 — Initiation au scripting Bash / Cours", "chapter": true, "readonly": true}, {"id": "chapter:18:01", "kind": "cours", "title": "Découverte de PowerShell Core", "category": "18 — Initiation à PowerShell / Cours", "chapter": true, "readonly": true}, {"id": "chapter:18:02", "kind": "cours", "title": "Structure des commandes", "category": "18 — Initiation à PowerShell / Cours", "chapter": true, "readonly": true}, {"id": "chapter:18:03", "kind": "cours", "title": "Propriétés calculées", "category": "18 — Initiation à PowerShell / Cours", "chapter": true, "readonly": true}, {"id": "chapter:18:04", "kind": "cours", "title": "Passage de paramètres", "category": "18 — Initiation à PowerShell / Cours", "chapter": true, "readonly": true}, {"id": "chapter:18:05", "kind": "cours", "title": "Les variables", "category": "18 — Initiation à PowerShell / Cours", "chapter": true, "readonly": true}, {"id": "chapter:18:06", "kind": "cours", "title": "Les structures de contrôle", "category": "18 — Initiation à PowerShell / Cours", "chapter": true, "readonly": true}, {"id": "chapter:18:07", "kind": "cours", "title": "Gestion des erreurs", "category": "18 — Initiation à PowerShell / Cours", "chapter": true, "readonly": true}, {"id": "chapter:19:01", "kind": "cours", "title": "Présentation", "category": "19 — Virtualisation de serveurs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:19:02", "kind": "cours", "title": "La virtualisation de serveurs", "category": "19 — Virtualisation de serveurs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:19:03", "kind": "cours", "title": "Les composantes d’une infrastructure vSphere", "category": "19 — Virtualisation de serveurs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:19:04", "kind": "cours", "title": "Gestion du réseau sous vSphere", "category": "19 — Virtualisation de serveurs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:19:05", "kind": "cours", "title": "Gestion du stockage sous vSphere", "category": "19 — Virtualisation de serveurs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:19:06", "kind": "cours", "title": "Gestion du Datacenter", "category": "19 — Virtualisation de serveurs / Cours", "chapter": true, "readonly": true}, {"id": "chapter:21:01", "kind": "cours", "title": "Concepts, enjeux et définitions", "category": "21 — Sauvegarde et restauration / Cours", "chapter": true, "readonly": true}, {"id": "chapter:21:02", "kind": "cours", "title": "Types de sauvegarde (complète, incrémentale, différentielle)", "category": "21 — Sauvegarde et restauration / Cours", "chapter": true, "readonly": true}, {"id": "chapter:21:03", "kind": "cours", "title": "Stocker les sauvegardes", "category": "21 — Sauvegarde et restauration / Cours", "chapter": true, "readonly": true}, {"id": "chapter:21:04", "kind": "cours", "title": "Sauvegarder des machines virtuelles", "category": "21 — Sauvegarde et restauration / Cours", "chapter": true, "readonly": true}, {"id": "chapter:21:05", "kind": "cours", "title": "Superviser les sauvegardes", "category": "21 — Sauvegarde et restauration / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:01", "kind": "cours", "title": "Sécuriser les accès réseau", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:02", "kind": "cours", "title": "Le pare-feu", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:03", "kind": "cours", "title": "La matrice de flux", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:04", "kind": "cours", "title": "Exposer des services vers l’extérieur", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:05", "kind": "cours", "title": "La DMZ", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:06", "kind": "cours", "title": "Le proxy", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:07", "kind": "cours", "title": "Les collaborateurs et le télétravail", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:08", "kind": "cours", "title": "Relier des sites distants de manière sécurisée", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:09", "kind": "cours", "title": "Authentifier et sécuriser les échanges", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:10", "kind": "cours", "title": "Les certificats", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:11", "kind": "cours", "title": "L’infrastructure de clés privées", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:12", "kind": "cours", "title": "Les certificats publics", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}, {"id": "chapter:22:13", "kind": "cours", "title": "Centraliser les informations de journalisation", "category": "22 — Réseau et sécurité (1/2) / Cours", "chapter": true, "readonly": true}];

// Petits pictogrammes liés au sujet : repérables sans alourdir la navigation.
// V92 — bibliothèque de bannières panoramiques par chapitre.
const tssrHeroLibrary=[
 {id:'linux',label:'Linux / Debian',src:'assets/tssr-banner-linux.webp',keys:/debian|linux|gnu|bash|shell|grub|paquet|processus/i},
 {id:'network',label:'Réseaux et adressage IP',src:'assets/tssr-banner-network.webp',keys:/réseau|reseau|ip|cidr|routeur|switch|vlan|dhcp|dns|wifi/i},
 {id:'servers',label:'Serveurs et infrastructure',src:'assets/tssr-banner-servers.webp',keys:/serveur|système|systeme|administration|service/i},
 {id:'windows',label:'Windows et Active Directory',src:'assets/tssr-banner-windows.webp',keys:/windows|active directory|microsoft/i},
 {id:'security',label:'Cybersécurité',src:'assets/tssr-banner-security.webp',keys:/sécurité|securite|pare-feu|firewall|certificat/i},
 {id:'cloud',label:'Cloud',src:'assets/tssr-banner-cloud.webp',keys:/cloud|azure|onedrive/i},
 {id:'backup',label:'Sauvegarde et stockage',src:'assets/tssr-banner-backup.webp',keys:/sauvegarde|restauration|stockage|disque/i},
 {id:'script',label:'Shell et scripts',src:'assets/tssr-banner-script.webp',keys:/script|powershell|commande|terminal/i},
 {id:'m365',label:'Microsoft 365',src:'assets/tssr-banner-m365.webp',keys:/365|office|word|excel|teams|outlook/i},
 {id:'support',label:'Maintenance et support',src:'assets/tssr-banner-support.webp',keys:/maintenance|dépannage|depannage|support|diagnostic/i},
 {id:'monitor',label:'Supervision',src:'assets/tssr-banner-monitor.webp',keys:/supervision|monitor|journal|log/i},
 {id:'practice',label:'Travaux pratiques',src:'assets/tssr-banner-practice.webp',keys:/tp|pratique|atelier/i}
];
function tssrHeroFor(course){
 const own=course?.heroImage||management().overrides?.[course?.id]?.heroImage;
 if(own && (/^assets\/[\w./-]+\.(?:png|jpg|jpeg|webp|svg)$/i.test(own)||/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(own)))return own;
 const text=(course?.title||'')+' '+(course?.category||'');
 return (tssrHeroLibrary.find(x=>x.keys.test(text))||tssrHeroLibrary[2]).src;
}
function tssrHeroPicker(current){return `<div class="tssr-hero-picker"><strong>Illustration panoramique du chapitre</strong><p>Choisis une image adaptée au sujet ou importe la tienne (PNG, JPG, WebP, 8 Mo maximum).</p><div class="tssr-hero-gallery">${tssrHeroLibrary.map(x=>`<label class="tssr-hero-choice"><input type="radio" name="tssrHero" value="${esc(x.src)}" ${current===x.src?'checked':''}><img src="${x.src}" alt=""><span>${esc(x.label)}</span></label>`).join('')}</div><label>Importer mon illustration <input type="file" id="tssrHeroUpload" accept="image/png,image/jpeg,image/webp"></label><img id="tssrHeroPreview" src="${esc(current||tssrHeroLibrary[0].src)}" alt="Aperçu de la bannière"><p class="tssr-hero-help">Le cadrage est automatique, sans étirement. Les images importées sont enregistrées dans les données du chapitre.</p></div>`}
async function tssrHeroFile(file){if(!file)return null;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024){toast('Image PNG/JPG/WebP de 8 Mo maximum.');return null}return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});}
function courseIcon(item){
 const name=String(typeof item==='string'?item:(item?.title||item?.category||'')).toLowerCase();
 if(/microsoft 365|office|outlook|word|excel|collaboratif/.test(name))return '🗂️';
 if(/réseau|reseau|wifi|wi-fi|cisco|routeur|switch|adressage/.test(name))return '🌐';
 if(/linux|gnu|bash|shell/.test(name))return '🐧';
 if(/windows|microsoft|powershell|active directory/.test(name))return '🖥️';
 if(/sécurit|securit|pare-feu|firewall/.test(name))return '🛡️';
 if(/virtualis|serveur|cloud/.test(name))return '🖧';
 if(/sauvegarde|restauration/.test(name))return '💾';
 if(/itil|glpi|gestion de parc/.test(name))return '🛠️';
 if(/stage|entreprise|professionnelle/.test(name))return '🎓';
 if(/messagerie|mail/.test(name))return '✉️';
 return '📘';
}

const moduleNumber=x=>{let m=String(x||'').match(/^(\d{1,2})\s*[—–-]/);return m?+m[1]:999};
function chapterSortKey(x){
 const customNumber=String(x.displayNumber??'').trim();
 if(customNumber)return customNumber;
 // Les chapitres d'origine utilisent leur identifiant pour le numero initial.
 const chapterId=String(x.id||'').match(/^chapter:\d+:(\d+)$/);
 if(chapterId)return chapterId[1];
 const title=String(x.title||'').trim();
 const titleNumber=title.match(/^(\d+(?:[.,]\d+)*)\s*[—–.:-]/);
 if(titleNumber)return titleNumber[1];
 const n=Number(x.order);
 return Number.isFinite(n)&&n>0&&n<99999?String(n):'99999';
}
function compareChapters(a,b){
 return chapterSortKey(a).localeCompare(chapterSortKey(b),'fr',{numeric:true,sensitivity:'base'})
 || String(a.title||'').localeCompare(String(b.title||''),'fr',{numeric:true,sensitivity:'base'});
}
const sortModule=(a,b)=>moduleNumber(a.category)-moduleNumber(b.category)||String(a.category).localeCompare(String(b.category),'fr',{numeric:true})||(a.chapter&&b.chapter?(Number(a.id?.split(':')[2])||999)-(Number(b.id?.split(':')[2])||999):0)||String(a.title).localeCompare(String(b.title),'fr',{numeric:true});
function moduleSort(x,y){return moduleNumber(x)-moduleNumber(y)||String(x).localeCompare(String(y),'fr',{numeric:true,sensitivity:'base'})}
const cleanKey=x=>[x.kind,x.category,x.title].map(v=>String(v||'').trim().toLocaleLowerCase('fr')).join('|');
const dirtyIds=new Set();
let remoteSnapshot=new Map();
const rootCategory=x=>folderParts(x)[0]||'Sans catégorie';
const stripFrontmatter=t=>String(t).replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/,'');
const safeImage=u=>/^data:image\/(png|jpeg|gif|webp);base64,/i.test(u)||/^https:\/\//i.test(u);

let tssrAutosaveTimer=null;
function scheduleTssrAutosave(){if(!tssrAdminVerified||!token)return;clearTimeout(tssrAutosaveTimer);tssrAutosaveTimer=setTimeout(()=>{if(dirtyIds.size)publish()},1300)}
// V97 — brouillons volumineux dans IndexedDB (sans limite localeStorage de ~5 Mo).
function tssrDraftDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open('tssr-drafts-v97',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function tssrDraftWrite(value){const db=await tssrDraftDb();return new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(value,'pending');tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
async function tssrDraftRead(){const db=await tssrDraftDb();return new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readonly'),r=tx.objectStore('drafts').get('pending');r.onsuccess=()=>{db.close();resolve(r.result)};r.onerror=()=>{db.close();reject(r.error)}})}
async function tssrDraftClear(){const db=await tssrDraftDb();return new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').delete('pending');tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
let tssrDraftWriteQueue=Promise.resolve();
const saveLocal=(id)=>{if(id)dirtyIds.add(id);const draft={savedAt:Date.now(),data:custom,dirtyIds:[...dirtyIds]};dirty=true;
 // Enregistrer d'abord dans IndexedDB, y compris si localStorage est déjà plein.
 tssrDraftWriteQueue=tssrDraftWriteQueue.catch(()=>{}).then(()=>tssrDraftWrite(draft)).catch(e=>{console.error('Brouillon IndexedDB impossible',e);toast('Attention : brouillon local non garanti. Vérifie la publication GitHub.')});
 try{localStorage.setItem(storageKey,JSON.stringify(draft))}catch(e){if(e.name!=='QuotaExceededError')console.warn('Sauvegarde locale',e);else console.info('localStorage saturé : sauvegarde IndexedDB utilisée')}
 scheduleTssrAutosave();toast('Modification enregistrée — synchronisation GitHub en cours.')};
// V63.3 : une suppression reste masquée même si une publication GitHub est en cours.
const TSSR_HIDDEN_KEY='tssr-v633-hidden-courses';
function localHidden(){try{const a=JSON.parse(localStorage.getItem(TSSR_HIDDEN_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function rememberHidden(id){const ids=new Set(localHidden());ids.add(id);localStorage.setItem(TSSR_HIDDEN_KEY,JSON.stringify([...ids]))}
function forgetHidden(id){localStorage.setItem(TSSR_HIDDEN_KEY,JSON.stringify(localHidden().filter(x=>x!==id)))}
function reconcileHidden(){const m=management();m.hidden=Array.isArray(m.hidden)?m.hidden:[];for(const id of localHidden())if(!m.hidden.includes(id))m.hidden.push(id)}
function management(){return custom.management||(custom.management={overrides:{},hidden:[],folders:[]})}
function managedFolder(name){const m=management();return (m.folders||[]).reduce((n,f)=>n===f.old?f.name:n,name)}
function applyManaged(x){const m=management(),o=m.overrides?.[x.id]||{};const y={...x,...o};const bits=folderParts(y.category);if(bits.length){bits[0]=managedFolder(bits[0]);y.category=bits.join(' / ')}return y}
const TSSR_DONE_KEY='tssr-v632-chapters-completed';
function completedChapters(){try{return JSON.parse(localStorage.getItem(TSSR_DONE_KEY)||'{}')||{}}catch(e){return {}}}
function chapterCompleted(id){return completedChapters()[id]===true}
function setChapterCompleted(id,done){const state=completedChapters();if(done)state[id]=true;else delete state[id];localStorage.setItem(TSSR_DONE_KEY,JSON.stringify(state));render()}
function moduleChapters(group){return group.filter(x=>x.kind==='cours'&&x.chapter&&!/\bqcm\b|\bquiz\b/i.test(x.title||''))}
// V63.4 : une carte est dorée si TOUS ses chapitres de cours sont réellement rédigés.
// Les QCM, fiches et pages hors chapitre ne sont pas pris en compte.
function isChapterWritten(x){
 if(!x||x.kind!=='cours'||!x.chapter)return false;
 const raw=String(x.html||x.content||'');
 const text=raw.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').trim();
 return text.length>0&&!/^(chapitre prêt à compléter|clique sur « rédiger mon cours »)/i.test(text);
}
function moduleFinished(group,root){
 const chapters=moduleChapters(group);
 const automatic=chapters.length>0&&chapters.every(isChapterWritten);
 if(automatic)return true;
 const overrides=management().goldModules||{};
 const goldKey=Object.keys(overrides).find(k=>k===root||k.trim().toLocaleLowerCase('fr')===root.trim().toLocaleLowerCase('fr'));
 return goldKey!==undefined&&overrides[goldKey]===true;
}
async function toggleModuleGold(root){
 if(!tssrAdminVerified){toast('Connecte-toi à GitHub pour modifier le module.');return}
 const m=management();m.goldModules=m.goldModules||{};
 const group=all().filter(x=>x.kind==='cours'&&rootCategory(x.category)===root);
 const current=moduleFinished(group,root);
 m.goldModules[root]=!current;
 saveManagement();render();
 const ok=await publishManagement();
 toast(ok?'Statut doré enregistré sur GitHub.':'Statut conservé localement : publication GitHub à vérifier.');
}
function all(){let unique=new Map();for(const x of [...completeModuleCatalog,...catalog]){unique.set('base:'+x.file,{...x,id:'base:'+x.file,readonly:true})}for(const x of chapterSeeds){unique.set(x.id,{...x})}for(const p of custom.pages){if(!p||!p.id)continue;const base=p.id.startsWith('base:');if(base){unique.delete(p.id)}else{for(const [id,x] of unique){if(x.readonly&&x.id!==p.id&&cleanKey(x)===cleanKey(p)){unique.delete(id);break}}}unique.set(p.id,{...(unique.get(p.id)||{}),...p,readonly:false})}return [...unique.values()].filter(x=>!management().hidden.includes(x.id)&&!localHidden().includes(x.id)).map(applyManaged).sort((a,b)=>(a.kind==='cours'&&b.kind==='cours'&&rootCategory(a.category)===rootCategory(b.category)?compareChapters(a,b):(Number(a.order)||99999)-(Number(b.order)||99999)||sortModule(a,b)))}

// Les fiches liées sont virtuelles : aucune duplication de cours ni de fiche à publier.
const revisionId=id=>'revision:'+id;
const sourceId=id=>id.slice('revision:'.length);
function revisionNotes(id){return custom.pages.find(p=>p.kind==='fiches'&&p.revisionSource===id)}
function revisionCourses(){return all().filter(p=>p.kind==='cours')}
function isBlueColor(value){
 if(!value)return false;
 const c=document.createElement('span');c.style.color=value;
 if(!c.style.color)return false;
 document.body.appendChild(c);let rgb=getComputedStyle(c).color;c.remove();
 const nums=rgb.match(/[\d.]+/g)?.slice(0,3).map(Number);
 if(!nums||nums.length<3)return false;
 const [r,g,b]=nums, max=Math.max(r,g,b),min=Math.min(r,g,b);
 return b>r*1.16&&b>g*1.07&&b-r>=24&&max-min>=35;
}
// Construire la fiche à partir du HTML du cours, pas d'une liste de chaînes aplaties.
function extractRevisionHtml(html){
 const root=document.createElement('div');root.innerHTML=DOMPurify.sanitize(html||'',{ADD_ATTR:['data-revision-blue']});
 const output=document.createElement('div');
 const blockTags=new Set(['P','DIV','H1','H2','H3','H4','H5','H6','LI','BLOCKQUOTE','PRE','TD','TH']);
 const selected=node=>{
  if(node.nodeType!==Node.ELEMENT_NODE)return false;
  if(node.hasAttribute('data-revision-blue'))return true;
  const style=node.getAttribute('style')||'';
  const color=style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i)?.[1];
  return !!(color&&isBlueColor(color))||!!(node.getAttribute('color')&&isBlueColor(node.getAttribute('color')));
 };
 const containsSelected=node=>node.nodeType===Node.ELEMENT_NODE&&(selected(node)||[...node.children].some(containsSelected));
 const clean=node=>{
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  node.removeAttribute('data-revision-blue');node.removeAttribute('color');
  if(node.style){node.style.removeProperty('color');node.style.removeProperty('background-color');if(!node.getAttribute('style')?.trim())node.removeAttribute('style')}
  [...node.children].forEach(clean);
 };
 function pick(node,active=false){
  if(node.nodeType===Node.TEXT_NODE)return active?node.cloneNode(true):null;
  if(node.nodeType!==Node.ELEMENT_NODE||['SCRIPT','STYLE','SVG','BUTTON'].includes(node.tagName))return null;
  const isActive=active||selected(node);
  if(isActive){const clone=node.cloneNode(true);clean(clone);return clone}
  const clone=node.cloneNode(false);
  for(const child of node.childNodes){const part=pick(child,false);if(part)clone.appendChild(part)}
  return clone.childNodes.length?clone:null;
 }
 // Préserver les conteneurs, les listes, les titres et les sauts de ligne.
 for(const child of root.childNodes){
  if(child.nodeType===Node.ELEMENT_NODE&&containsSelected(child)){
   const part=pick(child);if(part)output.appendChild(part);
  }
 }
 // Les passages peuvent se trouver dans des nœuds imbriqués : la structure reste intacte.
 return DOMPurify.sanitize(output.innerHTML,{ADD_ATTR:['data-revision-blue']});
}
// V82 — import unique et panneaux de lecture.
function tssrV82Blocks(raw){
 const names=['COURS COMPLET','POINTS ESSENTIELS','COMMANDES A RETENIR','BANQUE DE COMMANDES','FICHE DE REVISION','QCM'];
 const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();
 const re=/===\s*(COURS COMPLET|POINTS ESSENTIELS|COMMANDES [ÀA] RETENIR|BANQUE DE COMMANDES|FICHE DE R[ÉE]VISION|QCM)\s*===/gi;
 const matches=[...String(raw||'').matchAll(re)],parts={};
 for(let i=0;i<matches.length;i++)parts[norm(matches[i][1])]=raw.slice(matches[i].index+matches[i][0].length,i+1<matches.length?matches[i+1].index:raw.length).trim();
 return parts;
}
// V96 : seules les lignes structurées « `commande` — description » alimentent le panneau.
// Les phrases explicatives, blocs Markdown et exemples isolés sont ignorés.
function tssrV82CommandMarkup(src){
 const tokenize=syntax=>{
  const words=String(syntax).trim().split(/\s+/);
  const executable=words[0]==='sudo'&&words[1]&&!words[1].startsWith('-')?2:1;
  return words.map((word,i)=>{
   const cls=/^(?:[|;]|&&|\|\|)$/.test(word)?'tssr-syn-sep':(i<executable||/^(?:[|;]|&&|\|\|)$/.test(words[i-1]||''))?'tssr-syn-cmd':/^(?:--?[\w]|\/[A-Za-z][\w-]*(?::.*)?$)/.test(word)?'tssr-syn-opt':'tssr-syn-arg';
   return '<span class="'+cls+'">'+esc(word)+'</span>';
  }).join(' ');
 };
 const entries=[];let inFence=false;
 for(const line of String(src||'').split(/\r?\n/)){
  if(/^\s*```/.test(line)){inFence=!inFence;continue}
  if(inFence)continue;
  const m=line.match(/^\s*(?:[-*]\s*)?`([^`\n]+)`\s*[—–-]\s*(.+?)\s*$/);
  if(!m)continue;
  const syntax=m[1].trim(),description=m[2].trim();
  if(!/^[a-z][\w.+-]*(?:\s+[^\s]+)*$/i.test(syntax))continue;
  if(entries.some(e=>e.syntax===syntax))continue;
  entries.push({syntax,description});
 }
 return entries.length?entries.map(e=>'<div class="tssr-v82-command"><code>'+tokenize(e.syntax)+'</code><small>'+esc(e.description)+'</small></div>').join(''):'<p class="tssr-panel-empty">Aucune commande structurée trouvée. Format : `sudo -i` — Description.</p>';
}
function tssrV82Reading(course,html){
 const parts=tssrV82Blocks(course.rawMarkdown||'');
 const essentials=course.essentialsMarkdown||parts['POINTS ESSENTIELS']||'';
 const commands=course.commandsMarkdown||parts['COMMANDES A RETENIR']||parts['BANQUE DE COMMANDES']||'';
 const root=document.createElement('div');root.innerHTML=html;
 const headings=[...root.querySelectorAll('h1,h2,h3,h4')];
 let number=0;
 const toc=headings.filter(h=>h.tagName!=='H1').map((h,i)=>{
  const id='tssr-section-'+i;h.id=id;
  const level=Number(h.tagName.slice(1));
  return {id,label:h.textContent.trim(),level};
 });
 const tocMarkup=toc.length?'<div class="tssr-plan-scroll" id="tssr-plan-content">'+toc.map((x,i)=>'<button type="button" class="tssr-plan-link '+(i===0?'active ':'')+'tssr-plan-level-'+x.level+'" data-tssr-anchor="'+x.id+'" title="'+esc(x.label)+'">'+esc(x.label)+'</button>').join('')+'</div>':'<p class="tssr-panel-empty">Le plan apparaîtra avec les titres du cours.</p>';
 const commandMarkup=commands?tssrV82CommandMarkup(commands):'<p class="tssr-panel-empty">Les commandes à retenir apparaîtront ici après import.</p>';
 const essentialMarkup=essentials?DOMPurify.sanitize(marked.parse(essentials)):'<p class="tssr-panel-empty">Les points essentiels apparaîtront ici après import.</p>';
 const aside='<aside class="tssr-v82-aside"><section class="tssr-v82-panel tssr-plan"><h3><button type="button" class="tssr-plan-toggle" aria-expanded="true" aria-controls="tssr-plan-content">▤ Plan du cours <span aria-hidden="true">▾</span></button></h3>'+tocMarkup+'</section><section class="tssr-v82-panel tssr-commands"><h3>⌘ Commandes essentielles</h3><div class="tssr-v82-panel-scroll">'+commandMarkup+'</div></section><section class="tssr-v82-panel tssr-essentials"><h3>✦ Points clés à retenir</h3><div class="tssr-v82-panel-scroll">'+essentialMarkup+'</div></section></aside>';
 return '<div class="tssr-v82-layout tssr-vfinal-layout"><section class="tssr-v82-reading"><div class="tssr-v82-reading-body">'+root.innerHTML+'</div></section>'+aside+'</div>';
}
function tssrActivatePlan(){
 const container=document.querySelector('.tssr-vfinal-layout');if(!container)return;
 const links=[...container.querySelectorAll('[data-tssr-anchor]')];
 const reading=container.querySelector('.tssr-v82-reading');
 const plan=container.querySelector('.tssr-plan'), toggle=plan?.querySelector('.tssr-plan-toggle'), list=plan?.querySelector('.tssr-plan-scroll');
 if(toggle&&list){toggle.addEventListener('click',()=>{list.hidden=!list.hidden;toggle.setAttribute('aria-expanded',String(!list.hidden));toggle.querySelector('span').textContent=list.hidden?'▸':'▾';});}else if(toggle){toggle.disabled=true;}

 links.forEach(btn=>btn.addEventListener('click',()=>{
  const target=document.getElementById(btn.dataset.tssrAnchor);if(!target)return;
  target.scrollIntoView({behavior:'smooth',block:'start'});
  links.forEach(x=>x.classList.toggle('active',x===btn));
 }));
 if(window.tssrPlanObserver)window.tssrPlanObserver.disconnect();
 if('IntersectionObserver' in window){
  window.tssrPlanObserver=new IntersectionObserver(entries=>{
   for(const e of entries){if(e.isIntersecting){links.forEach(x=>x.classList.toggle('active',x.dataset.tssrAnchor===e.target.id));break}}
  },{root:null,rootMargin:'-12% 0px -65% 0px',threshold:0});
  links.forEach(x=>{const el=document.getElementById(x.dataset.tssrAnchor);if(el)window.tssrPlanObserver.observe(el)});
 }
}
function tssrSetReading(course,html){
 const el=document.getElementById('articleContent');if(!el)return;
 el.innerHTML=tssrV82Reading(course,html);
 tssrActivatePlan();
 if(window.tssrEnhanceCourseSyntax)window.tssrEnhanceCourseSyntax(el.querySelector('.tssr-v82-reading-body'));
}

function extractBlue(html){
 const div=document.createElement('div');div.innerHTML=extractRevisionHtml(html);
 return [...div.children].map(el=>el.textContent.trim()).filter(Boolean);
}
async function revisionSourceHtml(course){
 if(!course)return '';
 if(!course.readonly)return course.html||'';
 try{const r=await fetch(course.file);if(!r.ok)return '';return marked.parse(stripFrontmatter(await r.text()))}catch{return ''}
}
// V77 : rendu EXCLUSIVEMENT dédié aux fiches. Ne modifie jamais le HTML du cours.
function tssrRevisionHtml(course, fallback=''){
 let html=course?.revisionHtml||fallback||'';
 const raw=String(course?.rawMarkdown||'');
 const match=raw.match(/===\s*FICHE DE R[ÉE]VISION\s*===([\s\S]*?)(?====\s*(?:QCM|BANQUE DE COMMANDES|COURS COMPLET)\s*===|$)/i);
 // Le Markdown original reste la source fiable si la fiche HTML a été aplatie.
 if(match&&match[1].trim())html=marked.parse(match[1].trim());
 const holder=document.createElement('div');holder.innerHTML=DOMPurify.sanitize(html);
 const sections=[];let current=null;
 function addSection(node){current=document.createElement('section');current.className='tssr-fiche-section';sections.push(current);current.appendChild(node)}
 for(const node of [...holder.childNodes]){
  if(node.nodeType===1&&/^H[23]$/.test(node.tagName)){addSection(node);continue}
  if(!current){current=document.createElement('section');current.className='tssr-fiche-section tssr-fiche-intro';sections.push(current)}
  current.appendChild(node);
 }
 const shell=document.createElement('div');shell.className='tssr-fiche-layout';
 for(const sec of sections){
  sec.querySelectorAll('pre').forEach(pre=>{const wrap=document.createElement('div');wrap.className='tssr-fiche-terminal';pre.parentNode.insertBefore(wrap,pre);const top=document.createElement('div');top.className='tssr-fiche-terminal-head';top.textContent='TERMINAL · BASH';wrap.appendChild(top);wrap.appendChild(pre)});
  sec.querySelectorAll('table').forEach(table=>{const wrap=document.createElement('div');wrap.className='tssr-fiche-table-scroll';table.parentNode.insertBefore(wrap,table);wrap.appendChild(table)});
  shell.appendChild(sec);
 }
 return DOMPurify.sanitize(shell.outerHTML,{ADD_ATTR:['class']});
}
// V78: récupération ciblée de la fiche source structurée, uniquement pour l'ancien chapitre aplati.
// Aucun changement au rendu des cours ni aux autres chapitres.
let tssrArchivedFichePromise=null;
async function tssrFicheStructuree(course){
 if(course?.id!=='chapter:05:12')return null;
 if(!tssrArchivedFichePromise)tssrArchivedFichePromise=fetch('assets/fiche-archivage-structuree.md',{cache:'no-store'}).then(r=>r.ok?r.text():null).catch(()=>null);
 const md=await tssrArchivedFichePromise;
 return md?DOMPurify.sanitize(marked.parse(md)):null;
}
async function showRevision(id){
 const course=revisionCourses().find(x=>x.id===id),notes=revisionNotes(id),v=$('#view');
 if(!course){v.innerHTML=header('Fiche introuvable','Le cours associé n’existe plus.');return}
 v.innerHTML=header('Fiche de révision — '+course.title,course.category,`<div class="actions"><button class="btn" data-id="${esc(id)}">📘 Voir le cours</button><button class="btn primary" data-revision-edit="${esc(id)}">✎ Mes notes</button></div>`)+`<article class="article tssr-revision-detail"><h2>🔵 À retenir dans ce cours</h2><p class="muted">Synthèse du chapitre importée automatiquement. Les passages marqués en bleu restent disponibles si aucune fiche n’est fournie.</p><div id="revisionExtract" class="revision-extract">Chargement…</div><h2>📝 Mes notes personnelles</h2><div class="content">${DOMPurify.sanitize(notes?.html||'<p class="muted">Aucune note pour le moment. Clique sur « Mes notes » pour compléter cette fiche.</p>')}</div></article>`;
 const html=await revisionSourceHtml(course);const dest=$('#revisionExtract');if(!dest)return;
 const restored=await tssrFicheStructuree(course);const formatted=restored||course.revisionHtml||extractRevisionHtml(html);dest.innerHTML=formatted.trim()?tssrRevisionHtml(restored?{...course,revisionHtml:restored,rawMarkdown:''}:course,formatted):'<p class="muted">Cette fiche existe déjà dans la bibliothèque. Son contenu sera disponible dès que tu importeras la section « FICHE DE RÉVISION » du chapitre.</p>';
}
function editRevisionNotes(id){
 const course=revisionCourses().find(x=>x.id===id),old=revisionNotes(id);if(!course)return;
 modal('Mes notes — '+course.title,`<p>Ces notes restent indépendantes des passages bleus du cours.</p><div class="toolbar"><button type="button" data-note-cmd="bold"><b>G</b></button><button type="button" data-note-cmd="italic"><i>I</i></button><button type="button" data-note-cmd="insertUnorderedList">☷ Liste</button></div><div id="revisionNoteEditor" class="editor" contenteditable="true">${DOMPurify.sanitize(old?.html||'')}</div><div class="actions"><button type="button" class="btn" id="cancelRevisionNotes">Annuler</button><button type="button" class="btn primary" id="saveRevisionNotes">Enregistrer les notes</button></div>`);
 document.querySelectorAll('[data-note-cmd]').forEach(b=>b.onclick=()=>{$('#revisionNoteEditor').focus();document.execCommand(b.dataset.noteCmd,false,null)});
 $('#cancelRevisionNotes').onclick=()=>$('#modal').close();$('#saveRevisionNotes').onclick=()=>{
 const obj={id:old?.id||'notes-'+id,kind:'fiches',revisionSource:id,title:'Notes — '+course.title,category:course.category,html:DOMPurify.sanitize($('#revisionNoteEditor').innerHTML),updatedAt:new Date().toISOString(),chapter:!!course.chapter};
 const i=custom.pages.findIndex(x=>x.id===obj.id);if(i>=0)custom.pages[i]=obj;else custom.pages.push(obj);
 saveLocal(obj.id);$('#modal').close();showRevision(id);
 };
}
const normKind=x=>x==='cours'?'cours':x;
function nav(){
 const q=$('#search').value.toLowerCase().trim();
 $('#mainNav').innerHTML=Object.entries(labels).map(([k,[ico,label]])=>`<button class="navlink ${section===k?'active':''}" data-sec="${k}"><span class="sym"><img alt="" src="assets/${({"accueil": "icon3d-monitor.png", "cours": "home-v45-cours.svg", "tutoriels": "icon3d-support.png", "tp": "v48-tools-3d.svg", "fiches": "home-v45-fiches.svg", "quiz": "home-v45-qcm.svg", "commandes": "icons-apps/terminal.svg", "cheats": "icon3d-backup.png", "journal": "icon3d-support.png", "homelab": "icon3d-network.png"})[k]}"></span>${label}</button>`).join('');
 const courses=all().filter(x=>x.kind==='cours'&&(!q||(x.title+' '+x.category).toLowerCase().includes(q)));
 const roots=[...new Set(courses.map(x=>rootCategory(x.category)))].sort(moduleSort);
 const panel=$('#modules');
 panel.hidden=true;
 if(section==='cours'){
   panel.innerHTML='<div class="tssr-subnav-heading">CHAPITRES PAR MODULE</div>'+roots.map(root=>{
     const group=courses.filter(x=>rootCategory(x.category)===root);
     const opened=activeFolder===root||group.some(x=>x.id===current);
     return `<details class="tssr-module-submenu" ${opened?'open':''}><summary>${esc(root.replace(/^\d{1,2}\s*[—–-]\s*/,''))}<span>${group.filter(x=>x.chapter).length}</span></summary><div class="tssr-submenu-links">${group.filter(x=>x.chapter).map(x=>`<button type="button" data-id="${esc(x.id)}" class="${x.id===current?'selected':''}">${esc(x.title)}</button>`).join('')}<button type="button" data-folder="${esc(root)}" class="tssr-module-all">Voir tout le module →</button></div></details>`
   }).join('');
 }else panel.innerHTML='';
}

const tssrArtLibrary=["assets/visual-01-01.svg", "assets/visual-01-02.svg", "assets/visual-01-03.svg", "assets/visual-01-04.svg", "assets/visual-01-05.svg", "assets/visual-01-06.svg", "assets/visual-01-07.svg", "assets/visual-02-01.svg", "assets/visual-02-02.svg", "assets/visual-02-03.svg", "assets/visual-02-04.svg", "assets/visual-02-05.svg", "assets/visual-03-01.svg", "assets/visual-03-02.svg", "assets/visual-03-03.svg", "assets/visual-03-04.svg", "assets/visual-03-05.svg", "assets/visual-03-06.svg", "assets/visual-03-07.svg", "assets/visual-03-08.svg", "assets/visual-03-09.svg", "assets/visual-03-10.svg", "assets/visual-03-11.svg", "assets/visual-05-01.svg", "assets/visual-05-02.svg", "assets/visual-05-03.svg", "assets/visual-05-04.svg", "assets/visual-05-05.svg", "assets/visual-05-06.svg", "assets/visual-05-07.svg"]
function saveManagement(){saveLocal('management:settings')}
async function publishManagement(){saveManagement();const ok=await publish();render();return ok}
// V72 — gestion simple des chapitres, indépendante du contenu pédagogique.
function manageChapters(folder,createImmediately=false){
 const original=all().filter(x=>x.kind==='cours'&&x.chapter&&rootCategory(x.category)===folder).sort(compareChapters);
 let rows=original.map(x=>({id:x.id,title:x.title,isNew:false}));
 const removed=new Set();let seq=0;let busy=false;
 function paint(){
  const list=$('#tssrManagerRows');if(!list)return;
  list.innerHTML=rows.map((x,i)=>`<div class="tssr-manager-row" data-row="${esc(x.id)}"><span class="tssr-manager-number">${String(i+1).padStart(2,'0')}</span><input class="formfield tssr-manager-name" aria-label="Titre du chapitre ${i+1}" value="${esc(x.title)}" data-title-id="${esc(x.id)}"><div class="tssr-manager-actions"><button type="button" data-up="${esc(x.id)}" ${i===0?'disabled':''} title="Monter">↑</button><button type="button" data-down="${esc(x.id)}" ${i===rows.length-1?'disabled':''} title="Descendre">↓</button><button type="button" data-remove-row="${esc(x.id)}" title="Retirer le chapitre">×</button></div></div>`).join('')||'<p class="tssr-manager-empty">Aucun chapitre. Clique sur « Ajouter » pour commencer.</p>';
  $('#tssrManagerCount').textContent=rows.length+' chapitre'+(rows.length>1?'s':'')+' · numérotation automatique';
  list.querySelectorAll('[data-title-id]').forEach(input=>input.addEventListener('input',()=>{const row=rows.find(r=>r.id===input.dataset.titleId);if(row)row.title=input.value;}));
  list.querySelectorAll('[data-up],[data-down]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.up||btn.dataset.down,i=rows.findIndex(x=>x.id===id),j=i+(btn.hasAttribute('data-up')?-1:1);if(i<0||j<0||j>=rows.length)return;[rows[i],rows[j]]=[rows[j],rows[i]];paint();}));
  list.querySelectorAll('[data-remove-row]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.removeRow,row=rows.find(x=>x.id===id);if(!row)return;if(!row.isNew&&!confirm('Retirer « '+row.title+' » du module ? Son contenu sera conservé et pourra être restauré.'))return;if(!row.isNew)removed.add(id);rows=rows.filter(x=>x.id!==id);paint();}));
 }
 function add(){const id='new-chapter-'+(++seq);rows.push({id,title:'',isNew:true});paint();const input=$('#tssrManagerRows [data-title-id="'+id+'"]');input?.focus();input?.scrollIntoView({block:'nearest'});}
 modal('Gérer les chapitres',`<div class="tssr-manager"><div class="tssr-manager-intro"><strong>${esc(folder)}</strong><p>Modifie directement les titres. Utilise ↑ ↓ pour changer l'ordre : les numéros se recalculent automatiquement. Aucun cours ni QCM n'est modifié.</p></div><div id="tssrManagerRows" class="tssr-manager-list"></div><div class="tssr-manager-bottom"><span id="tssrManagerCount"></span><button type="button" class="btn" id="tssrManagerAdd">＋ Ajouter un chapitre</button></div><div class="tssr-manager-footer"><button type="button" class="btn" id="tssrManagerCancel">Annuler</button><button type="button" class="btn primary" id="tssrManagerSave">☁ Enregistrer les changements</button></div></div>`);
 paint();$('#tssrManagerAdd').onclick=add;$('#tssrManagerCancel').onclick=()=>$('#modal').close();
 $('#tssrManagerSave').onclick=async()=>{
  if(busy)return;
  const names=rows.map(x=>x.title.trim());
  if(names.some(x=>!x)){toast('Chaque chapitre doit avoir un titre.');return}
  if(new Set(names.map(x=>x.toLocaleLowerCase('fr'))).size!==names.length){toast('Deux chapitres portent le même titre.');return}
  busy=true;$('#tssrManagerSave').disabled=true;
  const m=management();m.overrides=m.overrides||{};m.hidden=m.hidden||[];
  for(const id of removed){if(!m.hidden.includes(id))m.hidden.push(id);rememberHidden(id)}
  for(let i=0;i<rows.length;i++){
   const x=rows[i],number=String(i+1).padStart(2,'0');
   if(x.isNew){const id='chapter:'+Date.now()+':'+i+':'+Math.random().toString(36).slice(2,8);const page={id,kind:'cours',chapter:true,title:x.title.trim(),category:folder+' / Cours',order:i+1,displayNumber:number,html:'',revisionHtml:''};custom.pages.push(page);saveLocal(id);}
   else {const previous=m.overrides[x.id]||{};m.overrides[x.id]={...previous,title:x.title.trim(),order:i+1,displayNumber:number};}
  }
  saveManagement();$('#modal').close();render();
  const ok=await publish();if(!ok)toast('Changements conservés localement : vérifie la synchronisation GitHub.');
 };
 if(createImmediately)add();
}
function editCourseInfo(id){const x=all().find(z=>z.id===id);if(!x)return;const folders=[...new Set(all().filter(z=>z.kind==='cours').map(z=>rootCategory(z.category)))];const pictures=tssrIconLibrary.map(x=>x.src);modal('Personnaliser le cours',`<div class="commandform"><label>Nom du cours<input id="mgTitle" class="formfield" value="${esc(x.title)}"></label><label>Module<select id="mgFolder" class="formfield">${folders.map(f=>`<option ${rootCategory(x.category)===f?'selected':''} value="${esc(f)}">${esc(f)}</option>`).join('')}</select></label><label>Sous-dossier<input id="mgSub" class="formfield" value="${esc(folderParts(x.category).slice(1).join(' / '))}" placeholder="Cours / Exercices"></label><label>Numéro affiché sur la carte<input id="mgDisplayNumber" class="formfield" value="${esc(chapterSortKey(x))}" placeholder="01, 02, 03.1..."></label><p class="tssr-editor-help">Les chapitres sont automatiquement classés par leur numéro (01, 02, 03, 10, 21…).</p>${tssrHeroPicker(tssrHeroFor(x))}<p>Illustration de la carte (bibliothèque technologique Option C)</p><div class="tssr-picker" data-picker="mgArt"><div class="tssr-picker-toolbar"><input type="search" class="formfield tssr-icon-search" placeholder="🔎 Rechercher une illustration..."><select class="formfield tssr-icon-filter"><option value="">Toutes les catégories</option>${tssrIconCategories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div><div class="tssr-icon-count">${pictures.length} illustrations disponibles</div><div class="mg-art-picker tssr-icon-grid">${pictures.map((art,i)=>`<label class="mg-art-choice tssr-icon-item" data-category="${esc(tssrIconLibrary.find(x=>x.src===art)?.category||'Illustrations')}" data-keywords="${esc(((tssrIconLibrary.find(x=>x.src===art)?.label||art)+' '+(tssrIconLibrary.find(x=>x.src===art)?.category||'Illustrations')).toLowerCase())}"><input type="radio" name="mgArt" value="${esc(art)}" ${x.art===art?'checked':''}><img src="${art}" alt="${esc(tssrIconLibrary.find(z=>z.src===art)?.label||`Illustration ${i+1}`)}"><small>${esc(tssrIconLibrary.find(z=>z.src===art)?.label||`Illustration classique ${String(i+1).padStart(2,'0')}`)}</small></label>`).join('')}</div></div><div class="actions"><button class="btn primary" id="mgSave">☁ Enregistrer sur GitHub</button><button class="btn" id="mgCancel">Annuler</button></div></div>`);$('#mgCancel').onclick=()=>$('#modal').close();let tssrUploadedHero=null;$('#tssrHeroUpload').onchange=async e=>{try{const data=await tssrHeroFile(e.target.files[0]);if(data){tssrUploadedHero=data;$('#tssrHeroPreview').src=data}}catch(err){toast('Impossible de lire cette image.')}};document.querySelectorAll('input[name="tssrHero"]').forEach(r=>r.onchange=()=>{tssrUploadedHero=null;$('#tssrHeroPreview').src=r.value});$('#mgSave').onclick=async()=>{const title=$('#mgTitle').value.trim();if(!title){toast('Le titre est obligatoire');return}const m=management(),folder=$('#mgFolder').value,sub=$('#mgSub').value.trim(),art=$('input[name="mgArt"]:checked')?.value||x.art||'';const number=$('#mgDisplayNumber').value.trim();if(number&&!/^\d+(?:[.,]\d+)*$/.test(number)){toast('Numéro invalide : utilise 01, 02, 03.1…');return}m.overrides[id]={...(m.overrides[id]||{}),title,category:folder+(sub?' / '+sub:''),order:number?Number.parseFloat(number.replace(',','.')):99999,displayNumber:number,art,heroImage:tssrUploadedHero||document.querySelector('input[name="tssrHero"]:checked')?.value||tssrHeroFor(x)};saveManagement();$('#modal').close();render();const ok=await publish();if(!ok)toast('Modification conservée localement : publication GitHub non confirmée.')}}
function manageModule(name){
 const m=management();
 const numberMatch=String(name).match(/^(\d+)\s*[—–-]\s*/);
 const number=numberMatch?numberMatch[1]:'';
 const label=numberMatch?name.slice(numberMatch[0].length):name;
 const linked=(custom.quizzes||[]).filter(q=>rootCategory(q.category)===name);
 modal('Modifier le module',`<div class="commandform tssr-module-editor"><div class="tssr-editor-grid"><label>Numéro du module<input class="formfield" id="mgModuleNumber" type="number" min="1" max="999" value="${esc(number)}"></label><label>Nom du module<input class="formfield" id="mgModuleLabel" value="${esc(label)}"></label></div><p class="tssr-editor-help">Classement automatique par numéro puis par nom, dans Cours, QCM, Révisions et le menu.</p><p class="tssr-editor-caption">Illustration du module</p>${coursCIconPicker(coursCIcon(name))}${linked.length?`<div class="tssr-linked-qcm"><h3>QCM associés (${linked.length})</h3><p>Tu peux également renommer chaque QCM lié à ce module.</p>${linked.map(q=>`<label>Nom du QCM<input class="formfield" data-linked-quiz="${esc(q.id)}" value="${esc(q.title)}"></label>`).join('')}</div>`:'<p class="tssr-editor-help">Aucun QCM associé à ce module pour le moment.</p>'}<div class="actions"><button type="button" class="btn primary" id="mgModuleSave">☁ Enregistrer sur GitHub</button><button type="button" class="btn" id="mgModuleCancel">Annuler</button></div></div>`);
 $('#mgModuleCancel').onclick=()=>$('#modal').close();
 $('#mgModuleSave').onclick=async()=>{
  const n=Number($('#mgModuleNumber').value),label=$('#mgModuleLabel').value.trim();
  if(!Number.isInteger(n)||n<1||n>999||!label){toast('Indique un numéro valide et un nom de module.');return}
  const val=String(n).padStart(2,'0')+' — '+label;
  const duplicates=[...new Set([...all().filter(x=>x.kind==='cours').map(x=>rootCategory(x.category)),...(m.folders||[]).map(f=>f.name)])];
  if(val!==name&&duplicates.includes(val)){toast('Ce module existe déjà. Choisis un autre numéro ou nom.');return}
  const icon=$('input[name="coursCIcon"]:checked')?.value||coursCIcon(name);
  const old=(m.folders||[]).find(f=>f.name===name||f.old===name);
  if(old)old.name=val;else(m.folders||(m.folders=[])).push({old:name,name:val});
  m.moduleIcons=m.moduleIcons||{};m.moduleIcons[val]=icon;if(val!==name)delete m.moduleIcons[name];
  m.moduleOrder=[]; // Les anciens ordres manuels ne doivent plus bloquer le tri naturel.
  for(const q of linked){const field=[...document.querySelectorAll('[data-linked-quiz]')].find(el=>el.dataset.linkedQuiz===q.id);if(field?.value.trim())q.title=field.value.trim();const parts=folderParts(q.category);parts[0]=val;q.category=parts.join(' / ');saveLocal('quiz:'+q.id)}
  if(activeFolder===name)activeFolder=val;
  $('#modal').close();await publishManagement();
 };
}
function removeTssrModule(name){const items=all().filter(x=>x.kind==='cours'&&rootCategory(x.category)===name);if(!confirm('Retirer le module « '+name+' » et masquer ses '+items.length+' cours ? Les fichiers sources seront conservés.'))return;const m=management();m.hidden=m.hidden||[];for(const x of items){if(!m.hidden.includes(x.id))m.hidden.push(x.id);rememberHidden(x.id)}m.folders=(m.folders||[]).filter(f=>f.name!==name&&f.old!==name);m.moduleOrder=(m.moduleOrder||[]).filter(x=>x!==name);publishManagement()}
function createModule(){modal('Nouveau module',`<label>Nom du module<input id="mgNewModule" class="formfield" placeholder="26 — Mon module"></label><p>Choisis une illustration pour la carte du module</p>${coursCIconPicker("servers")}<div class="actions"><button id="mgNewModuleSave" class="btn primary">Créer le module</button></div>`);$('#mgNewModuleSave').onclick=()=>{const name=$('#mgNewModule').value.trim();if(!name)return;const m=management();m.moduleIcons=m.moduleIcons||{};m.moduleIcons[name]=$('input[name="coursCIcon"]:checked')?.value||'servers';m.folders=m.folders||[];m.folders.push({old:name,name});m.moduleOrder=m.moduleOrder||[];m.moduleOrder=[];$('#modal').close();activeFolder='';publishManagement()}}
function removeManagedCourse(id){const x=all().find(z=>z.id===id);if(!x||!confirm('Masquer/supprimer « '+x.title+' » de ton site ? Le fichier source ne sera pas effacé.'))return;const m=management();if(!m.hidden.includes(id))m.hidden.push(id);rememberHidden(id);saveManagement();if(current===id)current=null;render();publish()}
function restoreCourses(){const m=management();const hidden=m.hidden.map(id=>({id,title:(chapterSeeds.find(x=>x.id===id)||catalog.find(x=>'base:'+x.file===id)||completeModuleCatalog.find(x=>'base:'+x.file===id)||custom.pages.find(x=>x.id===id))?.title||id}));modal('Cours masqués',`<p>Réactive les cours sans perdre leurs contenus.</p>${hidden.length?hidden.map(x=>`<div class="mg-restore"><span>${esc(x.title)}</span><button class="btn" data-restore-course="${esc(x.id)}">Restaurer</button></div>`).join(''):'<p>Aucun cours masqué.</p>'}`);$('#modalBody').querySelectorAll('[data-restore-course]').forEach(b=>b.onclick=async()=>{m.hidden=m.hidden.filter(x=>x!==b.dataset.restoreCourse);forgetHidden(b.dataset.restoreCourse);$('#modal').close();await publishManagement()})}
function goto(s,id){if(s!=='tutoriels')tutorialSelected=null;if($('#search'))$('#search').value='';activeFolder='';section=s;current=id||null;activeFolder='';location.hash=id?'#page='+encodeURIComponent(id):'#'+(s==='tp'?'logitheque':s);render();resetPageScroll()}
function gotoFolder(path){if($('#search'))$('#search').value='';section='cours';current=null;activeFolder=path;location.hash='#folder='+encodeURIComponent(path);render();resetPageScroll()}
function resetPageScroll(){const main=$('#main');if(main)main.scrollTop=0;window.scrollTo(0,0)}
function restoreRouteFromHash(){const route=decodeURIComponent(location.hash.slice(1)||'accueil');current=null;activeFolder='';if(route.startsWith('page=')){current=route.slice(5);section=current.startsWith('revision:')?'fiches':(all().find(x=>x.id===current)?.kind||'cours')}else if(route.startsWith('folder=')){section='cours';activeFolder=route.slice(7)}else{section=route==='logitheque'||route==='TP'?'tp':(Object.prototype.hasOwnProperty.call(labels,route)?route:'accueil')}if($('#search'))$('#search').value='';render();resetPageScroll()}
window.addEventListener('hashchange',restoreRouteFromHash);
function moduleTopic(root){const t=String(root).toLowerCase();if(/microsoft 365|office|collaboratif/.test(t))return 'm365';if(/réseau|reseau|cisco|wifi|infrastructure/.test(t))return 'network';if(/windows|systèmes clients microsoft|systemes clients microsoft/.test(t))return 'windows';if(/linux|gnu|bash/.test(t))return 'linux';if(/sécurit|securit|pare.feu/.test(t))return 'security';if(/itil|parc|support/.test(t))return 'support';if(/virtualis|serveur|cloud/.test(t))return 'cloud';if(/sauvegarde|restauration/.test(t))return 'backup';if(/powershell|script|automatis/.test(t))return 'script';if(/supervision/.test(t))return 'monitor';if(/stage|mise en situation/.test(t))return 'practice';return 'other'}
const coursCIcons=['m365','network','windows','linux','admin','servers','practice','support','cloud','backup','security','script','monitor'];
function coursCIcon(root){const m=management();const own=m.moduleIcons?.[root];if(tssrIconLibrary.some(x=>x.id===own))return own;const t=moduleTopic(root);if(t==='m365')return 'm365';if(t==='network')return 'network';if(t==='windows')return 'windows';if(t==='linux')return /administration/i.test(root)?'admin':'linux';if(t==='security')return 'security';if(t==='support')return 'support';if(t==='cloud')return 'servers';if(t==='backup')return 'backup';if(t==='script')return 'script';if(t==='monitor')return 'monitor';if(t==='practice')return 'practice';return 'servers'}
const tssrIconCategories=['Microsoft 365','Réseau','Serveurs','Windows','Linux','Cybersécurité','Cloud','Stockage','Virtualisation','Scripting','Support','Matériel','Supervision'];
const tssrIconNames={m365:'Microsoft 365',network:'Réseaux informatiques',windows:'Windows',linux:'Linux',admin:'Administration système',servers:'Serveurs',practice:'Travaux pratiques',support:'Assistance informatique',cloud:'Cloud',backup:'Sauvegarde',security:'Cybersécurité',script:'Scripts et automatisation',monitor:'Supervision'};
const tssrLegacyCategories={m365:'Microsoft 365',network:'Réseau',windows:'Windows',linux:'Linux',admin:'Serveurs',servers:'Serveurs',practice:'Support',support:'Support',cloud:'Cloud',backup:'Stockage',security:'Cybersécurité',script:'Scripting',monitor:'Supervision'};
const tssrAppIcons=[{id:'app-word',label:'Word',category:'Microsoft 365',src:'assets/icons-apps/word.svg'},{id:'app-excel',label:'Excel',category:'Microsoft 365',src:'assets/icons-apps/excel.svg'},{id:'app-outlook',label:'Outlook',category:'Microsoft 365',src:'assets/icons-apps/outlook.svg'},{id:'app-powerpoint',label:'PowerPoint',category:'Microsoft 365',src:'assets/icons-apps/powerpoint.svg'},{id:'app-teams',label:'Teams',category:'Microsoft 365',src:'assets/icons-apps/teams.svg'},{id:'app-onedrive',label:'OneDrive',category:'Microsoft 365',src:'assets/icons-apps/onedrive.svg'},{id:'app-onenote',label:'OneNote',category:'Microsoft 365',src:'assets/icons-apps/onenote.svg'},{id:'app-sharepoint',label:'SharePoint',category:'Microsoft 365',src:'assets/icons-apps/sharepoint.svg'},{id:'app-access',label:'Access',category:'Microsoft 365',src:'assets/icons-apps/access.svg'},{id:'app-windows-server',label:'Windows Server',category:'Windows',src:'assets/icons-apps/windows-server.svg'},{id:'app-active-directory',label:'Active Directory',category:'Windows',src:'assets/icons-apps/active-directory.svg'},{id:'app-powershell',label:'PowerShell',category:'Scripting',src:'assets/icons-apps/powershell.svg'},{id:'app-debian',label:'Debian',category:'Linux',src:'assets/icons-apps/debian.svg'},{id:'app-ubuntu',label:'Ubuntu',category:'Linux',src:'assets/icons-apps/ubuntu.svg'},{id:'app-docker',label:'Docker',category:'Virtualisation',src:'assets/icons-apps/docker.svg'},{id:'app-vmware',label:'VMware',category:'Virtualisation',src:'assets/icons-apps/vmware.svg'},{id:'app-proxmox',label:'Proxmox',category:'Virtualisation',src:'assets/icons-apps/proxmox.svg'},{id:'app-dns',label:'DNS',category:'Réseau',src:'assets/icons-apps/dns.svg'},{id:'app-dhcp',label:'DHCP',category:'Réseau',src:'assets/icons-apps/dhcp.svg'},{id:'app-vlan',label:'VLAN',category:'Réseau',src:'assets/icons-apps/vlan.svg'},{id:'app-vpn',label:'VPN',category:'Cybersécurité',src:'assets/icons-apps/vpn.svg'},{id:'app-firewall',label:'Pare-feu',category:'Cybersécurité',src:'assets/icons-apps/firewall.svg'},{id:'app-wifi',label:'Wi-Fi',category:'Réseau',src:'assets/icons-apps/wifi.svg'},{id:'app-switch',label:'Switch réseau',category:'Réseau',src:'assets/icons-apps/switch.svg'},{id:'app-router',label:'Routeur',category:'Réseau',src:'assets/icons-apps/router.svg'},{id:'app-nas',label:'NAS',category:'Stockage',src:'assets/icons-apps/nas.svg'},{id:'app-backup',label:'Sauvegarde',category:'Stockage',src:'assets/icons-apps/backup.svg'},{id:'app-terminal',label:'Terminal',category:'Scripting',src:'assets/icons-apps/terminal.svg'},{id:'app-linux',label:'Linux',category:'Linux',src:'assets/icons-apps/linux.svg'},{id:'app-hyperv',label:'Hyper-V',category:'Virtualisation',src:'assets/icons-apps/hyperv.svg'}];
const tssrPremiumNames=["Switch administrable", "Serveur rack", "Serveur rack", "Serveur rack", "Serveur rack", "Bouclier de sécurité", "Cloud privé", "NAS", "Machine virtuelle", "Code source", "Boîte à outils", "Ordinateur portable", "Routeur Ethernet", "Windows Server", "Windows Server", "Windows Server", "Windows Server", "Cadenas chiffré", "Cloud public", "Disque dur", "Hyperviseur", "Git", "Diagnostic réseau", "Station de travail", "Point d’accès Wi-Fi", "Linux Debian", "Linux Debian", "Linux Debian", "Linux Debian", "Authentification MFA", "Synchronisation", "Baie de stockage", "VMware", "GitHub", "Test de connexion", "Processeur CPU", "Câblage RJ45", "Ubuntu Server", "Ubuntu Server", "Ubuntu Server", "Ubuntu Server", "Analyse des menaces", "Cloud hybride", "RAID", "Proxmox", "Python", "Analyse IP", "Mémoire RAM", "Pare-feu réseau", "Terminal", "Terminal", "Terminal", "Terminal", "Certificat TLS", "Infrastructure cloud", "Sauvegarde", "Hyper-V", "JavaScript", "Console", "Disque SSD", "VLAN", "Active Directory", "Active Directory", "Active Directory", "Active Directory", "Antivirus", "Serveur distant", "Restauration", "Docker", "HTML CSS", "Ping", "Carte réseau", "DNS", "Gestion utilisateurs", "Gestion utilisateurs", "Gestion utilisateurs", "Gestion utilisateurs", "Protection des accès", "Service SaaS", "Base de données", "Conteneur", "API REST", "Traceroute", "Carte mère", "DHCP", "PowerShell", "PowerShell", "PowerShell", "PowerShell", "Sauvegarde sécurisée", "Déploiement cloud", "Stockage SSD", "Snapshot", "Script Bash", "Scanner réseau", "Écran", "Adresse IPv4", "Bash", "Bash", "Bash", "Bash", "Audit sécurité", "Stockage cloud", "Archivage", "Cluster", "Script PowerShell", "Gestionnaire de tâches", "Clavier", "Routage", "Services système", "Services système", "Services système", "Services système", "Contrôle des ports", "Cloud réseau", "Partage réseau", "Migration VM", "Pipeline CI/CD", "Analyseur logs", "Baie de brassage", "Fibre optique", "Gestion des droits", "Gestion des droits", "Gestion des droits", "Gestion des droits", "Sécurité réseau", "Gestion cloud", "Serveur de fichiers", "Réseau virtuel", "Débogage", "Éditeur de texte", "Alimentation", "Passerelle", "GPO", "GPO", "GPO", "GPO", "Gestion des secrets", "Cloud sécurisé", "Volume logique", "Disque virtuel", "Terminal développeur", "Automatisation", "Ventilateur", "VPN", "Poste client", "Poste client", "Poste client", "Poste client", "Journal sécurité", "Cloud backup", "Réplication", "Console VM", "Base SQL", "Inventaire", "Serveur physique", "Topologie réseau", "Mise à jour", "Mise à jour", "Mise à jour", "Mise à jour", "Pare-feu", "Orchestration", "Cloud storage", "Infrastructure virtuelle", "Éditeur de code", "Maintenance"];
const tssrIconLibrary=[...tssrAppIcons,...coursCIcons.map(key=>({id:key,label:tssrIconNames[key],category:tssrLegacyCategories[key],src:`assets/cours-c-${key}.png`})),...Array.from({length:167},(_,i)=>({id:`premium-${String(i+1).padStart(3,'0')}`,label:tssrPremiumNames[i],category:tssrIconCategories[1+i%12],src:`assets/icons-premium/icon-${String(i+1).padStart(3,'0')}.svg`}))];
function tssrIconPicker(selected,name='coursCIcon') {return `<div class="tssr-picker" data-picker="${name}"><div class="tssr-picker-toolbar"><input type="search" class="formfield tssr-icon-search" placeholder="🔎 Rechercher une icône (serveur, réseau, Linux…)"><select class="formfield tssr-icon-filter"><option value="">Toutes les catégories</option>${tssrIconCategories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div><div class="tssr-icon-count">${tssrIconLibrary.length} icônes disponibles</div><div class="tssr-icon-grid">${tssrIconLibrary.map((x,i)=>`<label class="tssr-icon-item" data-category="${esc(x.category)}" data-keywords="${esc((x.label+' '+x.category+' '+x.id).toLowerCase())}" title="${esc(x.label)}"><input type="radio" name="${name}" value="${esc(x.id)}" ${selected===x.id?'checked':''}><img loading="lazy" src="${x.src}" alt="${esc(x.label)}"><small>${esc(x.label)}</small></label>`).join('')}</div></div>`}
function coursCIconPicker(selected){return tssrIconPicker(selected)}
document.addEventListener('input',e=>{if(!e.target.matches('.tssr-icon-search,.tssr-icon-filter'))return;const picker=e.target.closest('.tssr-picker');if(!picker)return;const query=picker.querySelector('.tssr-icon-search').value.toLowerCase().trim(),cat=picker.querySelector('.tssr-icon-filter').value;let count=0;picker.querySelectorAll('.tssr-icon-item').forEach(el=>{const show=(!cat||el.dataset.category===cat)&&(!query||el.dataset.keywords.includes(query));el.hidden=!show;if(show)count++});picker.querySelector('.tssr-icon-count').textContent=count+' icône(s) trouvée(s)'});
function tssrIconSource(id){const x=tssrIconLibrary.find(v=>v.id===id);return x?.src||`assets/cours-c-servers.png`}

function moduleSymbol(root){const type=moduleTopic(root);return `<img src="assets/icon3d-${type}.png" alt="" loading="lazy" decoding="async">`; }
function coursCModuleSymbol(root){return `<img src="${tssrIconSource(coursCIcon(root))}" alt="" loading="lazy" decoding="async">`; }
function card(x){return `<button class="card" data-id="${esc(x.id)}"><span class="num"><span class="course-icon">${courseIcon(x)}</span> ${esc(x.category||labels[x.kind]?.[1]||'TSSR')}</span><h3>${esc(x.title)}</h3><p>${x.readonly?'Mon programme · Cliquer pour consulter':'Mon contenu · Cliquer pour ouvrir'}</p><span class="arrow">Ouvrir →</span></button>`}
function header(t,desc,act=''){return `<div class="heading"><div><div class="eyebrow">TSSR · Espace de formation</div><h1>${esc(t)}</h1><p class="lead">${esc(desc)}</p></div>${act}</div>`}
let commandSelectedId=null;
function editPersonalNote(id){const m=management();m.notes=m.notes||[];const old=m.notes.find(n=>String(n.id)===String(id));modal(old?'Modifier ma note':'Ajouter une note',`<div class="commandform"><label>Commande ou astuce<input id="v54Cmd" class="formfield" value="${esc(old?.cmd||'')}" placeholder="Get-Command | Select *"></label><label>Explication courte<textarea id="v54Desc" class="formfield" rows="3">${esc(old?.desc||'')}</textarea></label><div class="actions"><button class="btn primary" id="v54SaveNote">☁ Enregistrer sur GitHub</button><button class="btn" id="v54CancelNote">Annuler</button></div></div>`);$('#v54CancelNote').onclick=()=>$('#modal').close();$('#v54SaveNote').onclick=async()=>{const cmd=$('#v54Cmd').value.trim(),desc=$('#v54Desc').value.trim();if(!cmd){toast('Indique une commande ou une astuce');return}if(old){old.cmd=cmd;old.desc=desc}else m.notes.unshift({id:'note-'+Date.now(),cmd,desc});$('#modal').close();await publishManagement()}}
function deletePersonalNote(id){if(!confirm('Supprimer cette note personnelle ?'))return;const m=management();m.notes=(m.notes||[]).filter(n=>String(n.id)!==String(id));publishManagement()}
const tssrStaticCourseText=new Map();
function tssrSearchNormalize(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');}
function tssrSearchText(html){const d=document.createElement('div');d.innerHTML=String(html||'');return (d.textContent||'').replace(/\s+/g,' ').trim();}
function tssrGlobalResults(term){
 const query=tssrSearchNormalize(term).trim();if(!query)return [];
 const words=query.split(/\s+/).filter(Boolean),found=[];
 function add(type,title,body,id,extra=''){
  const hay=tssrSearchNormalize(title+' '+body+' '+extra);if(!words.every(w=>hay.includes(w)))return;
  const score=(tssrSearchNormalize(title)===query?100:0)+(tssrSearchNormalize(title).includes(query)?40:0)+(tssrSearchNormalize(extra).includes(query)?12:0);
  const pos=hay.indexOf(query),plain=String(body||'');let excerpt=plain.slice(0,190);
  const idx=tssrSearchNormalize(plain).indexOf(query);if(idx>=0)excerpt=plain.slice(Math.max(0,idx-65),idx+150);
  found.push({type,title,id,excerpt,score});
 }
 for(const p of all().filter(x=>x.kind==='cours')){
  const body=tssrSearchText(p.html||tssrStaticCourseText.get(p.file)||'');add('Cours',p.title,body,p.id,p.category);
  const fiche=tssrSearchText(p.revisionHtml||'');if(fiche)add('Fiche',p.title,fiche,p.id,p.category);
 }
 for(const c of allCommands()){add('Commande',c.name||c.title||'',[(c.description||''),(c.syntax||''),(c.example||''),JSON.stringify(c.examples||[]),(c.tags||[]).join(' ')].join(' '),c.id,[c.category,c.environment,c.theme].join(' '));}
 for(const q of custom.quizzes||[]){if(!q.questions?.length)continue;add('QCM',q.title,(q.questions||[]).map(x=>x.question+' '+x.answers.join(' ')).join(' '),q.id,q.category);}
 for(const t of tutorialItems){add('Tutoriel',t.title,t.description,t.id,t.category);}
 return found.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,'fr')).slice(0,100);
}
function tssrRenderGlobalSearch(term){
 const results=tssrGlobalResults(term),types=['Cours','Fiche','Commande','QCM','Tutoriel'];
 const grouped=types.map(type=>({type,items:results.filter(r=>r.type===type)})).filter(x=>x.items.length);
 $('#view').innerHTML=header('Recherche globale',`Résultats pour « ${esc(term)} » · ${results.length} résultat(s)`)+`<section class="tssr-global-results"><div class="tssr-global-summary">${types.map(t=>`<span>${esc(t)} : <b>${results.filter(r=>r.type===t).length}</b></span>`).join('')}</div>${grouped.map(group=>`<div class="tssr-search-group"><h2>${esc(group.type)} <small>${group.items.length}</small></h2><div class="tssr-search-grid">${group.items.map(r=>`<button type="button" class="tssr-search-result" data-global-type="${esc(r.type)}" data-global-id="${esc(r.id)}"><strong>${esc(r.title)}</strong><small>${esc(r.excerpt||'Ouvrir le résultat')}</small><span>Ouvrir →</span></button>`).join('')}</div></div>`).join('')||'<p class="tssr-search-empty">Aucun résultat. Essaie un autre terme ou une commande.</p>'}</section>`;
}
// V79 : correction ciblée du chapitre historique dont le HTML a perdu sa structure.
// Ne modifie ni les données enregistrées, ni les fiches, ni le rendu des autres cours.
async function tssrRenderArchivedCourse(page){
 const dest=document.querySelector('#articleContent');if(!dest)return;
 const raw=String(page.rawMarkdown||'');
 const match=raw.match(/===\s*COURS COMPLET\s*===([\s\S]*?)(?====\s*FICHE DE R[ÉE]VISION\s*===|$)/i);
 if(match&&match[1].trim()){
  dest.innerHTML=DOMPurify.sanitize(marked.parse(match[1].trim()));return;
 }
 // Ne substituer la source de secours QUE si l'ancien cours est toujours aplati.
 const html=String(page.html||'');
 const flat=/<p[^>]*>[^<]{100,}1\.\s*Différence entre archiver et compresser/i.test(html)||
  (/ArchiverCompresser|OptionFonction|fichiersRéduit/.test(html)&&!/<table\b/i.test(html));
 if(!flat){dest.innerHTML=tssrDisplayHtml(html);return}
 try{const r=await fetch('assets/cours-archivage-structure.md',{cache:'no-store'});if(!r.ok)throw Error('source');
 dest.innerHTML=DOMPurify.sanitize(marked.parse(await r.text()));}
 catch(e){dest.innerHTML=tssrDisplayHtml(html)}
}
function render(){if(section!=='accueil')document.querySelector('#sidebar .industrial-side-stats')?.remove();document.body.classList.remove('tssr-current-module-gold');if(current){try{const last=all().find(x=>x.id===current&&x.kind==='cours');if(last){let history=[];try{history=JSON.parse(localStorage.getItem('tssr-recent-courses-v203')||'[]')}catch(e){}if(!Array.isArray(history))history=[];const previous=localStorage.getItem('tssr-last-course-id');localStorage.setItem('tssr-recent-courses-v203',JSON.stringify([...new Set([last.id,...history,previous].filter(Boolean))].slice(0,12)));localStorage.setItem('tssr-last-course-id',last.id)}}catch(e){}}document.body.classList.toggle('home-network',section==='accueil'&&!current);nav();let v=$('#view'),a=all(),q=$('#search').value.toLowerCase().trim();if(q){current=null;tssrRenderGlobalSearch($('#search').value.trim());return;}if(current?.startsWith('revision:')){showRevision(sourceId(current));return}if(current){let p=a.find(x=>x.id===current);if(!p){current=null;return render()}v.innerHTML=header(p.title,p.category||'Mon espace TSSR',`<div class="actions"><button class="btn primary" data-edit="${esc(p.id)}">✎ ${p.readonly?'Rédiger mon cours':'Modifier'}</button><button class="btn" data-manage-course="${esc(p.id)}">⚙ Titre · Dossier · Image</button><button class="btn warn" data-hide-course="${esc(p.id)}">Retirer</button></div>`)+`<div class="tssr-chapter-badge" aria-label="Illustration du chapitre"><img src="${esc(tssrHeroFor(p))}" alt="Illustration de ${esc(p.title)}"></div>`+`<nav class="tssr-course-tabs" aria-label="Sections du chapitre"><button type="button" class="tssr-v95-edit-btn" data-edit="${esc(p.id)}" title="Ouvrir l’éditeur et importer un chapitre complet">✎ ${p.readonly?'Rédiger mon cours':'Modifier le cours / Importer'}</button><button class="active" data-course-tab="cours" data-course-id="${esc(p.id)}">📘 Cours complet</button><button data-course-tab="fiche" data-course-id="${esc(p.id)}">▤ Fiche de révision</button><button data-course-tab="qcm" data-course-id="${esc(p.id)}">☑ QCM</button></nav>`+`<article class="article"><div class="articlebar"><span class="pill">${esc(labels[p.kind]?.[1]||'Cours')}</span><span class="muted">${p.readonly?'Chapitre à personnaliser':'Mon cours'}</span></div><div class="content" id="articleContent">Chargement…</div></article>`;if(p.readonly&&p.file){fetch(p.file).then(r=>{if(!r.ok)throw Error('Cours introuvable');return r.text()}).then(t=>{tssrSetReading(p,DOMPurify.sanitize(marked.parse(stripFrontmatter(t))))}).catch(()=>{$('#articleContent').textContent='Impossible de charger le cours.'})}else{if(p.id==='chapter:05:12')tssrRenderArchivedCourse(p);else tssrSetReading(p,tssrDisplayHtml(p.html||'<p>Chapitre prêt à compléter. Clique sur « Rédiger mon cours » pour rédiger ton cours.</p>'))}return}
if(section==='tutoriels'){tutorialRender();return}
if(section==='homelab'){v.innerHTML=header('Homelab','Ton laboratoire informatique personnel')+`<section class="homelab-coming"><div class="homelab-visual"><img src="assets/cours-c-servers.png" alt="Serveurs du laboratoire"></div><div><span class="homelab-tag">PROCHAINEMENT</span><h2>Ton Homelab prend forme.</h2><p>Un espace dédié à tes machines virtuelles, serveurs, réseaux et expérimentations TSSR.</p><div class="homelab-status"><span></span> En préparation</div></div></section>`;return}
if(section==='accueil'){
 let lastCourse=null;try{lastCourse=all().find(x=>x.id===localStorage.getItem('tssr-last-course-id')&&x.kind==='cours')}catch(e){}
 let recentCourses=[];try{const ids=JSON.parse(localStorage.getItem('tssr-recent-courses-v203')||'[]');recentCourses=ids.filter(id=>id!==lastCourse?.id).map(id=>a.find(x=>x.id===id&&x.kind==='cours')).filter(Boolean).slice(0,2)}catch(e){}
 const recentMarkup=`<div class="v203-recent"><h3>Consultés récemment</h3>${recentCourses.length?recentCourses.map(x=>`<button type="button" data-id="${esc(x.id)}"><span><b>${esc(x.title)}</b><small>${esc(x.category||'Cours')}</small></span><span aria-hidden="true">›</span></button>`).join(''):'<p>Les prochains cours consultés apparaîtront ici.</p>'}</div>`;
 const news=(window.TSSR_NEWS||[]).slice(0,3);
 const groups=[['Linux','linux'],['PowerShell','powershell'],['CMD','cmd'],['Réseau','reseau']];
 const cmdExamples={linux:[['ip','','a'],['ip','','r'],['cat','','/etc/resolv.conf'],['systemctl','','restart nom.service'],['journalctl','-u','nom.service -f']],powershell:[['Get-Service','',''],['Get-Process','',''],['Test-Connection','-ComputerName','localhost']],cmd:[['ipconfig','/all',''],['ping','','127.0.0.1'],['netstat','-ano','']],reseau:[['ping','-c','4 8.8.8.8'],['traceroute','','8.8.8.8'],['nslookup','','example.org']]};
 const cmdRows=Object.entries(cmdExamples).map(([key,items])=>`<div class="industrial-cmd-list" data-command-group="${key}" ${key==='linux'?'':'hidden'}>${items.map(([command,option,arg])=>`<div class="industrial-command"><code><span class="industrial-syntax-command">${esc(command)}</span> ${option?`<span class="industrial-syntax-option">${esc(option)}</span>`:''} ${arg?`<span class="industrial-syntax-argument">${esc(arg)}</span>`:''}</code><button type="button" class="industrial-copy" data-copy-command="${esc([command,option,arg].filter(Boolean).join(' '))}" title="Copier la commande">⧉</button></div>`).join('')}</div>`).join('');
 const roots200=[...new Set([...a.filter(x=>x.kind==='cours').map(x=>rootCategory(x.category)),...(management().folders||[]).map(f=>f.name)])];
 const qs200=(custom.quizzes||[]).filter(x=>x.questions?.length);let hist200={};try{hist200=JSON.parse(localStorage.getItem('tssr-quiz-history-v81')||'{}')}catch(e){}const done200=qs200.filter(x=>hist200[x.id]).length, finished200=roots200.filter(root=>moduleFinished(a.filter(x=>x.kind==='cours'&&rootCategory(x.category)===root),root)).length;
 const bar200=(label,n,total)=>`<div class="v200-progress"><span>${label}</span><b>${n} / ${total}</b><progress max="${total||1}" value="${n}"></progress></div>`;
 v.innerHTML=`<div class="v54-home industrial-home"><div class="industrial-hero"><div class="industrial-hero-copy"><span class="industrial-eyebrow">CENTRE DE FORMATION · SYSTÈMES & RÉSEAUX</span><h1><span class="industrial-hero-brand">TSSR</span><span class="industrial-hero-title">ESPACE FORMATION<small>Technicien Supérieur Systèmes et Réseaux</small></span></h1><p>Apprendre <i>•</i> Administrer <i>•</i> Dépanner <i>•</i> Sécuriser</p></div><div class="industrial-hero-stamp">SYS / NET<br><strong>OPERATOR</strong></div></div>
 <h2 class="v204-title"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M3 21V13h4v8zM10 21V8h4v13zM17 21V3h4v18z"/></svg> Tableau de bord</h2><div class="v200-metrics"><div><svg class="metric-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15"/></svg><b>${roots200.length}</b><span class="metric-label">Modules</span></div><div><svg class="metric-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6"/></svg><b>${revisionCourses().filter(x=>x.chapter).length}</b><span class="metric-label">Fiches</span></div><div><svg class="metric-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/></svg><b>${done200} / ${qs200.length}</b><span class="metric-label">QCM réalisés</span></div><div><svg class="metric-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6"/></svg><b id="v23-downloads">0</b><span class="metric-label">Téléchargements</span></div><div><svg class="metric-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg><b id="tssr-views" title="Navigateurs distincts depuis activation du compteur partagé">—</b><span class="metric-label">Visiteurs</span></div><div class="tut-metric" data-sec="tutoriels" role="button" tabindex="0" onkeydown="if(event.key==='Enter')this.click()"><svg class="metric-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg><b>${tutorialLoaded?tutorialItems.length: '—'}</b><span class="metric-label">Tutoriels</span></div></div>
 <div class="industrial-workspace"><section class="v54-panel v200-resume"><h2><svg class="v204-panel-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6"/></svg>Reprendre mon apprentissage</h2><div class="v200-resume-body"><img src="${esc(lastCourse&&/microsoft|windows/i.test(lastCourse.category)?'assets/icon3d-windows.png':'assets/icon3d-linux.png')}" alt=""><div><small>${lastCourse?'Dernier cours consulté':'Commencer à apprendre'}</small><h3>${esc(lastCourse?.title||'Choisir un module')}</h3><p>${esc(lastCourse?.category||'Retrouve tous les cours TSSR.')}</p><button class="btn primary" ${lastCourse?`data-id="${esc(lastCourse.id)}"`:'data-sec="cours"'}>Reprendre le cours →</button></div></div>${recentMarkup}</section><section class="v54-panel industrial-journal"><div class="v54-heading"><div><span class="industrial-overline">▣ VEILLE TECHNOLOGIQUE</span><h2><svg class="v204-panel-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h16v18H4zM8 7h8M8 11h8M8 15h5"/></svg>Le Journal TSSR</h2></div><button data-sec="journal">Tout le journal →</button></div><p class="industrial-panel-intro">Actualités IT, cybersécurité, infrastructure et réseaux.</p><div class="v54-news">${news.length?news.map(n=>v57NewsCard(n,true)).join(''):'<p>Les actualités apparaîtront après la première mise à jour automatique.</p>'}</div></section>
 <section class="v54-panel industrial-commands"><div class="v54-heading"><div><span class="industrial-overline">⌁ MÉMENTO TECHNIQUE</span><h2><svg class="v204-panel-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h18v16H3zM7 8l4 4-4 4M13 16h4"/></svg>Commandes essentielles</h2></div><button data-sec="commandes">Bibliothèque →</button></div><div class="industrial-tabs" role="group" aria-label="Famille de commandes">${groups.map(([label,key],i)=>`<button type="button" class="industrial-tab ${i===0?'active':''}" data-industrial-tab="${key}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>${cmdRows}<p class="industrial-command-note">Commande <span class="industrial-syntax-command">bleue</span> · option <span class="industrial-syntax-option">rouge</span> · argument <span class="industrial-syntax-argument">orange</span> · <span class="v200-extra">option non vue en cours</span></p></section><section class="v54-panel v200-progress-panel"><h2><svg class="v204-panel-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20v-6M10 20V9M16 20V4M22 20H2"/></svg>Ma progression</h2>${bar200('Modules terminés',finished200,roots200.length)}${bar200('QCM réalisés',done200,qs200.length)}<button class="btn" data-sec="cours">Voir les modules →</button></section><section class="v54-panel v200-daily"><h2><svg class="v204-panel-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3M12 18h.01"/></svg>Question du jour</h2><div id="v200-question"></div></section><section class="v54-panel v200-quick"><h2><svg class="v204-panel-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 10-12h-7z"/></svg>Accès rapides</h2><div class="v200-quick-grid"><button data-sec="homelab">▣ Homelab</button><button id="v200-github">GitHub</button><a href="outils/01_Calculateur_IPv4.html">IPv4</a><a href="outils/02_Convertisseur_Bases.html">Bases</a></div><small>Lectures journal : <b id="v54-reads">0</b></small></section></div></div>`;
 document.querySelector('#sidebar .industrial-side-stats')?.remove();
 const daily=[['Quelle commande affiche les adresses IP sous Linux ?',['ipconfig','ip a','netstat'],'ip a'],['Quelle commande affiche le répertoire courant ?',['pwd','cd','ls'],'pwd'],['Quelle commande affiche le contenu d’un fichier texte ?',['mkdir','cat','rm'],'cat'],['Quelle commande affiche les routes Linux ?',['ip r','ipconfig','whoami'],'ip r']];const day=Math.floor(Date.now()/86400000),question=daily[day%daily.length],host=v.querySelector('#v200-question');host.innerHTML=`<p>${esc(question[0])}</p>${question[1].map(x=>`<label><input type="radio" name="v200-daily" value="${esc(x)}"> ${esc(x)}</label>`).join('')}<button class="btn primary" type="button">Valider</button><p role="status"></p>`;host.querySelector('button').onclick=()=>{const choice=host.querySelector('input:checked');host.querySelector('[role=status]').textContent=!choice?'Choisis une réponse.':choice.value===question[2]?'Bonne réponse !':'Réponse : '+question[2]};v.querySelector('#v200-github').onclick=()=>githubModal();
 v.querySelectorAll('[data-industrial-tab]').forEach(btn=>btn.addEventListener('click',()=>{v.querySelectorAll('[data-industrial-tab]').forEach(t=>{const active=t===btn;t.classList.toggle('active',active);t.setAttribute('aria-pressed',String(active))});v.querySelectorAll('[data-command-group]').forEach(el=>el.hidden=el.dataset.commandGroup!==btn.dataset.industrialTab)}));
 v.querySelectorAll('[data-copy-command]').forEach(btn=>btn.addEventListener('click',()=>{const txt=btn.dataset.copyCommand;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt).then(()=>{btn.textContent='✓';setTimeout(()=>btn.textContent='⧉',1200)}).catch(()=>{});}));
 try{const reads=$('#v54-reads');if(reads)v57NewsCount()}catch(e){}return;
}
if(section==='carnet'){section='accueil';render();return;}
if(false){
 const notes=management().notes||[];
 v.innerHTML=header('Mon carnet TSSR','Mes commandes, raccourcis et astuces personnelles.',`<button class="btn primary" id="v54AddNote">＋ Ajouter une note</button>`)+`<div class="v54-carnet"><input class="formfield" id="v54NoteSearch" placeholder="Rechercher une commande ou une astuce…"><div id="v54NoteList">${notes.map(n=>`<article class="v54-note-card" data-search="${esc((n.cmd+' '+n.desc).toLowerCase())}"><div><code>${esc(n.cmd)}</code><p>${esc(n.desc)}</p></div><div><button data-copy-note="${esc(n.cmd)}" title="Copier">Copier</button><button data-edit-note="${esc(n.id)}">Modifier</button><button data-remove-note="${esc(n.id)}">Supprimer</button></div></article>`).join('')||'<p>Ton carnet est vide. Ajoute ta première note !</p>'}</div></div>`;
 $('#v54NoteSearch').oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.v54-note-card').forEach(el=>el.hidden=!el.dataset.search.includes(q))};$('#v54AddNote').onclick=()=>editPersonalNote();return;
}
if(section==='journal'){
 v58TrackJournalVisit();
 const news=window.TSSR_NEWS||[];
 const saved=v57Bookmarks();
 const items=[...news,...saved.filter(b=>!news.some(n=>n.url===b.url))];
 v.innerHTML=header('Le Journal TSSR','Veille technologique en français · Articles à conserver et sources originales.')+`<div class="v54-journal v57-journal"><div class="v57-journal-toolbar"><input id="v54NewsSearch" class="formfield" type="search" placeholder="Rechercher un sujet, une source, une catégorie…"><select id="v57NewsFilter" class="formfield"><option value="all">Toutes les actualités</option><option value="saved">★ Mes articles sauvegardés (${saved.length})</option>${[...new Set(items.map(n=>n.category).filter(Boolean))].map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div><p class="v57-news-hint">Titres et résumés issus des flux des éditeurs · Clique sur « Lire la source » pour consulter l'article complet.</p><div id="v54NewsItems">${items.map(n=>`<div class="v57-filter-item" data-category="${esc(n.category||'')}" data-saved="${saved.some(b=>b.url===n.url)?'yes':'no'}" data-search="${esc((n.title+' '+n.category+' '+n.source+' '+(n.summary||'')).toLocaleLowerCase('fr'))}">${v57NewsCard(n)}</div>`).join('')||'<p>Journal en attente de la première collecte automatique.</p>'}</div></div>`;
 const filter=()=>{const q=$('#v54NewsSearch').value.toLocaleLowerCase('fr').trim(),cat=$('#v57NewsFilter').value;document.querySelectorAll('.v57-filter-item').forEach(el=>el.hidden=!(el.dataset.search.includes(q)&&(cat==='all'||(cat==='saved'?el.dataset.saved==='yes':el.dataset.category===cat))));};
 $('#v54NewsSearch').oninput=filter;$('#v57NewsFilter').onchange=filter;return;
}

if(section==='fiches'){
 current=null;activeFolder='';
 // La bibliothèque des fiches est une vue des chapitres existants : aucune copie ni saisie supplémentaire.
 const courses=revisionCourses().filter(x=>x.chapter); // Chaque chapitre possède une fiche, même encore vide.
 const roots=[...new Set(courses.map(x=>rootCategory(x.category)))].sort((a,b)=>moduleSort(a,b));
 const groupHtml=roots.map((root,moduleIndex)=>{
   const chapters=courses.filter(x=>rootCategory(x.category)===root).sort(compareChapters);
   return `<section class="v54-revgroup" data-search="${esc(root.toLowerCase())}"><div class="tssr-rev-heading"><span class="tssr-rev-illustration">${coursCModuleSymbol(root)}</span><div><small>MODULE ${String(moduleIndex+1).padStart(2,'0')}</small><h2>${esc(root.replace(/^\d+\s*[—–-]\s*/,''))}</h2><p>${chapters.length} fiche${chapters.length>1?'s':''} de révision · ${chapters.filter(x=>!x.revisionHtml?.trim()).length} à compléter</p></div></div><div class="tssr-rev-cards">${chapters.map((x,i)=>`<button data-revision="${esc(x.id)}" class="v54-revlink" data-search="${esc((root+' '+x.title).toLowerCase())}"><span class="tssr-rev-card-index">CHAPITRE ${String(i+1).padStart(2,'0')}</span><span class="tssr-rev-card-icon">${courseIcon(x)}</span><strong>${esc(x.title)}</strong><b>${x.revisionHtml?.trim()?'Consulter la fiche':'Fiche à compléter'} <span>➜</span></b></button>`).join('')}</div></section>`;
 }).join('');
 v.innerHTML=header('Fiches de révision','Toutes les fiches de tes chapitres, classées par module. Une fiche est liée à son cours, sans doublon.')+`<div class="v54-revisions"><input class="formfield" id="v54RevisionSearch" type="search" placeholder="Rechercher une fiche ou un module…"><div id="v54RevisionResults">${groupHtml||'<div class="article"><h2>Aucune fiche disponible</h2><p>Importe un chapitre avec une section FICHE DE RÉVISION : elle apparaîtra automatiquement ici.</p><button class="btn primary" data-sec="cours">Parcourir les cours</button></div>'}</div></div>`;
 $('#v54RevisionSearch').oninput=e=>{const q=e.target.value.toLowerCase().trim();document.querySelectorAll('.v54-revlink').forEach(el=>el.hidden=!el.dataset.search.includes(q));document.querySelectorAll('.v54-revgroup').forEach(el=>el.hidden=![...el.querySelectorAll('.v54-revlink')].some(x=>!x.hidden))};return;
}

if(section==='cours'&&!activeFolder&&!q){const roots=[...new Set([...a.filter(x=>x.kind==='cours').map(x=>rootCategory(x.category)),...(management().folders||[]).map(f=>f.name)])].sort((x,y)=>moduleSort(x,y));v.innerHTML=header('Cours','Choisis un module TSSR pour afficher ses chapitres.',`<div class="actions"><button class="btn primary" id="newPage">＋ Ajouter un cours</button><button class="btn" id="createModule">＋ Module</button><button class="btn" id="restoreCourses">Cours masqués</button></div>`)+`<div class="grid module-grid course-library-grid">${roots.map((root,moduleIndex)=>{const group=a.filter(x=>x.kind==='cours'&&rootCategory(x.category)===root),chap=moduleChapters(group),finished=moduleFinished(group,root);return `<div class="mg-module-tile ${finished?'tssr-module-finished':''}"><button class="card module-card ${finished?'tssr-gold-complete':''}" style="${finished?'border:2px solid #f4c75c!important;box-shadow:0 0 0 1px rgba(255,219,125,.75),0 0 21px 5px rgba(244,181,48,.56),inset 0 0 14px rgba(255,197,70,.1)!important;':''}" data-topic="${moduleTopic(root)}" data-folder="${esc(root)}"><span class="module-card-top"><span class="module-index">${esc(String(moduleNumber(root)).padStart(2,'0'))}</span><span class="module-art">${coursCModuleSymbol(root)}</span></span><h3>${esc(root.replace(/^\d{1,2}\s*[—–-]\s*/,''))}</h3><span class="module-card-footer"><span>${chap.length} chapitre${chap.length>1?'s':''}</span><span class="tssr-module-progress"><span class="tssr-module-status ${finished?'is-done':''}">${finished?'Terminé':chap.length===0?'Pas commencé':chap.some(isChapterWritten)?'En cours':'Pas commencé'}</span><span class="tssr-module-track"><span style="width:${chap.length?Math.round(chap.filter(isChapterWritten).length/chap.length*100):0}%"></span></span></span><span class="module-enter" aria-hidden="true">›</span></span></button><button class="tssr-gold-admin" data-gold-module="${esc(root)}" title="${finished?'Retirer le halo doré':'Passer ce module en doré'}" aria-label="${finished?'Retirer le halo doré':'Passer ce module en doré'}">${finished?'★':'☆'}</button><button class="mg-module-edit" data-manage-module="${esc(root)}" title="Modifier ce module" aria-label="Modifier ce module">✎</button><button class="v54-module-remove" data-remove-module="${esc(root)}" title="Supprimer ce module" aria-label="Supprimer ce module">×</button></div>`}).join('')}</div>`;return}
if(section==='cours'&&activeFolder&&!q){
 const chapters=a.filter(x=>x.kind==='cours'&&x.chapter&&rootCategory(x.category)===activeFolder).sort(compareChapters);
 v.innerHTML=header(activeFolder,'Choisis un chapitre pour consulter son cours, sa fiche ou son QCM.',`<div class="actions"><button class="btn primary" id="manageChapters">☷ Gérer les chapitres</button><button class="btn" id="addChapter">＋ Ajouter un chapitre</button><button class="btn" data-sec="cours">← Modules</button></div>`)+
 `<section class="tssr-spectrum"><div class="tssr-spectrum-head"><div><span class="tssr-spectrum-eyebrow">SOMMAIRE DU MODULE</span><strong>${chapters.length} chapitres</strong></div><span class="tssr-spectrum-art">${coursCModuleSymbol(activeFolder)}</span></div><div class="tssr-chapter-search tssr-spectrum-search"><span>⌕</span><input type="search" id="tssrChapterSearch" placeholder="Rechercher un chapitre…" aria-label="Rechercher un chapitre"></div><div id="tssrChapterList" class="tssr-chapter-list tssr-spectrum-list">${chapters.map((x,i)=>`<article class="tssr-chapter-row tssr-spectrum-row" data-chapter-search="${esc(x.title.toLowerCase())}"><span class="tssr-spectrum-number">${String(i+1).padStart(2,'0')}</span><div class="tssr-spectrum-info"><button class="tssr-spectrum-title" data-id="${esc(x.id)}">${esc(x.title)}</button><span class="tssr-spectrum-status ${isChapterWritten(x)?'is-written':''}">${isChapterWritten(x)?'● Cours rédigé':'○ À compléter'}</span></div><div class="tssr-spectrum-links"><button data-id="${esc(x.id)}" class="tssr-spectrum-action tssr-spectrum-course" title="Ouvrir le cours"><span class="tssr-spectrum-icon">▤</span><span>Cours</span></button><button data-revision="${esc(x.id)}" class="tssr-spectrum-action tssr-spectrum-fiche" title="Ouvrir la fiche de révision"><span class="tssr-spectrum-icon">✦</span><span>Fiche</span></button><button data-chapter-qcm="${esc(x.id)}" class="tssr-spectrum-action tssr-spectrum-qcm" title="Ouvrir le QCM"><span class="tssr-spectrum-icon">✓</span><span>QCM</span></button></div><div class="tssr-spectrum-admin"><button data-manage-course="${esc(x.id)}" title="Modifier le chapitre" aria-label="Modifier ${esc(x.title)}">✎</button><button data-hide-course="${esc(x.id)}" title="Retirer le chapitre" aria-label="Retirer ${esc(x.title)}">×</button></div></article>`).join('')}</div></section>`;
 const search=$('#tssrChapterSearch');if(search)search.oninput=()=>{const q=search.value.toLocaleLowerCase('fr').trim();document.querySelectorAll('.tssr-chapter-row').forEach(el=>el.hidden=!el.dataset.chapterSearch.includes(q))};
 $('#addChapter').onclick=()=>{manageChapters(activeFolder,true);};$('#manageChapters').onclick=()=>manageChapters(activeFolder);return;
}

if(section==='quiz'){
 const roots=[...new Set(a.filter(x=>x.kind==='cours').map(x=>rootCategory(x.category)))].sort(moduleSort);
 const qs=custom.quizzes.map(x=>({...x,category:folderParts(x.category).map((part,i)=>i===0?managedFolder(part):part).join(' / ')})).filter(x=>Array.isArray(x.questions)&&x.questions.length>0&&(!activeFolder||rootCategory(x.category)===activeFolder));
 const history=JSON.parse(localStorage.getItem('tssr-quiz-history-v81')||'{}');
 const stateOf=x=>!history[x.id]?'todo':history[x.id].score<70?'redo':'done';
 const filtered=qs.filter(x=>(quizFilter==='all'||stateOf(x)===quizFilter)&&(!q||(x.title+' '+x.category).toLowerCase().includes(q)));
 const stats=[['Tous',qs.length,'all'],['À faire',qs.filter(x=>stateOf(x)==='todo').length,'todo'],['Terminés',qs.filter(x=>stateOf(x)==='done').length,'done'],['À refaire',qs.filter(x=>stateOf(x)==='redo').length,'redo']];
 v.innerHTML=header(activeFolder?'QCM — '+activeFolder:'QCM interactifs','Entraîne-toi par module et retrouve tes résultats.',`<div class="actions">${activeFolder?'<button class="btn" data-quiz-category="">← Tous les modules</button>':''}<button class="btn primary" id="newQuiz">＋ Nouveau QCM</button></div>`)+`<div class="v81-quiztabs">${stats.map(([t,n,k])=>`<button class="${quizFilter===k?'selected':''}" data-q-filter="${k}">${t} <b>${n}</b></button>`).join('')}</div>`+
 (!activeFolder?`<div class="v81-qmodules">${roots.filter(root=>qs.some(x=>rootCategory(x.category)===root)).map(root=>{const rows=filtered.filter(x=>rootCategory(x.category)===root),allRows=qs.filter(x=>rootCategory(x.category)===root),done=allRows.filter(x=>history[x.id]);return `<button class="v81-qmodule" data-quiz-category="${esc(root)}" data-topic="${moduleTopic(root)}"><span class="v81-qnumber">${esc(String(moduleNumber(root)).padStart(2,'0'))}</span><span class="v81-qicon">${moduleSymbol(root)}</span><b>${esc(root.replace(/^\d{1,2}\s*[—–-]\s*/,''))}</b><span class="v81-qcount">${allRows.length} QCM</span><span class="v81-qtrack"><span style="width:${allRows.length?Math.round(done.length/allRows.length*100):0}%"></span></span><small>${done.length} réalisé(s) · ${allRows.length-done.length} à faire</small><span class="v81-qarrow">Ouvrir →</span></button>`}).join('')}</div>`:
 `<div class="v81-qitems">${filtered.map(x=>`<div class="v81-qitem"><button data-quiz="${esc(x.id)}"><b>${esc(x.title)}</b><small>${x.questions.length} questions · ${history[x.id]?'Dernier résultat : '+history[x.id].score+'%':'À faire'}</small></button><button data-edit-quiz="${esc(x.id)}">Modifier</button><button data-delete-quiz="${esc(x.id)}">Supprimer</button></div>`).join('')||'<div class="empty">Aucun QCM dans cette sélection.</div>'}</div>`);return}

if(section==='commandes'){
 const commands=[...(window.TSSR_COMMANDES_V6||[]),...allCommands()];
 const classify=x=>{if(['Vim','Bash','Linux — Administration','PowerShell','CMD'].includes(x.category))return x.category;const n=String(x.name||'').toLowerCase(),e=String(x.environment||'').toLowerCase(),c=String(x.category||'').toLowerCase();if(/vim|vi editor/.test(n)||n==='vi')return 'Vim';if(/powershell|pwsh/.test(e)||/^(get|set|new|remove|test|start|stop|restart|enable|disable|invoke|select|where|format|export|import)-/i.test(x.name||''))return 'PowerShell';if(/cmd|windows/.test(e))return 'CMD';if(/bash|shell|linux|gnu/.test(e)){if(/^(apt|apt-get|apt-cache|dpkg|systemctl|journalctl|mount|umount|fdisk|lsblk|lv|vg|pv|ip|ss|nmcli|useradd|usermod|groupadd|passwd|chown|chmod|crontab|service|hostnamectl|timedatectl|ufw|iptables|parted|mkfs|fsck|swapon|swapoff)/.test(n))return 'Linux — Administration';return 'Bash'}return 'Linux — Administration'};
 const groups=['Toutes','Vim','Bash','Linux — Administration','PowerShell','CMD'];
 const escapeText=s=>esc(String(s??''));
 const merged=new Map();for(const x of commands){const group=classify(x),key=group+'|'+String(x.name||'').toLowerCase();if(!x.name)continue;if(!merged.has(key))merged.set(key,{...x,group,options:[...(x.options||[]).filter(o=>o.meaning&&!/consulter le contexte|option présente dans un exemple|à compléter/i.test(o.meaning))],examples:[]});else{const y=merged.get(key);for(const opt of x.options||[])if(opt.meaning&&!/consulter le contexte|option présente dans un exemple|à compléter/i.test(opt.meaning)&&!y.options.some(z=>z.flag===opt.flag))y.options.push(opt);if((!y.description||/Commande relevée|Exemple issu|Commande présente/.test(y.description))&&x.description)y.description=x.description;if((!y.syntax||/\[options\] \[arguments\]$/.test(y.syntax))&&x.syntax)y.syntax=x.syntax;for(const o of x.options||[]){const z=y.options.find(z=>z.flag===o.flag);if(z&&/à compléter/.test(z.meaning||'')&&!/à compléter/.test(o.meaning||''))z.meaning=o.meaning}}const y=merged.get(key);for(const sample of [x.example,...(x.examples||[])])if(sample&&typeof sample==='string'&&!y.examples.includes(sample))y.examples.push(sample)}
 const items=[...merged.values()].sort((a,b)=>a.name.localeCompare(b.name,'fr'));
 const colorCode=(s,group='')=>{
  const raw=String(s||'');
  const actions=new Set('update upgrade dist-upgrade full-upgrade install reinstall remove purge autoremove autoclean clean download source build-dep check satisfy show search list policy depends rdepends start stop restart reload enable disable status mask unmask daemon-reload link addr address route neigh neighbour add del delete replace get set up down flush edit create config help version'.split(' '));
  const tokens=raw.match(/(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\S+)/g)||[];
  return tokens.map((t,i)=>{
   let cls='cmdref-arg';
   if(i===0)cls='cmdref-cmd';
   else if(/^--?[\w-]+/.test(t)||/^\[--?[\w-]+/.test(t)||/^\[?(?:options?|option\(s\)|flags?)\]?$/i.test(t)||actions.has(t.toLowerCase())||/^:[a-z]/i.test(t))cls='cmdref-opt';
   else if(/^\[?\/?(?:[a-z][a-z0-9_-]*\/)+/i.test(t))cls='cmdref-arg';
   return '<span class="'+cls+'">'+escapeText(t)+'</span>';
  }).join(' ');
 };
 const optionTokens=x=>String(x||'').trim().split(/\s+/).filter(Boolean);
 const explainExample=(sample,entry)=>{
  const words=optionTokens(sample),expl=[];
  const first=words[0]||'';
  if(!first)return '';
  const matched=(entry.options||[]).filter(o=>{
   const flag=String(o.flag||'').trim();if(!flag)return false;
   if(words.includes(flag))return true;
   if(/^-[a-zA-Z]$/.test(flag))return words.some(w=>/^-[a-zA-Z]{2,}$/.test(w)&&w.slice(1).includes(flag.slice(1)));
   return false;
  }).slice(0,3);
  for(const opt of matched){const meaning=String(opt.meaning||'').trim();if(meaning&&!expl.includes(meaning))expl.push(meaning.replace(/[.;]$/,''));}
  if(expl.length)return 'Effet des options : '+expl.join(' ; ')+'.';
  return 'Exemple de syntaxe à adapter à votre environnement ; consulter les options ci-dessus pour les effets précis.';
 };
 const displayExamples=x=>{
  const unique=[];for(const e of x.examples||[]){const sample=String(e||'').trim();if(!sample||sample.length>180||sample.includes('\n')||unique.includes(sample))continue;unique.push(sample)}
  const substantial=unique.filter(e=>e!==x.name&&e.split(/\s+/).length>1);
  return (substantial.length?substantial:unique).slice(0,5);
 };
 const extractArgs=syntax=>{
  const out=[];const found=String(syntax||'').match(/<[^>]+>|\[(?:chemin|fichier|répertoire|repertoire|nom|utilisateur|groupe|paquet|adresse|destination|source|argument(?:s)?|paramètre(?:s)?|parametre(?:s)?)[^\]]*\]/gi)||[];
  for(const a of found){if(!out.includes(a))out.push(a)}return out.slice(0,8);
 };
 const argMeaning=a=>{
  const t=a.toLowerCase();if(/chemin|répertoire|repertoire|destination|source/.test(t))return 'Chemin vers le fichier ou répertoire concerné, selon la commande.';
  if(/fichier/.test(t))return 'Nom ou chemin du fichier concerné.';
  if(/utilisateur|nom/.test(t))return 'Nom de l’utilisateur ou de l’élément concerné.';
  if(/groupe/.test(t))return 'Nom du groupe concerné.';
  if(/paquet/.test(t))return 'Nom du paquet à traiter.';
  if(/adresse/.test(t))return 'Adresse à renseigner selon le contexte.';
  return 'Valeur à fournir à la commande ; sa signification dépend de la syntaxe.';
 };
 const caution=x=>{
  const name=String(x.name||'').toLowerCase();
  if(/^(rm|rmdir|mkfs|fdisk|parted|dd|wipefs)$/.test(name))return 'Attention : certaines utilisations modifient ou suppriment des données. Vérifier les arguments et la cible avant exécution.';
  if(/^(userdel|groupdel|deluser|delgroup)$/.test(name))return 'Attention : cette commande peut supprimer un compte ou un groupe. Vérifier l’identité de la cible et les conséquences.';
  if(/^(chmod|chown|setfacl)$/.test(name))return 'Attention : une modification des permissions peut bloquer l’accès aux fichiers ou exposer des données.';
  return '';
 };
 v.innerHTML=`<div class="cmdref"><div class="cmdref-top"><div><h1>⌘ &nbsp;Commandes</h1><p>La référence des commandes étudiées en formation TSSR</p></div><div class="cmdref-topmark">&gt;_</div></div><div class="cmdref-search"><span>⌕</span><input id="cmdrefSearch" type="search" placeholder="Rechercher une commande, une option, une fonction…" autocomplete="off" aria-label="Rechercher dans les commandes"><span id="cmdrefCount"></span></div><div class="cmdref-filters" id="cmdrefFilters">${groups.map((g,i)=>`<button data-group="${escapeText(g)}" class="${i===0?'active':''}">${escapeText(g)}</button>`).join('')}</div><div class="cmdref-layout"><aside class="cmdref-list"><div class="cmdref-listhead">COMMANDES <span id="cmdrefListCount"></span></div><div id="cmdrefItems"></div></aside><section class="cmdref-detail" id="cmdrefDetail" aria-live="polite"></section></div></div>`;
 let active='Toutes',query='',selected=items[0]?(items[0].group+'|'+items[0].name):'';
 const matches=x=>active==='Toutes'||x.group===active;
 const search=x=>{const synonyms=/^(suppr|effac|delete|retir)/i.test(query)?' supprimer suppression remove delete effacer effacement retirer purge ':'';const hay=[x.name,x.description,x.syntax,x.category,x.theme,x.notes,...(x.options||[]).flatMap(o=>[o.flag,o.meaning]),...(x.examples||[])].join(' ').toLocaleLowerCase('fr');return hay.includes(query.toLocaleLowerCase('fr'))||(!!synonyms&&/remove|delete|purge|supprim|effac/i.test(hay))};
 const paint=()=>{const filtered=items.filter(x=>matches(x)&&search(x));const current=filtered.find(x=>x.group+'|'+x.name===selected)||filtered[0];selected=current?current.group+'|'+current.name:'';$('#cmdrefCount').textContent=filtered.length+' résultat'+(filtered.length>1?'s':'');$('#cmdrefListCount').textContent=filtered.length;$('#cmdrefItems').innerHTML=filtered.map(x=>`<button class="cmdref-item ${selected===x.group+'|'+x.name?'active':''}" data-ref="${escapeText(x.group+'|'+x.name)}"><strong>${escapeText(x.name)}</strong><small>${escapeText(x.description||x.theme||'Commande TSSR')}</small><em>${escapeText(x.group)}</em></button>`).join('')||'<p class="cmdref-empty">Aucune commande trouvée.</p>';
 if(!current){$('#cmdrefDetail').innerHTML='<div class="cmdref-empty">Choisis une commande dans la liste.</div>';return}
 const opts=current.options||[],examples=displayExamples(current),args=extractArgs(current.syntax),warning=caution(current);
 const safeOption=f=>String(f||'').split(/\s+/).map(t=>/^--?/.test(t)?'<span class="cmdref-opt">'+escapeText(t)+'</span>':'<span class="cmdref-arg">'+escapeText(t)+'</span>').join(' ');
 $('#cmdrefDetail').innerHTML=`<div class="cmdref-detailhead"><div><div class="cmdref-eyebrow">FICHE DE COMMANDE · ${escapeText(current.group)}</div><h2>${escapeText(current.name)}</h2><p>${escapeText(current.description||'Commande présente dans les supports TSSR.')}</p></div><span class="cmdref-tag">${escapeText(current.group)}</span></div>
 <h3>Syntaxe générale</h3><div class="cmdref-legend"><span class="cmdref-cmd">● Commande</span><span class="cmdref-opt">● Option / action</span><span class="cmdref-arg">● Argument</span></div><div class="cmdref-code"><code>${colorCode(current.syntax||current.name+' [options] [arguments]',current.group)}</code><button data-copy="syntax">Copier</button></div>
 <div class="cmdref-knowledge"><section><h3>Options et actions expliquées <span class="cmdref-muted">(${opts.length})</span></h3>${opts.length?`<div class="cmdref-tablewrap"><table><thead><tr><th>Option / action</th><th>Rôle et résultat</th></tr></thead><tbody>${opts.map(o=>`<tr><td>${safeOption(o.flag)}</td><td>${escapeText(o.meaning||o.description||'')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="cmdref-muted">Aucune option documentée dans les données actuelles de cette fiche.</p>'}</section>
 <section><h3>Arguments</h3>${args.length?`<div class="cmdref-tablewrap"><table><thead><tr><th>Argument</th><th>Description</th></tr></thead><tbody>${args.map(a=>`<tr><td><span class="cmdref-arg">${escapeText(a)}</span></td><td>${escapeText(argMeaning(a))}</td></tr>`).join('')}</tbody></table></div>`:'<p class="cmdref-muted">Aucun argument explicitement indiqué dans la syntaxe enregistrée.</p>'}
 <h3>Exemples d’utilisation (${examples.length})</h3>${examples.length?examples.map((e,i)=>`<div class="cmdref-examplebox"><div class="cmdref-code cmdref-example"><code>${colorCode(e,current.group)}</code><button data-copy="example" data-index="${i}">Copier</button></div><p class="cmdref-effect">${escapeText(explainExample(e,current))}</p></div>`).join(''):'<p class="cmdref-muted">Aucun exemple disponible pour cette commande.</p>'}</section></div>
 <div class="cmdref-bottom"><div class="cmdref-retain"><strong>ⓘ À retenir</strong><p>${escapeText(current.description||'Se référer à la documentation du système.')}</p>${current.notes?`<p>${escapeText(current.notes)}</p>`:''}</div>${warning?`<div class="cmdref-warning"><strong>⚠ Points de vigilance</strong><p>${escapeText(warning)}</p></div>`:''}</div>`;
 $('#cmdrefItems').querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>{selected=b.dataset.ref;paint()});$('#cmdrefDetail').querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{const val=b.dataset.copy==='syntax'?(current.syntax||current.name):examples[Number(b.dataset.index)];navigator.clipboard.writeText(val||'').then(()=>toast('Commande copiée')).catch(()=>toast('Copie impossible'))})};
 $('#cmdrefSearch').addEventListener('input',e=>{query=e.target.value;paint()});$('#cmdrefFilters').querySelectorAll('button').forEach(b=>b.onclick=()=>{active=b.dataset.group;$('#cmdrefFilters').querySelectorAll('button').forEach(z=>z.classList.toggle('active',z===b));paint()});paint();return;
}
if(section==='tp'){
 const tools=custom.library||[];
 v.innerHTML=header('Logithèque TSSR','Outils, ressources et supports pratiques pour la formation.',`<button class="btn primary" id="manageLibrary">⚙ Gérer la logithèque</button>`)+
 `<section class="tssr-library"><div class="tssr-library-toolbar"><label class="tssr-library-search">⌕ <input id="librarySearch" type="search" placeholder="Rechercher un outil, une fonction…" aria-label="Rechercher dans la logithèque"></label><div class="tssr-library-filters" id="libraryFilters"><button type="button" class="active" data-lib-cat="Toutes">Tous les outils</button>${[...new Set(tools.map(x=>x.category))].map(c=>`<button type="button" data-lib-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div></div><p class="tssr-library-count" id="libraryCount"></p><div class="tssr-library-grid" id="libraryGrid"></div></section>`;
 let category='Toutes';
 const paint=()=>{const q=($('#librarySearch')?.value||'').toLocaleLowerCase('fr').trim();const visible=tools.filter(t=>(category==='Toutes'||t.category===category)&&[t.title,t.category,t.desc,t.tags].join(' ').toLocaleLowerCase('fr').includes(q));$('#libraryCount').textContent=`${visible.length} ressource${visible.length>1?'s':''} disponible${visible.length>1?'s':''}`;$('#libraryGrid').innerHTML=visible.map(t=>{const url=libraryUrl(t.url);const pdf=/\.pdf(?:$|[?#])/i.test(url);return `<article class="tssr-tool-card"><div class="tssr-tool-top"><span class="tssr-tool-icon">${esc(t.icon||'🛠')}</span><span class="tssr-tool-category">${esc(t.category)}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p><div class="tssr-tool-metric">⬇ <strong data-tool-download-count="${esc(t.id)}">—</strong> téléchargement(s)</div><div class="tssr-tool-actions">${url?`<a class="tssr-tool-open" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${pdf?'Voir le PDF':'Ouvrir la ressource'} ↗</a>`:''}${t.download&&libraryUrl(t.download)?`<a class="tssr-tool-download" data-tool-download="${esc(t.id)}" href="${esc(libraryUrl(t.download))}" ${libraryUrl(t.download).startsWith("outils/")?`download="${esc(libraryUrl(t.download).split("/").pop())}"`:`target="_blank" rel="noopener noreferrer"`} >↓ ${libraryUrl(t.download).startsWith("outils/")?"Télécharger":"Page de téléchargement"}</a>`:''}${token?`<button class="tssr-tool-download" data-lib-edit="${esc(t.id)}">✎ Modifier</button><button class="tssr-tool-download" data-lib-delete="${esc(t.id)}">✕</button>`:''}</div></article>`}).join('')||'<div class="empty">Aucune ressource ne correspond à ta recherche.</div>';};
 $('#librarySearch').addEventListener('input',paint);$('#libraryFilters').addEventListener('click',e=>{const b=e.target.closest('[data-lib-cat]');if(!b)return;category=b.dataset.libCat;$('#libraryFilters').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));paint()});
 $('#manageLibrary').onclick=()=>{if(!token){githubModal();toast('Connecte ton compte GitHub pour administrer la logithèque.');return}libraryEditor()};
 $('#libraryGrid').onclick=e=>{const edit=e.target.closest('[data-lib-edit]'),del=e.target.closest('[data-lib-delete]');if(!token)return;if(edit)libraryEditor(edit.dataset.libEdit);if(del&&confirm('Supprimer cette ressource de la logithèque ?')){custom.library=custom.library.filter(x=>x.id!==del.dataset.libDelete);saveLocal('library:'+del.dataset.libDelete);render()}};
 paint();return;
}
if(section==='cheats'){let items=(custom.cheats||[]).filter(x=>!q||(x.title+' '+x.category).toLowerCase().includes(q));let cats=[...new Set(items.map(x=>x.category||'Divers'))].sort();v.innerHTML=header('Cheatsheets','Ta bibliothèque visuelle de captures, PDF et documents.',`<button class="btn primary" id="newCheat">＋ Ajouter une fiche</button>`)+cats.map(cat=>`<section class="quizgroup"><h2>📁 ${esc(cat)}</h2><div class="cheatgrid">${items.filter(x=>(x.category||'Divers')===cat).map(x=>`<div class="cheatcard"><button class="cheatopen" data-open-cheat="${esc(x.id)}">${x.mime?.startsWith('image/')&&safeImage(x.data)?`<img src="${esc(x.data)}" alt="${esc(x.title)}" loading="lazy">`:`<span class="cheatfile">${x.mime==='application/pdf'?'📕':'📄'}</span>`}<strong>${esc(x.title)}</strong></button><div class="quizactions"><button data-edit-cheat="${esc(x.id)}">Modifier</button><button data-delete-cheat="${esc(x.id)}">Supprimer</button></div></div>`).join('')}</div></section>`).join('')+(items.length?'':'<div class="empty">Aucune cheatsheet. Clique sur Ajouter une fiche, ou colle une capture.</div>');return}

let rows=a.filter(x=>x.kind===section&&!x.revisionSource&&(!q||(x.title+' '+x.category+' '+(x.html||'')).toLowerCase().includes(q)));v.innerHTML=header(labels[section]?.[1]||'Cours',section==='cours'?'Modules dans l’ordre de la formation TSSR. Clique sur une carte pour ouvrir le cours.':'Ajoute et organise tes propres documents.',`<button class="btn primary" id="newPage">＋ Ajouter</button>`)+`<div class="grid">${rows.map(card).join('')}</div>`+(rows.length?'':'<div class="empty">Aucun document ici pour le moment.</div>')}
const defaultLibrary=[
 {id:'ipv4',title:'Calculateur IPv4 interactif',category:'Réseaux',icon:'🌐',desc:'Calcul IPv4 compact, bits modifiables, réseau, diffusion et comparaison de deux IP.',url:'outils/01_Calculateur_IPv4.html',download:'outils/01_Calculateur_IPv4.html',tags:'IPv4 binaire masque CIDR'},
 {id:'bases',title:'Convertisseur de bases',category:'Calcul & conversion',icon:'🔢',desc:'Convertir les nombres en binaire, décimal, octal et hexadécimal.',url:'outils/02_Convertisseur_Bases.html',download:'outils/02_Convertisseur_Bases.html',tags:'binaire décimal octal hexadécimal'},
 {id:'grille',title:'Grille IPv4 binaire — A4',category:'Documents imprimables',icon:'📄',desc:'Grille de 4 octets avec les puissances de 2 et des cases pour écrire les bits à la main.',url:'outils/Grille_IP_binaire_A4.pdf',download:'outils/Grille_IP_binaire_A4.pdf',tags:'pdf grille imprimer octets puissances de 2'}
];
function libraryUrl(value){const u=String(value||'').trim();if(!u||/^[\s\x00-\x1f]*javascript:/i.test(u))return '';if(/^https:\/\//i.test(u))return u;if(/^outils\/[a-z0-9_./-]+$/i.test(u)&&!u.includes('..'))return u;return ''}
function libraryEditor(id){if(!token){githubModal();return}const old=(custom.library||[]).find(x=>x.id===id);modal(old?'Modifier une ressource':'Ajouter une ressource',`<div class="commandform"><label>Nom<input class="formfield" id="libName" value="${esc(old?.title||'')}" required></label><label>Catégorie<input class="formfield" id="libCat" value="${esc(old?.category||'Réseaux')}"></label><label>Icône (emoji)<input class="formfield" id="libIcon" value="${esc(old?.icon||'🛠')}"></label><label>Description<textarea class="formfield" id="libDesc" rows="3">${esc(old?.desc||'')}</textarea></label><label>Lien vers la page ou le PDF (https://...)<input class="formfield" id="libUrl" value="${esc(old?.url||'')}" placeholder="https://..."></label><label>Lien de téléchargement (facultatif)<input class="formfield" id="libDownload" value="${esc(old?.download||'')}" placeholder="https://..."></label><label>Mots-clés<input class="formfield" id="libTags" value="${esc(old?.tags||'')}"></label><div class="actions"><button type="button" class="btn primary" id="saveLibrary">☁ Enregistrer et publier sur GitHub</button><button type="button" class="btn" id="cancelLibrary">Annuler</button></div></div>`);$('#cancelLibrary').onclick=()=>$('#modal').close();$('#saveLibrary').onclick=async()=>{const title=$('#libName').value.trim(),url=$('#libUrl').value.trim(),download=$('#libDownload').value.trim();if(!title||!libraryUrl(url)||download&&!libraryUrl(download)){toast('Vérifie le nom et les liens HTTPS.');return}const item={id:old?.id||'outil-'+Date.now(),title,category:$('#libCat').value.trim()||'Divers',icon:$('#libIcon').value.trim()||'🛠',desc:$('#libDesc').value.trim(),url,download,tags:$('#libTags').value.trim()};custom.library=(custom.library||[]).filter(x=>x.id!==item.id);custom.library.push(item);saveLocal('library:'+item.id);const ok=await publish();if(ok){$('#modal').close();goto('tp')}else toast('Modification gardée localement, publication non confirmée.')};}
function modal(title,body){$('#modalTitle').textContent=title;$('#modalBody').innerHTML=body;$('#modal').showModal()}
function closeEditorSafely(){const edit=$('#docEditor');if(edit&&edit.innerHTML.trim()&&!confirm('Fermer sans enregistrer les modifications ?'))return;$('#modal').close()}
$('#closeModal').addEventListener('click',closeEditorSafely);
$('#modal').addEventListener('cancel',e=>{e.preventDefault();closeEditorSafely()});
// V97 — collage enrichi dans l'import unique : HTML Word / ChatGPT -> Markdown.
function tssrRichToMarkdown(html){
 const doc=new DOMParser().parseFromString(html,'text/html');
 doc.querySelectorAll('script,style,iframe,object').forEach(n=>n.remove());
 const clean=x=>String(x||'').replace(/\u00a0/g,' ').replace(/\r/g,'');
 function walk(node){if(node.nodeType===3)return clean(node.nodeValue);if(node.nodeType!==1)return '';
  const tag=node.tagName.toLowerCase(),inside=()=>Array.from(node.childNodes).map(walk).join('');
  if(tag==='img'){const src=node.getAttribute('src')||'';return /^(data:image\/(png|jpeg|webp|gif);base64,|https:\/\/)/i.test(src)?'![Illustration]('+src+')':'[Illustration non transférable : utiliser une image PNG/JPEG]'}
  if(tag==='br')return '\n';if(/^h[1-6]$/.test(tag))return '\n\n'+'#'.repeat(+tag[1])+' '+inside().trim()+'\n\n';
  if(tag==='strong'||tag==='b')return '**'+inside()+'**';if(tag==='em'||tag==='i')return '*'+inside()+'*';
  if(tag==='code')return '`'+inside()+'`';if(tag==='pre')return '\n\n```\n'+node.textContent.trim()+'\n```\n\n';
  if(tag==='a'){const href=node.getAttribute('href')||'';return /^https:\/\//.test(href)?'['+inside()+']('+href+')':inside()}
  if(tag==='li')return '- '+inside().trim()+'\n';
  if(tag==='table'){const rows=[...node.querySelectorAll('tr')].map(tr=>[...tr.children].filter(c=>/^(TH|TD)$/.test(c.tagName)).map(c=>c.textContent.trim().replace(/\|/g,'\\|'))).filter(x=>x.length);if(!rows.length)return '';const n=Math.max(...rows.map(r=>r.length));const line=r=>'| '+Array.from({length:n},(_,i)=>r[i]||'').join(' | ')+' |';return '\n\n'+line(rows[0])+'\n'+line(Array(n).fill('---'))+'\n'+rows.slice(1).map(line).join('\n')+'\n\n'}
  if(['p','div','section','article','blockquote'].includes(tag))return inside().trim()+'\n\n';
  if(['ul','ol'].includes(tag))return '\n'+inside()+'\n';return inside();
 }
 return walk(doc.body).replace(/\n{3,}/g,'\n\n').trim();
}
// Déplace les images Base64 du cours vers de vrais fichiers GitHub, sans supprimer les autres cours.
async function tssrExternalizeImages(input){
 const dataUri=/data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\r\n]+/gi;
 const images=[...new Set((input.match(dataUri)||[]).map(x=>x.replace(/\s/g,'')))];
 if(!images.length)return input;
 if(!token||!tssrAdminVerified)throw Error('Connecte-toi à GitHub pour publier les images du cours.');
 const head={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};
 let output=input;
 for(let i=0;i<images.length;i++){
  const uri=images[i],m=uri.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([\s\S]+)$/i);
  if(!m)continue;
  const ext=m[1]==='jpeg'?'jpg':m[1];
  const bytes=atob(m[2]);if(bytes.length>8*1024*1024)throw Error('Une image dépasse 8 Mo.');
  const name='assets/course-images/'+crypto.randomUUID()+'.'+ext;
  const url='https://api.github.com/repos/'+REPO+'/contents/'+name;
  const res=await fetch(url,{method:'PUT',headers:head,body:JSON.stringify({message:'TSSR : illustration de cours',content:m[2],branch:'main'})});
  if(!res.ok)throw Error('Publication image '+(i+1)+'/'+images.length+' impossible (HTTP '+res.status+'). Le cours n’a pas été remplacé.');
  output=output.split(uri).join('/TSSR_Cours/'+name);
 }
 return output;
}
function editor(id,quickImport=false){let p=all().find(x=>x.id===id),isBase=p?.readonly;let kind=isBase?'cours':(p?.kind||(section==='accueil'?'cours':section)); if(!p)kind=section==='accueil'?'cours':section;if(kind==='quiz')kind='cours';let title=isBase?p.title:p?.title||'',cat=isBase?p.category:p?.category||'',html=isBase?'':p?.html||'';
modal(isBase?'Rédiger mon cours':p?'Modifier le document':'Nouveau document',`<label>Titre du cours<input id="docTitle" class="formfield" value="${esc(title)}" placeholder="Ex. Configuration Wi-Fi" required></label><label>Rubrique<select id="docKind" class="formfield">${Object.entries(labels).filter(([k])=>!['accueil','quiz','glossaire','tp'].includes(k)).map(([k,[i,l]])=>`<option value="${k}" ${kind===k?'selected':''}>${l}</option>`).join('')}</select></label><label>Catégorie / Sous-dossiers (séparés par /)<input id="docCat" class="formfield" value="${esc(cat)}" placeholder="02 — Bases des réseaux / Cisco / Wi-Fi"></label><div class="toolbar"><button type="button" data-cmd="bold"><b>G</b></button><button type="button" data-cmd="italic"><i>I</i></button><button type="button" data-cmd="formatBlock" data-val="h2">Titre</button><button type="button" data-cmd="insertUnorderedList">☷ Liste</button><button type="button" id="blueRevision" title="Marquer ce passage pour la fiche de révision">🔵 Bleu révision</button><button type="button" id="normalText" title="Retirer le bleu révision de la sélection ou continuer à écrire en texte normal">⚫ Texte normal</button><button type="button" id="addLink">Lien</button><button type="button" id="addImage">＋ Image</button><button type="button" id="addTable">Tableau</button><span id="imageControls" class="image-controls"><label for="imageWidth">Image sélectionnée :</label><input id="imageWidth" type="range" min="10" max="100" step="1" value="100" aria-label="Largeur de l’image"><output id="imageWidthValue">Sélectionne une image</output><label>Largeur % <input type="number" id="imageWidthNumber" min="10" max="100" value="100" style="width:68px;padding:5px"></label><button type="button" id="imageAlignLeft">◧ Gauche</button><button type="button" id="imageAlignCenter">▣ Centre</button><button type="button" id="imageAlignRight">◨ Droite</button><button type="button" id="imageReset">Réinitialiser</button></span><input type="file" id="imageFile" accept="image/*" hidden></div><section class="tssr-import-panel"><label for="tssrRawImport">📥 Importer un chapitre complet (Markdown brut)</label><p>Colle ici le texte intégral avec les marqueurs === COURS COMPLET ===, === POINTS ESSENTIELS ===, === COMMANDES À RETENIR ===, === FICHE DE RÉVISION === et === QCM ===. Les tableaux, titres, commandes et sauts de ligne seront préservés. Pour une rédaction manuelle, utilise l’éditeur classique ci-dessous.</p><textarea id="tssrRawImport" spellcheck="false" placeholder="MODULE : Linux\nCHAPITRE : Archivage et compression\n\n=== COURS COMPLET ===\n# Mon cours...\n\n=== FICHE DE RÉVISION ===\n# Ma fiche...\n\n=== QCM ===\n### Question 1\n..." rows="9"></textarea><div id="tssrImportStatus" role="status">Import prêt : aucune donnée collée.</div></section><div id="docEditor" class="editor" contenteditable="true" aria-label="Texte du cours">${DOMPurify.sanitize(html)}</div><p class="editorhelp">Écris ici, colle du texte Word ou une capture avec Ctrl+V. Clique sur une image pour régler sa taille et son alignement dans la barre au-dessus. Tu peux aussi importer une image. Copie le contenu de Word. Pour les images Word qui ne passent pas, colle la capture séparément ou utilise « + Image ».</p><div class="actions"><button type="button" class="btn" id="cancelDoc">Annuler</button><button type="button" class="btn primary" id="savePublish">☁ Enregistrer et publier sur GitHub</button></div>`);
if(p?.rawMarkdown){const rawField=$('#tssrRawImport');if(rawField){rawField.value=p.rawMarkdown;const status=$('#tssrImportStatus');if(status)status.textContent='✓ Source Markdown conservée : tu peux la modifier puis enregistrer.'}}
if(quickImport){
  const moduleName=activeFolder;
  $('#docKind').value='cours';
  $('#docCat').value=moduleName+' / Cours';
  const titleField=$('#docTitle'),raw=$('#tssrRawImport');
  const form=$('#modalBody');
  form.classList.add('tssr-quick-import');
  for(const id of ['docKind','docCat']){const field=$('#'+id);if(field)field.closest('label').style.display='none';}
  const legacy=$('#docEditor');legacy.style.display='none';
  const toolbar=form.querySelector('.toolbar');if(toolbar)toolbar.style.display='none';
  const helper=form.querySelector('.editorhelp');if(helper)helper.style.display='none';
  const panel=form.querySelector('.tssr-import-panel');panel.style.cssText+=';padding:20px;border:1px solid #2a879d;border-radius:14px;background:rgba(12,79,101,.22)';
  raw.style.cssText+=';min-height:330px;font:14px/1.6 Consolas,monospace;width:100%;resize:vertical';
  
  $('#modalTitle').textContent='Ajouter un chapitre · '+moduleName.replace(/^\d+\s*[—–-]\s*/,'');
  const notice=document.createElement('div');notice.className='tssr-quick-steps';notice.innerHTML='<strong>1. Colle ton chapitre complet</strong><span>Le cours, la fiche de révision et le QCM seront répartis automatiquement.</span>';
  raw.closest('.tssr-import-panel').prepend(notice);
  raw.rows=18;raw.placeholder='Colle ici ton chapitre avec les sections === COURS COMPLET ===, === FICHE DE RÉVISION === et === QCM ===';
  const meta=document.createElement('div');meta.className='tssr-quick-meta';meta.innerHTML='<strong>2. Vérifie le chapitre détecté</strong><div id="tssrQuickPreview">En attente du texte…</div>';
  raw.closest('.tssr-import-panel').append(meta);
  const ico=document.createElement('label');ico.className='tssr-v82-icon-picker';ico.innerHTML='<span>Icône du chapitre</span><select id="tssrChapterIcon" class="formfield"><option value="🐧">🐧 Linux / Debian</option><option value="🌐">🌐 Réseaux</option><option value="🖥️">🖥️ Serveurs</option><option value="🛡️">🛡️ Sécurité</option><option value="⌨️">⌨️ Terminal</option><option value="💾">💾 Stockage</option><option value="☁️">☁️ Cloud</option><option value="🗄️">🗄️ Base de données</option><option value="📡">📡 Télécommunications</option><option value="🔧">🔧 Maintenance</option><option value="🐚">🐚 Shell</option><option value="🪟">🪟 Windows</option></select>';raw.closest('.tssr-import-panel').append(ico);ico.querySelector('select').value=p?.chapterIcon||'🐧';const heroWrap=document.createElement('div');heroWrap.innerHTML=tssrHeroPicker(tssrHeroFor(p||{title:titleField.value,category:moduleName}));raw.closest('.tssr-import-panel').append(heroWrap);let importedHero=null;$('#tssrHeroUpload').onchange=async e=>{try{const data=await tssrHeroFile(e.target.files[0]);if(data){importedHero=data;$('#tssrHeroPreview').src=data}}catch(err){toast('Image illisible')}};document.querySelectorAll('input[name="tssrHero"]').forEach(r=>r.onchange=()=>{importedHero=null;$('#tssrHeroPreview').src=r.value});raw.closest('.tssr-import-panel').dataset.heroPicker='ready';window.tssrGetImportHero=()=>importedHero||document.querySelector('input[name="tssrHero"]:checked')?.value||tssrHeroFor(p||{title:titleField.value,category:moduleName});
  const update=()=>{
    const value=raw.value;
    const head=value.split(/===\s*COURS COMPLET\s*===/i)[0];
    const titleMatch=head.match(/^\s*CHAPITRE\s*:\s*(.+)$/im);
    if(titleMatch)titleField.value=titleMatch[1].trim();
    else if(!titleField.value.trim()){
      const course=value.match(/===\s*COURS COMPLET\s*===\s*\n+\s*#{1,3}\s*(.+)/i);
      if(course)titleField.value=course[1].trim();
    }
    const sections=['COURS COMPLET','FICHE DE RÉVISION','QCM'];
    const found=sections.map(x=>({name:x,yes:new RegExp('===\\s*'+x.replace('É','[ÉE]')+'\\s*===' ,'i').test(value)}));
    const questions=(value.match(/(?:^|\n)\s*#{0,6}\s*(?:Question\s*|Q)\d+\s*[.):-]?/gi)||[]).length;
    $('#tssrQuickPreview').textContent='Titre : '+(titleField.value||'à renseigner')+' · '+found.map(x=>(x.yes?'✓ ':'○ ')+x.name).join(' · ')+' · '+questions+' question(s) repérée(s)';
  };
  raw.addEventListener('input',update);titleField.addEventListener('input',update);
  $('#savePublish').textContent='✓ Enregistrer et publier le chapitre';
  raw.focus();
}
if(p?.chapter){$('#docKind').disabled=true;}
// Un chapitre vierge ne charge jamais de modèle en différé : cela effaçait la saisie en cours.
if(isBase){$('#docEditor').innerHTML='<p><br></p>';$('#docTitle').readOnly=true;$('#docCat').readOnly=true;$('#docKind').disabled=true;}
// Réglages des images directement dans l'éditeur (sauvegardés dans le HTML du cours).
const imageEditor=$('#docEditor'), imageControls=$('#imageControls'), imageWidth=$('#imageWidth');
let selectedCourseImage=null,lastSavedCourseId=p?.id||null;
function selectCourseImage(img){
  if(selectedCourseImage)selectedCourseImage.classList.remove('course-image-selected');
  selectedCourseImage=img&&imageEditor.contains(img)?img:null;
  imageControls.classList.toggle('inactive',!selectedCourseImage);
  if(!selectedCourseImage){$('#imageWidthValue').textContent='Clique sur une image';return;}
  selectedCourseImage.classList.add('course-image-selected');
  const containerWidth=imageEditor.clientWidth-40;
  const percent=selectedCourseImage.style.width.endsWith('%')?parseFloat(selectedCourseImage.style.width):Math.min(100,Math.round((selectedCourseImage.getBoundingClientRect().width/Math.max(containerWidth,1))*100));
  imageWidth.value=Math.max(10,Math.min(100,percent||100));$('#imageWidthNumber').value=imageWidth.value;$('#imageWidthValue').textContent=imageWidth.value+' %';
}
imageEditor.addEventListener('pointerdown',e=>{const img=e.target.closest?.('img');if(img){selectCourseImage(img);e.preventDefault()}},true);imageEditor.addEventListener('click',e=>{const img=e.target.closest?.('img');if(img)selectCourseImage(img)});selectCourseImage(null);
imageWidth.addEventListener('input',()=>{if(!selectedCourseImage)return;selectedCourseImage.style.width=imageWidth.value+'%';selectedCourseImage.style.maxWidth='100%';selectedCourseImage.style.height='auto';$('#imageWidthNumber').value=imageWidth.value;$('#imageWidthValue').textContent=imageWidth.value+' %'});
$('#imageWidthNumber').addEventListener('change',e=>{imageWidth.value=Math.max(10,Math.min(100,Number(e.target.value)||100));imageWidth.dispatchEvent(new Event('input'))});
function alignCourseImage(side){if(!selectedCourseImage)return;selectedCourseImage.style.display='block';selectedCourseImage.style.marginTop='12px';selectedCourseImage.style.marginBottom='12px';selectedCourseImage.style.marginLeft=side==='left'?'0':side==='center'?'auto':'auto';selectedCourseImage.style.marginRight=side==='right'?'0':side==='center'?'auto':'auto'}
$('#imageAlignLeft').onclick=()=>alignCourseImage('left');$('#imageAlignCenter').onclick=()=>alignCourseImage('center');$('#imageAlignRight').onclick=()=>alignCourseImage('right');
$('#imageReset').onclick=()=>{if(!selectedCourseImage)return;selectedCourseImage.style.width='100%';selectedCourseImage.style.height='auto';imageWidth.value=100;$('#imageWidthNumber').value=100;$('#imageWidthValue').textContent='100 %';alignCourseImage('left')};
// Les boutons de formatage ne doivent pas voler la sélection du texte.
$('#normalText').onmousedown=e=>e.preventDefault();
function removeRevisionFormatting(node){
 if(node.nodeType!==Node.ELEMENT_NODE)return;
 node.removeAttribute('data-revision-blue');
 if(node.style){node.style.removeProperty('color');if(!node.getAttribute('style')?.trim())node.removeAttribute('style')}
 if(node.tagName==='FONT')node.removeAttribute('color');
 [...node.children].forEach(removeRevisionFormatting);
}
$('#normalText').onclick=()=>{
 const selection=window.getSelection();
 if(!selection||!selection.rangeCount||!imageEditor.contains(selection.anchorNode)||!imageEditor.contains(selection.focusNode)){
  toast('Place le curseur ou sélectionne du texte dans le cours.');return;
 }
 const range=selection.getRangeAt(0);
 if(!range.collapsed){
  const fragment=range.extractContents();
  [...fragment.childNodes].forEach(removeRevisionFormatting);
  const neutral=document.createElement('span');neutral.style.color='#182e39';
  neutral.appendChild(fragment);range.insertNode(neutral);
  selection.removeAllRanges();const r=document.createRange();r.selectNodeContents(neutral);selection.addRange(r);
  toast('Bleu retiré de la sélection : elle ne sera plus dans la fiche de révision.');
 }else{
  // Insère une zone neutre au curseur, même à l'intérieur d'un passage bleu.
  const neutral=document.createElement('span');neutral.style.color='#182e39';
  neutral.appendChild(document.createTextNode('\u200b'));
  range.insertNode(neutral);const r=document.createRange();r.setStart(neutral.firstChild,1);r.collapse(true);
  selection.removeAllRanges();selection.addRange(r);
  imageEditor.focus();toast('Texte normal activé pour la suite de la saisie.');
 }
};
$('#blueRevision').onmousedown=e=>e.preventDefault();
$('#blueRevision').onclick=()=>{
 const selection=window.getSelection();
 if(!selection||selection.isCollapsed||!imageEditor.contains(selection.anchorNode)||!imageEditor.contains(selection.focusNode)){
  toast('Sélectionne d’abord le passage du cours à mettre en bleu.');return;
 }
 try{
  const range=selection.getRangeAt(0),marker=document.createElement('span');
  marker.style.color='#1769d2';marker.setAttribute('data-revision-blue','true');
  marker.appendChild(range.extractContents());range.insertNode(marker);
  selection.removeAllRanges();
  toast('Passage bleu marqué pour la fiche de révision.');
 }catch(e){document.execCommand('foreColor',false,'#1769d2');toast('Texte coloré en bleu.');}
};
$('#tssrRawImport')?.addEventListener('paste',e=>{
 const html=e.clipboardData?.getData('text/html')||'';
 const plain=e.clipboardData?.getData('text/plain')||'';
 if(!html||!(/<img\b|<table\b|<h[1-6]\b/i.test(html)))return; // collage riche uniquement
 const converted=tssrRichToMarkdown(html);
 if(!/===\s*COURS COMPLET\s*===/i.test(converted))return; // ne jamais écraser un cours incomplet
 e.preventDefault();const field=e.currentTarget,start=field.selectionStart,end=field.selectionEnd;
 field.setRangeText(converted,start,end,'end');field.dispatchEvent(new Event('input',{bubbles:true}));
 toast('Cours illustré collé. Les images seront publiées séparément sur GitHub lors de l’enregistrement.');
});
$('#tssrRawImport')?.addEventListener('input',e=>{const val=e.target.value;const count=(val.match(/(?:^|\n)\s*#{0,6}\s*(?:Question\s*|Q)\d+\s*[.):-]?/gi)||[]).length;$('#tssrImportStatus').textContent=val.trim()?'Sections détectées : '+(['COURS COMPLET','POINTS ESSENTIELS','COMMANDES À RETENIR','BANQUE DE COMMANDES','FICHE DE RÉVISION','QCM'].filter(k=>val.includes('=== '+k+' ===')).join(' · ')||'aucune')+' | Questions : '+count:'Import prêt : aucune donnée collée.';});
$('#docEditor').addEventListener('paste',async e=>{let image=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(image){e.preventDefault();await insertImageFile(image.getAsFile());return}let html=e.clipboardData?.getData('text/html')||'';if(/<img[^>]+src=[\"'](?:file:|blob:|cid:)/i.test(html)){setTimeout(()=>toast('Certaines images Word ne sont pas transférables directement : colle les captures séparément ou utilise + Image.'),200)}});
$('#imageFile').onchange=e=>{if(e.target.files[0])insertImageFile(e.target.files[0])};$('#addImage').onclick=()=>$('#imageFile').click();$('#addLink').onclick=()=>{let u=prompt('Adresse du lien (https://...)');if(u&&/^https:\/\//.test(u)){ $('#docEditor').focus();document.execCommand('createLink',false,u)}};$('#addTable').onclick=()=>{ $('#docEditor').focus();document.execCommand('insertHTML',false,'<table><tr><th>Colonne 1</th><th>Colonne 2</th></tr><tr><td>Texte</td><td>Texte</td></tr></table>')};document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{$('#docEditor').focus();document.execCommand(b.dataset.cmd,false,b.dataset.val||null)});
function persist(closeEditor=true){let t=$('#docTitle').value.trim();if(!t){toast('Ajoute un titre.');return false}let category=$('#docCat').value.trim(),kind=$('#docKind').value;
let stableId=p?.id||'doc-'+crypto.randomUUID();if(!p){let existing=all().find(x=>cleanKey(x)===cleanKey({kind,category,title:t}));if(existing){toast('Ce titre existe déjà dans cette catégorie. Ouvre le chapitre existant pour le modifier.');return false}}if(p?.chapter){t=p.title;category=p.category;kind='cours'}
if(selectedCourseImage)selectedCourseImage.classList.remove('course-image-selected');let html=DOMPurify.sanitize($('#docEditor').innerHTML,{ADD_DATA_URI_TAGS:['img'],ADD_ATTR:['src','style','data-revision-blue']});
// Import brut fiable : ne jamais faire passer le Markdown par contenteditable/innerText.
let importedRevisionHtml=p?.revisionHtml||'';
const rawInput=($('#tssrRawImport')?.value||'').trim();
if(kind==='cours' && rawInput){
 const normalize=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();
 const marker=/===\s*(COURS COMPLET|POINTS ESSENTIELS|COMMANDES [ÀA] RETENIR|FICHE DE R[ÉE]VISION|BANQUE DE COMMANDES|QCM)\s*===/gi;
 const found=[...rawInput.matchAll(marker)],parts={};
 if(!found.length){toast('Import impossible : aucun marqueur === COURS COMPLET === trouvé.');return false}
 for(let i=0;i<found.length;i++){
  const key=normalize(found[i][1]);
  parts[key]=rawInput.slice(found[i].index+found[i][0].length,i+1<found.length?found[i+1].index:rawInput.length).trim();
 }
 if(!parts['COURS COMPLET']){toast('La section COURS COMPLET est absente ou vide.');return false}
 const quizText=parts.QCM||'';
 let parsedQuestions=[];
 if(quizText){
  parsedQuestions=parseQuizBulk(quizText);
  const count=(quizText.match(/(?:^|\n)\s*#{0,6}\s*(?:Question\s*|Q)\d+\s*[.):-]?/gi)||[]).length;
  if(!parsedQuestions.length || (count && parsedQuestions.length!==count)){
   toast('QCM invalide : '+parsedQuestions.length+' question(s) valides sur '+count+'. Vérifie les réponses A à D et Réponse : B.');return false;
  }
 }
 html=DOMPurify.sanitize(marked.parse(parts['COURS COMPLET']));
 importedRevisionHtml=parts['FICHE DE REVISION']?DOMPurify.sanitize(marked.parse(parts['FICHE DE REVISION'])):'';
 if(quizText){
  const previous=custom.quizzes.find(q=>q.chapterId===stableId);
  const quizId=previous?.id||'quiz-auto-'+stableId;
  custom.quizzes=custom.quizzes.filter(q=>q.id!==quizId);
  custom.quizzes.push({id:quizId,title:'QCM — '+t,category:rootCategory(category),chapterId:stableId,questions:parsedQuestions});
  saveLocal('quiz:'+quizId);
 }
}

let obj={...(p||{}),id:stableId,title:t,kind,category,chapterIcon:$('#tssrChapterIcon')?.value||p?.chapterIcon||'🐧',heroImage:typeof window.tssrGetImportHero==='function'?window.tssrGetImportHero():p?.heroImage||tssrHeroFor({title:t,category}),essentialsMarkdown:rawInput?tssrV82Blocks(rawInput)['POINTS ESSENTIELS']||'':p?.essentialsMarkdown||'',commandsMarkdown:rawInput?tssrV82Blocks(rawInput)['COMMANDES A RETENIR']||'':p?.commandsMarkdown||'',...((p?.chapter||quickImport)?{chapter:true}:{}),html,revisionHtml:kind==='cours'?importedRevisionHtml:(p?.revisionHtml||''),revisionExtracts:kind==='cours'?extractBlue(html):[],rawMarkdown:kind==='cours'?(rawInput||p?.rawMarkdown||''):(p?.rawMarkdown||''),updatedAt:new Date().toISOString()};
let idx=custom.pages.findIndex(x=>x.id===stableId);if(idx>=0)custom.pages[idx]=obj;else custom.pages.push(obj);
lastSavedCourseId=stableId;saveLocal(stableId);if(closeEditor){$('#modal').close();goto(obj.kind,obj.id)}return true}
$('#cancelDoc').onclick=closeEditorSafely;$('#savePublish').onclick=async()=>{const btn=$('#savePublish');btn.disabled=true;
 const previous=btn.textContent;try{
  const raw=$('#tssrRawImport');if(raw?.value){btn.textContent='⏳ Préparation des images…';raw.value=await tssrExternalizeImages(raw.value)}
  const rich=$('#docEditor');if(rich&&/data:image\//i.test(rich.innerHTML)){btn.textContent='⏳ Publication des illustrations…';rich.innerHTML=await tssrExternalizeImages(rich.innerHTML)}
 }catch(e){toast(e.message);btn.disabled=false;btn.textContent=previous;return}
 btn.disabled=false;btn.textContent=previous;if(!persist(false))return;const kindSaved=$('#docKind').value,idSaved=lastSavedCourseId;btn.disabled=true;btn.textContent='⏳ Publication en cours…';const ok=await publish();btn.disabled=false;btn.textContent='☁ Enregistrer et publier sur GitHub';if(ok){$('#modal').close();goto(kindSaved,idSaved)}else{toast('Cours sauvegardé localement. Publication non confirmée : réessaie après connexion GitHub.')}}}
async function insertImageFile(file){if(!file)return;if(file.size>5*1024*1024){toast('Image trop lourde : maximum 5 Mo par image.');return}let data=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});$('#docEditor').focus();document.execCommand('insertHTML',false,`<img src="${data}" alt="Capture de cours">`)}
function tssrEditorPlainText(node){
 // Les sauts de ligne d'un collage Markdown/Word ne sont pas conservés par textContent.
 // Les blocs HTML et <br> sont donc explicitement convertis en lignes.
 if(node.nodeType===3)return node.nodeValue||'';
 if(node.nodeType!==1)return '';
 if(node.tagName==='BR')return '\n';
 if(node.tagName==='LI')return '- '+Array.from(node.childNodes).map(tssrEditorPlainText).join('')+'\n';
 const block=/^(DIV|P|H[1-6]|PRE|TR|UL|OL|SECTION|ARTICLE)$/i.test(node.tagName);
 const value=Array.from(node.childNodes).map(tssrEditorPlainText).join('');
 return block?value+'\n':value;
}
function parseQuizBulk(text){
 // Accepte les QCM issus du collage ChatGPT : Markdown, numéros, A./A)/A:, corrigé final.
 const raw=String(text||'').replace(/\r/g,'').replace(/\*\*/g,'').replace(/^#{1,6}\s*QCM[^\n]*$/gim,'');
 const lines=raw.split('\n').map(x=>x.trim()).filter(Boolean);
 const result=[];let item=null,mode='';
 function finish(){if(item&&item.question&&item.answers.length===4&&item.answers.every(Boolean)&&item.correct>=0&&item.correct<4)result.push({question:item.question,answers:item.answers,correct:item.correct,explanation:item.explanation});item=null;}
 for(const line of lines){
  if(/^---+$/.test(line)||/^FIN DU CHAPITRE/i.test(line))continue;
  const q=line.match(/^(?:#{1,6}\s*)?(?:(?:Question\s*|Q)(\d+)\s*[:.)-]?|(?:\d+)\s*[.)-])\s*(.*)$/i);
  if(q){finish();item={question:(q[2]||'').trim(),answers:['','','',''],correct:-1,explanation:''};mode='question';continue;}
  if(!item)continue;
  const answer=line.match(/^(?:[-*]\s*)?([A-D])\s*[).:-]\s*(.*)$/i);
  if(answer){item.answers[answer[1].toUpperCase().charCodeAt(0)-65]=answer[2].trim();mode='answers';continue;}
  const correct=line.match(/^(?:Réponse|Bonne réponse|Correct|Correction)\s*:\s*([A-D]|[1-4])\b/i);
  if(correct){item.correct=/^[A-D]$/i.test(correct[1])?correct[1].toUpperCase().charCodeAt(0)-65:Number(correct[1])-1;mode='correct';continue;}
  const explanation=line.match(/^Explication\s*:\s*(.*)$/i);
  if(explanation){item.explanation=explanation[1].trim();mode='explanation';continue;}
  if(mode==='question')item.question+=(item.question?' ':'')+line.replace(/^#+\s*/,'');
  else if(mode==='explanation')item.explanation+=' '+line;
 }
 finish();return result;
}
function newQuiz(id){const old=custom.quizzes.find(x=>x.id===id);const roots=[...new Set(catalog.filter(x=>x.kind==='cours').map(x=>rootCategory(x.category)))].sort((a,b)=>moduleNumber(a)-moduleNumber(b));const allCourses=all().filter(x=>x.kind==='cours');modal(old?'Modifier le QCM':'Créer un QCM',`<label>Nom du QCM<input class="formfield" id="qTitle" value="${esc(old?.title||'')}" placeholder="QCM Modèle OSI"></label><label>Module TSSR<select class="formfield" id="qCat">${roots.map(x=>`<option ${x===(old?.category||activeFolder)?'selected':''} value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label><label>Chapitre associé (facultatif)<select class="formfield" id="qChapter"><option value="">QCM général du module</option>${allCourses.filter(x=>x.chapter).map(x=>`<option value="${esc(x.id)}" ${x.id===old?.chapterId?'selected':''}>${esc(x.category.split('/')[0])} · ${esc(x.title)}</option>`).join('')}</select></label><p class="editorhelp">Colle directement le QCM préparé avec ChatGPT : question numérotée, réponses A) à D), « Réponse : B » et « Explication : ... ». L'ancien format avec | est aussi accepté.</p><textarea class="formfield" id="qLines" rows="12" placeholder="1. Quel protocole attribue une adresse IP ?&#10;A) DNS&#10;B) DHCP&#10;C) HTTP&#10;D) FTP&#10;Réponse : B&#10;Explication : DHCP attribue les paramètres réseau.">${esc(old?.questions?.map((z,i)=>`${i+1}. ${z.question}\n${z.answers.map((a,j)=>String.fromCharCode(65+j)+') '+a).join('\n')}\nRéponse : ${String.fromCharCode(65+z.correct)}\nExplication : ${z.explanation||''}`).join('\n\n')||'')}</textarea><p id="qPreview" class="editorhelp">Questions reconnues : 0</p><div class="actions"><button type="button" class="btn" id="cancelQ">Annuler</button><button type="button" class="btn primary" id="saveQ">☁ Enregistrer et publier sur GitHub</button></div>`);const parse=()=>{const text=$('#qLines').value;let parsed=parseQuizBulk(text);if(!parsed.length){parsed=text.split('\n').map(x=>x.split('|').map(y=>y.trim())).filter(x=>x.length===5&&[1,2,3].includes(+x[4])).map(x=>({question:x[0],answers:x.slice(1,4),correct:+x[4]-1,explanation:''}))}return parsed};$('#qLines').oninput=()=>{$('#qPreview').textContent='Questions reconnues : '+parse().length};$('#qLines').dispatchEvent(new Event('input'));$('#cancelQ').onclick=()=>$('#modal').close();$('#qChapter').onchange=()=>{const ch=allCourses.find(x=>x.id===$('#qChapter').value);if(ch)$('#qCat').value=rootCategory(ch.category)};$('#saveQ').onclick=async()=>{let title=$('#qTitle').value.trim(),questions=parse();if(!title||!questions.length){toast('Ajoute un titre et au moins une question valide.');return}let obj={id:old?.id||'quiz-'+Date.now(),title,category:$('#qCat').value,chapterId:$('#qChapter').value,questions};custom.quizzes=custom.quizzes.filter(x=>x.id!==obj.id);custom.quizzes.push(obj);saveLocal('quiz:'+obj.id);const btn=$('#saveQ');btn.disabled=true;const ok=await publish();btn.disabled=false;if(ok){$('#modal').close();goto('quiz')}else toast('QCM gardé localement : publication non confirmée.')}}
function newCheat(id){const old=(custom.cheats||[]).find(x=>x.id===id);modal(old?'Modifier la cheatsheet':'Ajouter une cheatsheet',`<label>Nom affiché sous la miniature<input class="formfield" id="cheatTitle" value="${esc(old?.title||'')}" placeholder="Commandes Linux"></label><label>Catégorie<input class="formfield" id="cheatCat" value="${esc(old?.category||'Linux / Bash')}" placeholder="Linux / Bash"></label><label>Image, PDF ou document (maximum 4 Mo)<input class="formfield" type="file" id="cheatFile" accept="image/*,.pdf,.doc,.docx,.txt"></label><div id="cheatPaste" class="cheatpaste" tabindex="0">📋 Clique ici puis Ctrl + V pour coller une capture d'écran</div><div class="actions"><button type="button" class="btn primary" id="saveCheat">☁ Enregistrer et publier sur GitHub</button><button type="button" class="btn" id="cancelCheat">Annuler</button></div>`);let fileData=old?.data||'',mime=old?.mime||'',fileName=old?.fileName||'';const load=async file=>{if(!file)return;if(file.size>4*1024*1024){toast('Fichier trop volumineux (maximum 4 Mo).');return}mime=file.type||'application/octet-stream';fileName=file.name;fileData=await new Promise(resolve=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(file)});$('#cheatPaste').textContent='✓ '+fileName};$('#cheatFile').onchange=e=>load(e.target.files[0]);$('#cheatPaste').onpaste=e=>{let f=[...e.clipboardData.items].find(x=>x.type.startsWith('image/'))?.getAsFile();if(f){e.preventDefault();load(f)}};$('#cancelCheat').onclick=()=>$('#modal').close();$('#saveCheat').onclick=async()=>{let title=$('#cheatTitle').value.trim();if(!title||!fileData){toast('Ajoute un titre et un fichier.');return}let obj={id:old?.id||'cheat-'+Date.now(),title,category:$('#cheatCat').value.trim()||'Divers',data:fileData,mime,fileName};custom.cheats=custom.cheats||[];custom.cheats=custom.cheats.filter(x=>x.id!==obj.id);custom.cheats.push(obj);saveLocal('cheat:'+obj.id);const ok=await publish();if(ok){$('#modal').close();goto('cheats')}else toast('Cheatsheet conservée localement : publication non confirmée.')}}
function openCheat(id){let x=(custom.cheats||[]).find(x=>x.id===id);if(!x)return;modal(x.title,`<p>${esc(x.category)}</p>${x.mime?.startsWith('image/')?`<img class="cheatpreview" src="${esc(x.data)}" alt="${esc(x.title)}">`:x.mime==='application/pdf'?`<iframe class="cheatpreview" src="${esc(x.data)}" title="${esc(x.title)}"></iframe>`:'<p>Document disponible en téléchargement.</p>'}<p><a class="btn primary" download="${esc(x.fileName||x.title)}" href="${esc(x.data)}">⬇ Télécharger le document</a></p>`)}


function commandEditor(id){const old=allCommands().find(x=>x.id===id);modal(old?'Modifier une commande':'Ajouter une commande',`<div class="commandform"><label>Nom de la commande<input class="formfield" id="cName" value="${esc(old?.name||'')}" placeholder="Get-Service" required></label><label>Environnement<input class="formfield" id="cEnv" list="cEnvs" value="${esc(old?.environment||'PowerShell')}"><datalist id="cEnvs">${['PowerShell','Linux / Bash','Windows CMD','Cisco IOS','Réseaux','Autre'].map(x=>`<option value="${x}">`).join('')}</datalist></label><label>Catégorie<input class="formfield" id="cCat" value="${esc(old?.category||'')}" placeholder="Services, fichiers, réseau…"></label><label>Thème<input class="formfield" id="cTheme" value="${esc(old?.theme||'')}" placeholder="Diagnostic"></label><label>Description<textarea class="formfield" id="cDesc" rows="3">${esc(old?.description||'')}</textarea></label><label>Syntaxe<textarea class="formfield" id="cSyntax" rows="2" placeholder="Get-Service -Name Spooler">${esc(old?.syntax||'')}</textarea></label><label>Exemple<textarea class="formfield" id="cExample" rows="3">${esc(old?.example||'')}</textarea></label><label>Notes / précautions<textarea class="formfield" id="cNotes" rows="3">${esc(old?.notes||'')}</textarea></label><label>Mots-clés (séparés par des virgules)<input class="formfield" id="cTags" value="${esc((old?.tags||[]).join(', '))}"></label><div class="actions"><button type="button" class="btn primary" id="saveCommand">☁ Enregistrer et publier sur GitHub</button><button type="button" class="btn" id="cancelCommand">Annuler</button></div></div>`);$('#cancelCommand').onclick=()=>$('#modal').close();$('#saveCommand').onclick=async()=>{const name=$('#cName').value.trim();if(!name){toast('Le nom est obligatoire.');return}const obj={id:old?.id||'cmd-'+Date.now(),name,environment:$('#cEnv').value.trim()||'Autre',category:$('#cCat').value.trim()||'Divers',theme:$('#cTheme').value.trim(),description:$('#cDesc').value.trim(),syntax:$('#cSyntax').value.trim(),example:$('#cExample').value.trim(),notes:$('#cNotes').value.trim(),tags:$('#cTags').value.split(',').map(x=>x.trim()).filter(Boolean)};custom.commands=(custom.commands||[]).filter(x=>x.id!==obj.id);custom.commands.push(obj);saveLocal('cmd:'+obj.id);const ok=await publish();if(ok){$('#modal').close();goto('commandes')}else toast('Commande conservée localement : publication non confirmée.')}}
function commandDetail(id){commandSelectedId=id;render();document.querySelector('.cmdstudio')?.scrollIntoView({block:'start'});}

function importCommands(){let input=$('#cmdImportFile');input.onchange=async()=>{try{const parsed=JSON.parse(await input.files[0].text());if(!Array.isArray(parsed)||parsed.length>2000)throw Error('Le fichier doit contenir un tableau de 2000 commandes maximum.');if(!parsed.every(x=>x&&typeof x.name==='string'&&x.name.trim()))throw Error('Chaque commande doit avoir un nom.');let added=0;for(const x of parsed){let name=x.name.trim().slice(0,160),environment=String(x.environment||'Autre').slice(0,80);let old=(custom.commands||[]).find(y=>y.name.toLowerCase()===name.toLowerCase()&&y.environment.toLowerCase()===environment.toLowerCase());if(old)continue;let id='cmd-'+Date.now()+'-'+added;let obj={id,name,environment,category:String(x.category||'Divers').slice(0,100),theme:String(x.theme||'').slice(0,100),description:String(x.description||'').slice(0,4000),syntax:String(x.syntax||'').slice(0,4000),example:String(x.example||'').slice(0,8000),notes:String(x.notes||'').slice(0,4000),tags:Array.isArray(x.tags)?x.tags.filter(y=>typeof y==='string').slice(0,20):[]};custom.commands.push(obj);dirtyIds.add('cmd:'+id);added++}if(added)saveLocal();toast(added+' commande(s) importée(s), doublons ignorés.');render()}catch(e){toast('Import impossible : '+e.message)}};input.click()}
function exportCommands(){const data=JSON.stringify(allCommands(),null,2),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tssr-commandes.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

function playQuiz(id){const quiz=custom.quizzes.find(x=>x.id===id);if(!quiz||!quiz.questions?.length)return;let i=0,score=0;const view=$('#view');let holder=document.getElementById('tssr-qcm-player');if(!holder){holder=document.createElement('section');holder.id='tssr-qcm-player';holder.className='tssr-qcm-player';const listing=view.querySelector('.v81-qitems');if(listing){listing.classList.add('tssr-qcm-listing');const layout=document.createElement('div');layout.className='tssr-qcm-layout';listing.parentNode.insertBefore(layout,listing);layout.appendChild(listing);layout.appendChild(holder)}else view.appendChild(holder)}
const draw=()=>{if(i>=quiz.questions.length){const history=JSON.parse(localStorage.getItem('tssr-quiz-history-v81')||'{}');history[id]={score:Math.round(score/quiz.questions.length*100),date:new Date().toISOString()};localStorage.setItem('tssr-quiz-history-v81',JSON.stringify(history));holder.innerHTML=`<div class="tq-top"><h2>QCM terminé !</h2></div><div class="tq-score">${score} / ${quiz.questions.length}</div><p>Résultat enregistré sur cet appareil.</p><button type="button" class="tq-action" id="tq-restart">Recommencer</button>`;holder.querySelector('#tq-restart').onclick=()=>{i=0;score=0;draw()};return}const z=quiz.questions[i];holder.innerHTML=`<div class="tq-top"><div><small>QUESTION ${i+1} / ${quiz.questions.length}</small><h2>${esc(quiz.title)}</h2></div><button type="button" id="tq-close" aria-label="Fermer">✕</button></div><div class="tq-progress"><span style="width:${i/quiz.questions.length*100}%"></span></div><h3>${esc(z.question)}</h3><div class="tq-choices">${z.answers.map((ans,j)=>`<label><input type="radio" name="tq-answer" value="${j}"><span>${'ABCD'[j]||j+1}</span><b>${esc(ans)}</b></label>`).join('')}</div><div id="tq-feedback" aria-live="polite"></div><button type="button" class="tq-action" id="tq-check">Vérifier ma réponse</button>`;holder.querySelector('#tq-close').onclick=()=>{holder.closest('.tssr-qcm-layout')?.querySelector('.tssr-qcm-listing')?.classList.remove('tssr-qcm-listing');holder.remove();const layout=view.querySelector('.tssr-qcm-layout');if(layout){layout.parentNode.insertBefore(layout.firstChild,layout);layout.remove()}};holder.querySelector('#tq-check').onclick=()=>{const chosen=holder.querySelector('input[name="tq-answer"]:checked');if(!chosen){holder.querySelector('#tq-feedback').textContent='Choisis une réponse.';return}const ok=Number(chosen.value)===Number(z.correct);if(ok)score++;holder.querySelectorAll('input').forEach(x=>x.disabled=true);const feedback=holder.querySelector('#tq-feedback');feedback.className=ok?'tq-ok':'tq-no';feedback.textContent=(ok?'✓ Bonne réponse !':'✕ Bonne réponse : '+(z.answers[z.correct]||''))+(z.explanation?' — '+z.explanation:'');const btn=holder.querySelector('#tq-check');btn.textContent=i===quiz.questions.length-1?'Voir mon résultat →':'Question suivante →';btn.onclick=()=>{i++;draw()}}};draw();holder.scrollIntoView({behavior:'smooth',block:'nearest'})}
function githubModal(autoPublish=false){
 if(tssrAdminVerified){if(!confirm('Déconnecter GitHub et quitter le mode administrateur ?'))return;token='';sessionStorage.removeItem('tssr-github-session-v636');tssrSetAdmin(false);toast('Mode administrateur désactivé.');return;}
 modal('Connexion GitHub',`<p>Pour modifier le site, connecte-toi avec un jeton GitHub autorisé sur <code>${REPO}</code> (Contents : Read and write). Le jeton reste uniquement en mémoire dans cet onglet.</p><label>Jeton GitHub<input type="password" id="gitToken" class="formfield" placeholder="github_pat_..."></label><div class="actions"><button type="button" class="btn primary" id="setToken">Vérifier et connecter</button><button type="button" class="btn" id="forgetToken">Annuler</button></div><p class="editorhelp">Ne partage jamais ton jeton. Les commandes de modification apparaissent seulement après validation.</p>`);
 $('#setToken').onclick=async()=>{const candidate=$('#gitToken').value.trim();if(!candidate){toast('Indique ton jeton GitHub.');return;}const btn=$('#setToken');btn.disabled=true;btn.textContent='Vérification…';try{const res=await fetch('https://api.github.com/repos/'+REPO+'/contents/'+DATA+'?ref=main',{headers:{Authorization:'Bearer '+candidate,Accept:'application/vnd.github+json'},cache:'no-store'});if(!res.ok)throw Error('Accès au dépôt refusé (HTTP '+res.status+').');token=candidate;sessionStorage.setItem('tssr-github-session-v636',candidate);$('#gitToken').value='';$('#modal').close();tssrSetAdmin(true);toast('✓ GitHub connecté — mode administrateur activé.');if(autoPublish)publish();}catch(err){token='';tssrSetAdmin(false);toast('Connexion impossible : '+err.message);}finally{btn.disabled=false;btn.textContent='Vérifier et connecter';}};
 $('#forgetToken').onclick=()=>$('#modal').close();
}
const b64utf8=s=>btoa(Array.from(new TextEncoder().encode(s),c=>String.fromCharCode(c)).join(''));
const fromB64=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,'')),c=>c.charCodeAt(0)));
let tssrPublishInFlight=null;
async function publish(){if(!token||!tssrAdminVerified)return false;if(tssrPublishInFlight){await tssrPublishInFlight;if(!dirtyIds.size)return true;}const task=publishOnce();tssrPublishInFlight=task;try{return await task}finally{if(tssrPublishInFlight===task)tssrPublishInFlight=null;if(dirtyIds.size&&token)scheduleTssrAutosave()}}
async function publishOnce(){if(!token){githubModal(true);toast('Connecte GitHub : le brouillon est sauvegardé et la publication reprendra.');return false}if(!dirtyIds.size){toast('Aucune modification locale à publier.');return}try{const url=`https://api.github.com/repos/${REPO}/contents/${DATA}`;const head={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
for(let attempt=0;attempt<2;attempt++){let old=await fetch(url+'?t='+Date.now(),{headers:head,cache:'no-store'});let live={pages:[],quizzes:[],cheats:[],commands:[]},remoteSha=null;if(old.ok){
 const raw=await old.text();
 if(!raw.trim())throw Error('GitHub a renvoyé une réponse vide lors de la lecture. Réessaie dans quelques instants.');
 let j;try{j=JSON.parse(raw)}catch(e){throw Error('Réponse GitHub illisible lors de la lecture : '+e.message)}
 if(!j.sha||typeof j.content!=='string')throw Error('Réponse GitHub incomplète : SHA ou contenu manquant. Aucune donnée écrasée.');
 remoteSha=j.sha;
 // GitHub Contents API omet le contenu base64 des fichiers > 1 Mo.
 // Lire alors le blob par son SHA, sans modifier le fichier distant.
 let encoded=j.content;
 if(!encoded.trim() && Number(j.size)>0){
   const blobUrl=`https://api.github.com/repos/${REPO}/git/blobs/${encodeURIComponent(j.sha)}`;
   const blobResponse=await fetch(blobUrl,{headers:head,cache:'no-store'});
   const blobText=await blobResponse.text();
   if(!blobResponse.ok)throw Error('Lecture du gros fichier GitHub impossible : HTTP '+blobResponse.status);
   let blob;try{blob=JSON.parse(blobText)}catch(e){throw Error('Réponse GitHub invalide lors de la lecture du gros fichier : '+e.message)}
   if(blob.encoding!=='base64'||typeof blob.content!=='string'||!blob.content.trim())throw Error('GitHub ne fournit pas le contenu du gros fichier. Publication annulée sans écrasement.');
   encoded=blob.content;
 }
 const decoded=fromB64(encoded);
 if(!decoded.trim())throw Error('Le contenu distant est vide ou inaccessible. Publication interrompue pour protéger les cours.');
 try{live=JSON.parse(decoded)}catch(e){throw Error('Le fichier data/custom.json sur GitHub contient un JSON invalide : '+e.message+'. Aucune donnée écrasée.')}
 if(!live||typeof live!=='object'||Array.isArray(live))throw Error('Format de data/custom.json invalide. Publication interrompue.');
}else if(old.status!==404){const detail=(await old.text()).slice(0,200);throw Error('Lecture GitHub impossible : HTTP '+old.status+(detail?' — '+detail:''))}if(!Array.isArray(live.pages))live.pages=[];if(!Array.isArray(live.quizzes))live.quizzes=[];if(!Array.isArray(live.cheats))live.cheats=[];if(!Array.isArray(live.commands))live.commands=[];if(!Array.isArray(live.library))live.library=defaultLibrary.map(x=>({...x}));
for(const id of [...dirtyIds].filter(x=>!x.startsWith('quiz:')&&!x.startsWith('cheat:')&&!x.startsWith('cmd:')&&!x.startsWith('library:')&&!x.startsWith('management:'))){let original=remoteSnapshot.get(id),now=live.pages.find(x=>x.id===id);if(original&&now&&JSON.stringify(now)!==original){throw Error('Ce cours a été modifié ailleurs. Recharge le site avant de publier pour éviter un écrasement.')}}
// Migrate legacy duplicates from the previous site without touching unrelated notes.
const baseTitles=new Map(catalog.filter(x=>x.kind==='cours').map(x=>[x.title.toLocaleLowerCase('fr'),x]));
const editedBaseNames=new Set([...dirtyIds].filter(id=>id.startsWith('base:')).map(id=>catalog.find(c=>'base:'+c.file===id)?.title.toLocaleLowerCase('fr')).filter(Boolean));
if(editedBaseNames.size){live.pages=live.pages.filter(p=>!editedBaseNames.has(String(p.title||'').toLocaleLowerCase('fr'))||dirtyIds.has(p.id))}
for(const id of [...dirtyIds].filter(x=>!x.startsWith('quiz:')&&!x.startsWith('cheat:')&&!x.startsWith('cmd:')&&!x.startsWith('library:')&&!x.startsWith('management:'))){let mine=custom.pages.find(x=>x.id===id);let ix=live.pages.findIndex(x=>x.id===id);if(mine){if(ix>=0)live.pages[ix]=mine;else live.pages.push(mine)}else if(ix>=0)live.pages.splice(ix,1)}
for(const id of dirtyIds){if(id.startsWith('management:'))live.management=custom.management;if(id.startsWith('library:')){let key=id.slice(8),mine=(custom.library||[]).find(x=>x.id===key);live.library=live.library.filter(x=>x.id!==key);if(mine)live.library.push(mine)}if(id.startsWith('quiz:')){let key=id.slice(5),mine=custom.quizzes.find(x=>x.id===key);live.quizzes=live.quizzes.filter(x=>x.id!==key);if(mine)live.quizzes.push(mine)}if(id.startsWith('cmd:')){let key=id.slice(4),mine=(custom.commands||[]).find(x=>x.id===key);live.commands=live.commands.filter(x=>x.id!==key);if(mine)live.commands.push(mine)}if(id.startsWith('cheat:')){let key=id.slice(6),mine=(custom.cheats||[]).find(x=>x.id===key);live.cheats=live.cheats.filter(x=>x.id!==key);if(mine)live.cheats.push(mine)}}
const result=await fetch(url,{method:'PUT',headers:{...head,'Content-Type':'application/json'},body:JSON.stringify({message:'TSSR : sauvegarde des cours',content:b64utf8(JSON.stringify(live,null,2)),branch:'main',...(remoteSha?{sha:remoteSha}:{})})});if(result.status===409&&attempt===0)continue;if(!result.ok){const raw=await result.text();let error={};try{error=raw?JSON.parse(raw):{}}catch(e){}throw Error(error.message||('Écriture GitHub refusée : HTTP '+result.status+(raw?' — '+raw.slice(0,160):' (réponse vide)')))}
custom=live;reconcileHidden();remoteSnapshot=new Map(live.pages.map(p=>[p.id,JSON.stringify(p)]));dirtyIds.clear();await tssrDraftWriteQueue.catch(()=>{});await tssrDraftClear().catch(e=>console.warn(e));localStorage.removeItem(storageKey);localStorage.removeItem(oldStorageKey);dirty=false;toast('✓ Enregistré sur GitHub. La publication du site peut prendre quelques minutes.');render();return true}
}catch(e){toast('Publication impossible : '+e.message);return false}}

// V75 : restauration non destructive des contenus HTML importés depuis du Markdown aplati.
function tssrRestoreStructure(source){
 const template=document.createElement('template');template.innerHTML=DOMPurify.sanitize(source||'');
 const headings=/^(?:\d+(?:\.\d+)*\.?\s+.{4,}|(?:Définitions essentielles|Options à mémoriser|Commandes indispensables|Extensions à connaître|Les pièges à éviter|Exemples?\s*:|Présentation de la commande.*|Fiche mémo.*))$/i;
 const result=document.createElement('div');
 for(const child of [...template.content.childNodes]){
  if(child.nodeType!==1||!['P','LI'].includes(child.tagName)||!child.textContent.includes('\n')){result.append(child.cloneNode(true));continue;}
  // Ne pas convertir des blocs contenant déjà des éléments riches (images, tableaux, code).
  if(child.querySelector('img,table,pre,code')){result.append(child.cloneNode(true));continue;}
  const lines=child.textContent.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.length<2){result.append(child.cloneNode(true));continue;}
  for(const line of lines){
   const heading=headings.test(line)&&line.length<110;
   const el=document.createElement(heading?'h3':/^(?:[-*•]\s)/.test(line)?'p':'p');
   el.textContent=line; if(heading)el.className='tssr-restored-heading';
   result.append(el);
  }
 }
 return result.innerHTML;
}
function tssrDisplayHtml(source){return DOMPurify.sanitize(source||'')}
// Extraction des commandes réelles présentes dans les exemples des cours, sans les inventer.
function tssrCourseCommands(){
 // Indexer uniquement les blocs de code authentiques, jamais une phrase du cours.
 const found=new Map();
 const known={
 tar:['Archivage','Créer, lister ou extraire des archives'],gzip:['Compression','Compresser des fichiers au format gzip'],gunzip:['Compression','Décompresser des fichiers gzip'],bzip2:['Compression','Compresser des fichiers au format bzip2'],bunzip2:['Compression','Décompresser des fichiers bzip2'],
 ls:['Fichiers','Lister les fichiers et répertoires'],cd:['Navigation','Changer de répertoire'],pwd:['Navigation','Afficher le répertoire courant'],mkdir:['Fichiers','Créer un répertoire'],cp:['Fichiers','Copier des fichiers'],mv:['Fichiers','Déplacer ou renommer des fichiers'],rm:['Fichiers','Supprimer des fichiers'],cat:['Fichiers','Afficher un fichier texte'],grep:['Recherche','Rechercher un motif dans du texte'],find:['Recherche','Rechercher des fichiers'],chmod:['Permissions','Modifier les permissions'],chown:['Permissions','Changer le propriétaire'],ps:['Processus','Afficher les processus'],kill:['Processus','Envoyer un signal à un processus'],systemctl:['Services','Administrer les services systemd'],ip:['Réseau','Afficher ou configurer les paramètres réseau'],ping:['Réseau','Tester la connectivité'],ss:['Réseau','Afficher les sockets réseau'],ssh:['Réseau','Ouvrir une session distante sécurisée'],curl:['Réseau','Effectuer une requête réseau'],apt:['Paquets','Gérer les paquets Debian/Ubuntu'],sudo:['Privilèges','Exécuter une commande avec des privilèges élevés'],
 'Get-Service':['Services','Consulter les services Windows'], 'Get-Process':['Processus','Consulter les processus'], 'Get-ChildItem':['Fichiers','Lister les éléments'], 'Get-Content':['Fichiers','Lire un fichier'], 'Set-Location':['Navigation','Changer de répertoire'], 'Test-Connection':['Réseau','Tester une connexion'], 'Get-NetIPAddress':['Réseau','Afficher les adresses IP'],
 ipconfig:['Réseau','Afficher la configuration IP Windows'],tracert:['Réseau','Afficher le chemin réseau'],nslookup:['DNS','Interroger le DNS'],netstat:['Réseau','Afficher les connexions réseau'],dir:['Fichiers','Lister un répertoire Windows']
 };
 const normalize=x=>String(x||'').trim().replace(/^\$\s+|^PS[^>]*>\s*|^[A-Za-z]:\\[^>]*>\s*/,'');
 for(const page of all().filter(x=>x.kind==='cours')){
  const snippets=[];
  if(page.rawMarkdown){
   const raw=page.rawMarkdown;
   const coursePart=raw.split(/===\s*FICHE DE R[ÉE]VISION\s*===/i)[0];
   for(const match of coursePart.matchAll(/```(?:bash|sh|shell|console|powershell|ps1|cmd|bat|dos|terminal)?[^\n]*\n([\s\S]*?)```/gi))snippets.push(match[1]);
  }
  if(!snippets.length&&page.html){const box=document.createElement('div');box.innerHTML=DOMPurify.sanitize(page.html);for(const pre of box.querySelectorAll('pre'))snippets.push(pre.textContent||'')}
  for(const snippet of snippets){
   for(const original of snippet.split(/\r?\n/)){
    const line=normalize(original);if(!line||line.startsWith('#')||line.length>180||/[<>]/.test(line))continue;
    const token=line.match(/^([A-Za-z][\w-]*)\b/);if(!token)continue;
    const name=Object.keys(known).find(k=>k.toLowerCase()===token[1].toLowerCase());if(!name)continue;
    // Pas de faux exemples comme « gzip ou bzip2 » ou des descriptions en français.
    const rest=line.slice(token[0].length).trim();
    if(!rest||/^(?:ou|et|peut|permet|est|sert|avec|pour|correspond|signifie|:)/i.test(rest))continue;
    if(!/^(?:[-./~$\\]|\w+[./\\]|\w+\.(?:txt|tar|gz|bz2|log|conf|json|csv|zip)|\d|\$\w|["'])/.test(rest))continue;
    const environment=/^(Get-|Set-|New-|Remove-|Test-)/i.test(name)?'PowerShell':/Windows|CMD/i.test(page.category||'')?'Windows CMD':'Linux / Bash';
    const key=environment.toLowerCase()+':'+name.toLowerCase();
    if(found.has(key))continue;
    found.set(key,{id:'auto-course-'+key.replace(/[^a-z0-9]+/g,'-'),name,environment,category:known[name][0],theme:page.title,description:known[name][1],syntax:name+' [options] [arguments]',example:line,notes:'Exemple provenant du chapitre « '+page.title+' ». À adapter à ton environnement.',tags:[page.title,'Cours'],sourceChapterId:page.id});
   }
  }
 }
 return [...found.values()];
}
function allCommands(){const hidden=management().hiddenCommands||[];const map=new Map(builtInCommands.filter(x=>!hidden.includes(x.id)).map(x=>[x.id,x]));for(const x of (custom.commands||[]))map.set(x.id,x);const existing=new Set([...map.values()].map(x=>String(x.environment).toLowerCase()+":"+String(x.name).toLowerCase()));for(const x of tssrCourseCommands()){const key=x.environment.toLowerCase()+":"+x.name.toLowerCase();if(!existing.has(key)){map.set(x.id,x);existing.add(key)}}return [...map.values()]};
async function restoreGithubSession(){
 const saved=sessionStorage.getItem('tssr-github-session-v636');
 if(!saved)return;
 try{
  const r=await fetch('https://api.github.com/repos/'+REPO+'/contents/'+DATA+'?ref=main',{headers:{Authorization:'Bearer '+saved,Accept:'application/vnd.github+json'},cache:'no-store'});
  if(!r.ok)throw Error('Session expirée');
  token=saved;tssrSetAdmin(true);
  if(dirtyIds.size)scheduleTssrAutosave();
 }catch(e){sessionStorage.removeItem('tssr-github-session-v636');token='';}
}
async function init(){if(!builtInCommands.length){try{let r0=await fetch('data/commandes-reseau.json?v=25.8',{cache:'no-store'});if(r0.ok){let data=await r0.json();if(Array.isArray(data))builtInCommands=data;} }catch(e){console.warn('Commandes intégrées indisponibles',e)}}try{let r=await fetch('data/catalog.json');if(r.ok)catalog=await r.json();r=await fetch(DATA+'?v='+Date.now(),{cache:'no-store'});if(r.ok)custom=await r.json()}catch(e){console.warn(e)}if(!Array.isArray(custom.pages))custom.pages=[];if(!Array.isArray(custom.quizzes))custom.quizzes=[];if(!Array.isArray(custom.cheats))custom.cheats=[];if(!Array.isArray(custom.commands))custom.commands=[];if(!Array.isArray(custom.library))custom.library=defaultLibrary.map(x=>({...x}));remoteSnapshot=new Map(custom.pages.map(p=>[p.id,JSON.stringify(p)]));try{const d=JSON.parse(localStorage.getItem(storageKey)||'null');if(d?.data&&Array.isArray(d.dirtyIds)&&d.dirtyIds.length){for(const id of d.dirtyIds){let p=d.data.pages?.find(x=>x.id===id);if(id.startsWith('management:')){custom.management=d.data.management||custom.management;dirtyIds.add(id);continue}if(id.startsWith('library:')){custom.library=Array.isArray(d.data.library)?d.data.library:custom.library;dirtyIds.add(id);continue}if(id.startsWith('quiz:')){let x=d.data.quizzes?.find(q=>q.id===id.slice(5));custom.quizzes=custom.quizzes.filter(q=>q.id!==id.slice(5));if(x)custom.quizzes.push(x);dirtyIds.add(id);continue}if(id.startsWith('cmd:')){let x=d.data.commands?.find(q=>q.id===id.slice(4));custom.commands=custom.commands.filter(q=>q.id!==id.slice(4));if(x)custom.commands.push(x);dirtyIds.add(id);continue}if(id.startsWith('cheat:')){let x=d.data.cheats?.find(q=>q.id===id.slice(6));custom.cheats=custom.cheats.filter(q=>q.id!==id.slice(6));if(x)custom.cheats.push(x);dirtyIds.add(id);continue}if(p){custom.pages=custom.pages.filter(x=>x.id!==id);custom.pages.push(p);dirtyIds.add(id)}else{custom.pages=custom.pages.filter(x=>x.id!==id);dirtyIds.add(id)}}dirty=true;toast('Modifications locales non publiées récupérées.')}}catch(e){console.warn('Brouillon ignoré',e)}
 try{const d=await tssrDraftRead();if(d?.data&&Array.isArray(d.dirtyIds)&&d.dirtyIds.length){
 for(const id of d.dirtyIds){if(dirtyIds.has(id))continue;
  if(id.startsWith('management:'))custom.management=d.data.management||custom.management;
  else if(id.startsWith('library:'))custom.library=d.data.library||custom.library;
  else if(id.startsWith('quiz:')){const key=id.slice(5);custom.quizzes=custom.quizzes.filter(x=>x.id!==key);const x=d.data.quizzes?.find(x=>x.id===key);if(x)custom.quizzes.push(x)}
  else if(id.startsWith('cmd:')){const key=id.slice(4);custom.commands=custom.commands.filter(x=>x.id!==key);const x=d.data.commands?.find(x=>x.id===key);if(x)custom.commands.push(x)}
  else if(id.startsWith('cheat:')){const key=id.slice(6);custom.cheats=custom.cheats.filter(x=>x.id!==key);const x=d.data.cheats?.find(x=>x.id===key);if(x)custom.cheats.push(x)}
  else{const x=d.data.pages?.find(x=>x.id===id);custom.pages=custom.pages.filter(x=>x.id!==id);if(x)custom.pages.push(x)}
  dirtyIds.add(id);
 }dirty=true;toast('Brouillon volumineux récupéré depuis IndexedDB.');
 }}catch(e){console.warn('Brouillon IndexedDB indisponible',e)}
 reconcileHidden();restoreRouteFromHash();await restoreGithubSession();
 // Indexation asynchrone des supports statiques, sans ralentir l'affichage initial.
 const staticCourses=all().filter(p=>p.kind==='cours'&&p.file&&!p.html);
 Promise.allSettled(staticCourses.map(async p=>{try{const r=await fetch(p.file);if(r.ok)tssrStaticCourseText.set(p.file,await r.text())}catch(e){}})).then(()=>{if($('#search')?.value.trim())tssrRenderGlobalSearch($('#search').value.trim())});}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-course-tab]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 const id=b.dataset.courseId,tab=b.dataset.courseTab,p=all().find(x=>x.id===id);if(!p)return;
 const tabs=document.querySelectorAll('.tssr-course-tabs button');tabs.forEach(t=>t.classList.toggle('active',t.dataset.courseTab===tab));
 const article=document.querySelector('.article');if(!article)return;
 if(tab==='cours'){current=id;render();return}
 if(tab==='fiche'){
  const html=await revisionSourceHtml(p);const restored=await tssrFicheStructuree(p);const extracted=restored||p.revisionHtml||extractRevisionHtml(html);const notes=revisionNotes(id);
  article.classList.add("tssr-v82-revision");article.innerHTML=`<div class="articlebar"><span class="pill">Fiche de révision</span><span class="muted">${esc(p.title)}</span></div><div class="content"><h2>Les points clés du chapitre</h2>${extracted.trim()?tssrRevisionHtml(restored?{...p,revisionHtml:restored,rawMarkdown:''}:p,extracted):'<p class="muted">Fiche à rédiger lors de la reconstruction du cours.</p>'}${notes?.html?`<h3>Mes notes</h3>${DOMPurify.sanitize(notes.html)}`:''}<div class="actions"><button class="btn primary" data-revision-edit="${esc(id)}">✎ Modifier mes notes</button></div></div>`;return;
 }
 const qs=(custom.quizzes||[]).filter(x=>Array.isArray(x.questions)&&x.questions.length&&(x.revisionSource===id||x.courseId===id||x.chapterId===id||String(x.title||'').toLocaleLowerCase('fr').includes(p.title.toLocaleLowerCase('fr'))));
 article.innerHTML=`<div class="articlebar"><span class="pill">QCM</span><span class="muted">${esc(p.title)}</span></div><div class="content"><h2>Tester mes connaissances</h2>${qs.length?qs.map(q=>`<button class="btn primary" data-quiz="${esc(q.id)}">Commencer : ${esc(q.title)} (${q.questions.length} questions)</button>`).join(' '):'<p class="muted">Aucun QCM associé pour le moment. Il sera ajouté lors de la reconstruction du chapitre.</p>'}</div>`;
},true);
document.addEventListener('click',e=>{const chapterQuiz=e.target.closest('[data-chapter-qcm]');if(chapterQuiz){goto('cours',chapterQuiz.dataset.chapterQcm);const tab=document.querySelector('[data-course-tab="qcm"]');if(tab)tab.click();return;}const doneButton=e.target.closest('[data-complete-chapter]');if(doneButton){setChapterCompleted(doneButton.dataset.completeChapter,!chapterCompleted(doneButton.dataset.completeChapter));return}let b=e.target.closest('[data-sec],[data-id],[data-revision],[data-revision-edit],[data-folder],[data-edit],[data-delete],[data-quiz],[data-quiz-category],[data-rev-module],[data-q-filter],[data-cheat-category],[data-open-cheat],[data-edit-cheat],[data-delete-cheat],[data-edit-quiz],[data-delete-quiz],[data-cmd-letter],[data-view-command],[data-edit-command],[data-delete-command],[data-manage-course],[data-hide-course],[data-manage-module],[data-gold-module],[data-remove-module],[data-copy-note],[data-news-save],[data-edit-note],[data-remove-note],[data-news-open],#createModule,#restoreCourses,#newCommand,#importCommands,#exportCommands,#newCheat,#newPage,#newQuiz,#connectBtn,#newBtn,#themeBtn,#menuBtn');if(!b)return;if(b.dataset.copyNote){const u=v57Usage();u[b.dataset.copyNote]=(u[b.dataset.copyNote]||0)+1;v57Save('tssr-v57-note-usage',u);navigator.clipboard?.writeText(b.dataset.copyNote).then(()=>toast('Commande copiée'));return}else if(b.dataset.newsSave){const url=b.dataset.newsSave;const article=(window.TSSR_NEWS||[]).find(n=>n.url===url)||v57Bookmarks().find(n=>n.url===url);if(!article)return;const saved=v57Bookmarks();const exists=saved.some(n=>n.url===url);v57Save('tssr-v57-bookmarks',exists?saved.filter(n=>n.url!==url):[article,...saved]);toast(exists?'Article retiré des favoris':'Article sauvegardé sur cet appareil');render();return}else if(b.dataset.editNote){editPersonalNote(b.dataset.editNote);return}else if(b.dataset.removeNote){deletePersonalNote(b.dataset.removeNote);return}else if(b.dataset.newsOpen){return}if(b.dataset.manageCourse)editCourseInfo(b.dataset.manageCourse);else if(b.dataset.hideCourse)removeManagedCourse(b.dataset.hideCourse);else if(b.dataset.manageModule)manageModule(b.dataset.manageModule);else if(b.dataset.goldModule)toggleModuleGold(b.dataset.goldModule);else if(b.dataset.removeModule)removeTssrModule(b.dataset.removeModule);else if(b.id==='createModule')createModule();else if(b.id==='restoreCourses')restoreCourses();else if(b.hasAttribute('data-cmd-letter')){commandLetter=b.dataset.cmdLetter;render()}else if(b.dataset.revisionEdit)editRevisionNotes(b.dataset.revisionEdit);else if(b.dataset.revision)goto('fiches',revisionId(b.dataset.revision));else if(b.dataset.viewCommand)commandDetail(b.dataset.viewCommand);else if(b.dataset.editCommand)commandEditor(b.dataset.editCommand);else if(b.dataset.deleteCommand){if(confirm('Supprimer cette commande ?')){custom.commands=custom.commands.filter(x=>x.id!==b.dataset.deleteCommand);if(builtInCommands.some(x=>x.id===b.dataset.deleteCommand)){const m=management();m.hiddenCommands=m.hiddenCommands||[];if(!m.hiddenCommands.includes(b.dataset.deleteCommand))m.hiddenCommands.push(b.dataset.deleteCommand);saveManagement()}saveLocal('cmd:'+b.dataset.deleteCommand);render();publish()}}else if(b.id==='newCommand')commandEditor();else if(b.id==='importCommands')importCommands();else if(b.id==='exportCommands')exportCommands();else if(b.dataset.sec){goto(b.dataset.sec);$('#sidebar').classList.remove('show')}else if(b.hasAttribute('data-folder')){gotoFolder(b.dataset.folder);$('#sidebar').classList.remove('show')}else if(b.dataset.id){let p=all().find(x=>x.id===b.dataset.id);goto(p?.kind||'cours',b.dataset.id)}else if(b.dataset.edit)editor(b.dataset.edit);else if(b.dataset.delete&&all().find(x=>x.id===b.dataset.delete)?.readonly){removeManagedCourse(b.dataset.delete)}else if(b.dataset.delete){if(confirm('Supprimer ce document ?')){custom.pages=custom.pages.filter(x=>x.id!==b.dataset.delete);saveLocal(b.dataset.delete);goto(section)}}else if(b.hasAttribute('data-rev-module')){revisionModule=b.dataset.revModule;render()}else if(b.hasAttribute('data-q-filter')){quizFilter=b.dataset.qFilter;render()}else if(b.hasAttribute('data-quiz-category')){activeFolder=b.dataset.quizCategory;quizFilter='all';section='quiz';current=null;render()}else if(b.hasAttribute('data-cheat-category')){section='cheats';$('#search').value=b.dataset.cheatCategory;render()}else if(b.dataset.openCheat)openCheat(b.dataset.openCheat);else if(b.dataset.editCheat)newCheat(b.dataset.editCheat);else if(b.dataset.deleteCheat){if(confirm('Supprimer cette cheatsheet ?')){custom.cheats=custom.cheats.filter(x=>x.id!==b.dataset.deleteCheat);saveLocal('cheat:'+b.dataset.deleteCheat);render()}}else if(b.dataset.editQuiz)newQuiz(b.dataset.editQuiz);else if(b.dataset.deleteQuiz){if(confirm('Supprimer ce QCM ?')){custom.quizzes=custom.quizzes.filter(x=>x.id!==b.dataset.deleteQuiz);saveLocal('quiz:'+b.dataset.deleteQuiz);render();publish()}}else if(b.dataset.quiz)playQuiz(b.dataset.quiz);else if(b.id==='newCheat')newCheat();else if(b.id==='newQuiz')newQuiz();else if(['newPage','newBtn'].includes(b.id))editor(null);else if(b.id==='connectBtn')githubModal();else if(b.id==='themeBtn'){document.body.classList.toggle('dark');localStorage.setItem('tssr-theme',document.body.classList.contains('dark')?'dark':'light')}else if(b.id==='menuBtn')document.body.classList.toggle('sidebar-collapsed')});
$('#search').addEventListener('input',()=>{const term=$('#search').value.trim();if(term){current=null;tssrRenderGlobalSearch(term)}else render()});if((localStorage.getItem('tssr-theme')||localStorage.getItem('viking-theme'))==='dark')document.body.classList.add('dark');init();

document.addEventListener('click',e=>{const b=e.target.closest('[data-global-type]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const type=b.dataset.globalType,id=b.dataset.globalId;$('#search').value='';if(type==='Tutoriel'){tutorialSelected=id;goto('tutoriels')}else if(type==='Commande'){section='commandes';current=null;commandDetail(id)}else if(type==='QCM'){goto('quiz');playQuiz(id)}else{goto('cours',id);if(type==='Fiche')setTimeout(()=>document.querySelector('[data-course-tab="fiche"]')?.click(),0)}},true);
