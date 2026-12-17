/* TSSR – gabarit de cours v1 : composants + liaison avec le site (thème et progression par postMessage). */
(function(){
'use strict';
var C=window.COURS||{id:'cours',title:document.title,quiz:[]},D=document,H=D.documentElement;
/* Ouvert directement (hors du cadre du site) : passer par la page du cours, qui applique le verrouillage. */
(function(){var m=/^m(\d\d)-c(\d\d)$/.exec(C.id||'');if(m&&window.top===window&&location.protocol!=='file:')location.replace('../cours-chapitre.html?m='+(+m[1])+'&c='+(+m[2]))})();
function $(s,r){return (r||D).querySelector(s)}function $$(s,r){return [].slice.call((r||D).querySelectorAll(s))}
/* Ancres internes : défiler dans la page (en srcdoc, href="#x" chargerait la page parente). */
D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||a.hasAttribute('data-href'))return;var id=decodeURIComponent(a.getAttribute('href').slice(1));if(!id)return;var t=D.getElementById(id);if(!t)return;e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'})},true);
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function cfg(el){var s=$('script[type="application/json"]',el);try{return JSON.parse(s.textContent)}catch(e){return {}}}
var embedded=window.parent!==window,PQ=new URLSearchParams(window.KITQ||location.search),mode=PQ.get('mode')==='lecture'?'lecture':'interactif';
/* v2 (format « cours normal ») : une seule version, mise en page document ; les composants ne deviennent statiques que pour le PDF */
var V2=C.v===2,LEC=V2?!!PQ.get('print'):mode==='lecture';
H.setAttribute('data-mode',V2?'lecture':mode);if(V2)H.setAttribute('data-v','2');if(embedded)H.setAttribute('data-emb','1');
if(V2){try{parent.postMessage({tssr:'v2'},'*')}catch(e){}addEventListener('afterprint',function(){if(PQ.get('print'))go('interactif',false)})}
function go(m,print){if(embedded){parent.postMessage({tssr:'reload',mode:m,y:Math.round(scrollY),print:!!print},'*');return}var q=new URLSearchParams(location.search);q.set('mode',m);var th=H.getAttribute('data-theme');if(th)q.set('theme',th);q.set('y',Math.round(scrollY));if(print)q.set('print','1');else q.delete('print');try{parent.postMessage({tssr:'mode',mode:m},'*')}catch(e){}location.replace(location.pathname+'?'+q.toString())}
/* ---- thème ---- */
function setTheme(t){if(t==='light'||t==='dark')H.setAttribute('data-theme',t)}
try{var p=new URLSearchParams(location.search);if(p.get('theme'))setTheme(p.get('theme'));if(p.get('accent'))H.style.setProperty('--ac',p.get('accent'))}catch(e){}
function pnav(d){var old=D.getElementById('pnav');if(old)old.remove();if(!d.prev&&!d.next)return;var n=D.createElement('nav');n.id='pnav';n.className='pnav';n.setAttribute('aria-label','Cours précédent et suivant');
 var cell=function(x,k){if(!x)return '<span class="pn-x"></span>';return '<a class="pn-'+k+'" href="#" data-href="'+esc(x.href)+'"><small>'+(k==='p'?'← Cours précédent':'Cours suivant →')+'</small><b>'+esc(x.t)+'</b><span>Module '+x.m+' · '+esc(x.mt)+(x.f==='fait'?' · <em style="color:#4CC38A;font-style:normal;font-weight:700">✓ terminé</em>':x.f==='encours'?' · commencé':'')+'</span></a>'};
 n.innerHTML=cell(d.prev,'p')+cell(d.next,'n');var mn=$('main')||D.body;mn.appendChild(n);if(location.hash==='#pnav')n.scrollIntoView({behavior:'instant'});
 $$('a',n).forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();parent.postMessage({tssr:'goto',href:a.dataset.href},'*')})})}
addEventListener('message',function(e){var d=e.data;if(d&&d.tssr==='setmode'){if(d.mode!==mode)go(d.mode,!!d.print);return}if(d&&d.tssr==='pn'){pnav(d);return}if(!d||d.tssr!=='theme')return;setTheme(d.theme);if(d.accent)H.style.setProperty('--ac',d.accent)});
/* ---- progression vers le site ---- */
var st={read:0,touched:0,total:0,quiz:null,done:false},tm;
function send(){clearTimeout(tm);tm=setTimeout(function(){try{parent.postMessage({tssr:'progress',course:C.id,mode:mode,read:st.read,acts:[st.touched,st.total],quiz:st.quiz,done:st.done},'*')}catch(e){}},250)}
var KEY='tssr:'+(C.id||'cours');
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
/* ---- barre du haut ---- */
var top=D.createElement('header');top.className='top';
top.innerHTML='<a href="#" id="kback">← Catalogue des cours</a><span>'+esc(C.module||'')+(C.chapter?' · '+esc(C.chapter):'')+'</span><b>'+esc(C.short||C.title||'')+'</b><div class="prog" aria-label="Progression de lecture"><i id="pbar"></i></div><div class="seg" role="group" aria-label="Version du cours"><button type="button" data-m="interactif" aria-pressed="'+(!LEC)+'">Interactif</button><button type="button" data-m="lecture" aria-pressed="'+LEC+'">Lecture</button></div><button type="button" class="thm" id="pdf" title="Imprimer ou enregistrer en PDF">PDF</button>'+(embedded?'':'<button type="button" class="thm" id="thm">Jour / nuit</button>');
D.body.insertBefore(top,D.body.firstChild);
$('#kback').addEventListener('click',function(e){e.preventDefault();try{parent.postMessage({tssr:'nav',to:'catalogue'},'*')}catch(x){}});
$$('.seg button',top).forEach(function(b){b.addEventListener('click',function(){if(b.dataset.m!==mode)go(b.dataset.m)})});
$('#pdf').addEventListener('click',function(){if(LEC)print();else go('lecture',true)});
if(PQ.get('y'))setTimeout(function(){scrollTo({top:+PQ.get('y'),behavior:'instant'})},60);
if(PQ.get('print'))setTimeout(function(){print()},900);
if(!embedded)$('#thm').addEventListener('click',function(){var dark=(H.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark';setTheme(dark?'light':'dark')});
/* ---- blocs de code ---- */
/* Coloration : commande (k-c) · option (k-o) · argument (k-a) · opérateur | > >> (k-op).
   data-sh="cmd|ps|bash|ios" sur un bloc : étiquette du terminal, invite par défaut, options « /X » pour cmd. */
var SHN={cmd:'CMD',ps:'POWERSHELL',bash:'BASH',ios:'CISCO IOS'},SHP={cmd:'C:\\>',ps:'PS C:\\>',bash:'$',ios:''};
function hl(line,sh){
 if(line.charAt(0)==='#')return '<span class="k-m"># '+esc(line.slice(1))+'</span>';
 if(line.charAt(0)==='>')return '<span class="k-out">'+esc(line.slice(1))+'</span>';
 var ps=(sh in SHP?SHP[sh]:'$'),m=/^\{([^}]*)\}/.exec(line);if(m){ps=m[1];line=line.slice(m[0].length)}
 var first=true;return (ps?'<span class="k-p">'+esc(ps)+' </span>':'')+line.split(/(\s+)/).map(function(w){if(!w||/^\s+$/.test(w))return w;
  if(first){first=false;return '<span class="k-c">'+esc(w)+'</span>'}
  if(w==='|'||w==='&&'||w==='||'||w===';'){first=true;return '<span class="k-op">'+esc(w)+'</span>'}
  if(/^\d?>>?$|^<$|^2>&1$/.test(w))return '<span class="k-op">'+esc(w)+'</span>';
  if(/^-[A-Za-z?-]/.test(w)||(sh==='cmd'&&/^\/[^\/\\]+$/.test(w)))return '<span class="k-o">'+esc(w)+'</span>';
  return '<span class="k-a">'+esc(w)+'</span>'}).join('')}
$$('.cb[data-code]').forEach(function(b){var lines=b.dataset.code.split('\n'),sh=b.dataset.sh;b.innerHTML=(SHN[sh]?'<span class="sh sh-'+sh+'">'+SHN[sh]+'</span>':'')+'<pre>'+lines.map(function(l){return hl(l,sh)}).join('\n')+'</pre><button class="cp" type="button">Copier</button>';
 /* lien commande → fiche de l'onglet Commandes (sauf lignes tapées dans un sous-programme : MariaDB, sftp, DISKPART…) */
 if(SHN[sh])$$('.k-c',b).forEach(function(k){var pp=k.previousElementSibling,pr=pp&&pp.classList.contains('k-p')?pp.textContent:'';if(/MariaDB|mysql|sftp|ftp>|DISKPART|^\s*>\s*$/.test(pr))return;var w=k.textContent.replace(/^(sudo)$/,''),s2=sh;if(!w||/[=$"(]/.test(w))return;if(sh==='ps'&&w.indexOf('-')<0)s2='cmd';var id=s2+'-'+w.toLowerCase().replace(/\.exe$/,'').replace(/[^a-z0-9._-]+/g,'_');k.classList.add('k-lk');k.title='Voir la fiche « '+w+' » dans l’onglet Commandes';k.addEventListener('click',function(){if(embedded)parent.postMessage({tssr:'cmd',id:id},'*');else location.href='../commandes.html#'+id})});
 $('.cp',b).addEventListener('click',function(e){var t=e.target,txt=lines.filter(function(l){return l[0]!=='#'&&l[0]!=='>'}).map(function(l){return l.replace(/^\{[^}]*\}/,'')}).join('\n');try{navigator.clipboard.writeText(txt).then(function(){t.textContent='Copié ✓';setTimeout(function(){t.textContent='Copier'},1400)},function(){t.textContent='Copie refusée'})}catch(x){t.textContent='Copie refusée'}})});
/* ---- bandeau : terminal animé ---- */
$$('[data-kit="hero"]').forEach(function(el){var L=cfg(el).lines||[];if(LEC){el.style.display='none';return}el.className+=' heroart';el.innerHTML='<div class="bar"><i></i><i></i><i></i></div><pre aria-hidden="true"></pre>';var pre=$('pre',el),i=0,j=0,buf='';
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){pre.innerHTML=L.map(function(l){return hl(l)}).join('\n');return}
 (function tick(){if(i>=L.length){setTimeout(function(){i=0;j=0;buf='';tick()},4000);return}var l=L[i],cmd=l.charAt(0)!=='>'&&l.charAt(0)!=='#';
  if(cmd&&j<l.length){if(!j){var mm=/^\{[^}]*\}/.exec(l);if(mm)j=mm[0].length}j++;pre.innerHTML=buf+hl(l.slice(0,j))+'<span class="caret"></span>';setTimeout(tick,45)}else{buf+=hl(l)+'\n';i++;j=0;pre.innerHTML=buf+'<span class="caret"></span>';setTimeout(tick,cmd?420:140)}})()});
/* ---- explorateur cliquable ---- */
$$('[data-kit="explorer"]').forEach(function(el){var c=cfg(el),I=c.items||[];if(LEC){el.innerHTML='<table class="stack"><thead><tr><th>Élément</th><th>Rôle</th><th>Exemple</th></tr></thead><tbody>'+I.map(function(d){return '<tr><td data-l="Élément"><code>'+esc(d[0])+'</code></td><td data-l="Rôle">'+esc(d[1])+'</td><td data-l="Exemple">'+esc(d[2]||'')+'</td></tr>'}).join('')+'</tbody></table>';return}el.innerHTML='<div class="exp"><div class="dirs"></div><div class="dinfo" aria-live="polite"></div></div>';var dirs=$('.dirs',el),info=$('.dinfo',el);
 dirs.innerHTML=I.map(function(d,i){return '<button type="button" data-i="'+i+'">'+esc(d[0])+'</button>'}).join('');
 function show(i){$$('button',dirs).forEach(function(b){b.classList.toggle('on',+b.dataset.i===i)});var d=I[i];info.innerHTML='<h4>'+esc(d[0])+'</h4><p>'+esc(d[1])+'</p>'+(d[2]?'<small>'+esc(d[2])+'</small>':'')}
 dirs.addEventListener('click',function(e){var b=e.target.closest('button');if(b){show(+b.dataset.i);touch(el)}});show(c.start||0)});
/* ---- ligne décortiquée ---- */
$$('[data-kit="clickline"]').forEach(function(el){var P=cfg(el).parts||[];if(LEC){el.innerHTML='<table class="stack"><thead><tr><th>Partie</th><th>Signification</th></tr></thead><tbody>'+P.map(function(p){return '<tr><td data-l="Partie"><code>'+esc(p[0])+'</code></td><td data-l="Sens">'+esc(p[1])+'</td></tr>'}).join('')+'</tbody></table>';return}el.innerHTML='<div class="lsl" role="group"></div><div class="lsx" aria-live="polite"></div>';var l=$('.lsl',el),x=$('.lsx',el);
 l.innerHTML=P.map(function(p,i){return '<button type="button" data-i="'+i+'">'+esc(p[0])+'</button>'}).join('');
 function show(i){$$('button',l).forEach(function(b){b.classList.toggle('on',+b.dataset.i===i)});x.textContent=P[i][1]}
 l.addEventListener('click',function(e){var b=e.target.closest('button');if(b){show(+b.dataset.i);touch(el)}});show(0)});
/* ---- question rapide ---- */
$$('[data-kit="verif"]').forEach(function(el){var c=cfg(el);if(LEC){el.innerHTML='<div class="box astuce"><b>Question de contrôle</b>'+esc(c.q)+'<p style="margin:6px 0 0"><strong>Réponse :</strong> '+esc(c.o[c.a])+' — '+esc(c.e||'')+'</p></div>';return}el.className+=' vf kit-in';el.innerHTML='<p>'+esc(c.q)+'</p>'+c.o.map(function(o,j){return '<button type="button" data-j="'+j+'">'+esc(o)+'</button>'}).join('')+'<div class="ex">'+esc(c.e||'')+'</div>';
 el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||el.classList.contains('done'))return;var ok=+b.dataset.j===c.a;b.classList.add(ok?'good':'bad');if(ok){el.classList.add('done');$$('button',el)[c.a].classList.add('good')}else b.disabled=true;touch(el)})});
/* ---- calculateur chmod ---- */
$$('[data-kit="chmod"]').forEach(function(el){if(LEC){el.innerHTML='<table class="stack"><thead><tr><th>Octal</th><th>Symbolique</th><th>Usage courant</th></tr></thead><tbody>'+[['644','-rw-r--r--','fichier lisible par tous, modifiable par le propriétaire'],['600','-rw-------','fichier privé'],['755','-rwxr-xr-x','programme ou dossier public'],['750','-rwxr-x---','exécutable ou dossier réservé au groupe'],['700','-rwx------','dossier privé'],['770','-rwxrwx---','dossier partagé par un groupe']].map(function(r){return '<tr><td data-l="Octal"><code>'+r[0]+'</code></td><td data-l="Symbolique"><code>'+r[1]+'</code></td><td data-l="Usage">'+r[2]+'</td></tr>'}).join('')+'</tbody></table><p style="font-size:14.5px;color:var(--mu)">Calcul : <code>r</code> = 4, <code>w</code> = 2, <code>x</code> = 1 ; on additionne pour chaque bloc (propriétaire, groupe, autres).</p>';return}var rows=['Propriétaire','Groupe','Autres'],def=[1,1,1,1,0,1,1,0,0];el.className+=' cc kit-in';
 el.innerHTML=rows.map(function(r,i){return '<div class="row"><b>'+r+'</b>'+['r','w','x'].map(function(l,j){var n=i*3+j;return '<label><input type="checkbox" data-b="'+n+'"'+(def[n]?' checked':'')+'>'+l+'</label>'}).join('')+'</div>'}).join('')+'<div class="res"><span class="big">754</span><span class="sym">-rwxr-xr--</span></div><div class="cb" data-code=""></div><div class="pre">'+['644','755','600','700','750','770'].map(function(x){return '<button type="button" data-p="'+x+'">'+x+'</button>'}).join('')+'</div>';
 function upd(){var b=$$('[data-b]',el).map(function(i){return i.checked?1:0}),o='',s='-';for(var g=0;g<3;g++){o+=b[g*3]*4+b[g*3+1]*2+b[g*3+2];s+=(b[g*3]?'r':'-')+(b[g*3+1]?'w':'-')+(b[g*3+2]?'x':'-')}$('.big',el).textContent=o;$('.sym',el).textContent=s;var cb=$('.cb',el);cb.dataset.code='chmod '+o+' fichier';cb.innerHTML='<pre>'+hl(cb.dataset.code)+'</pre><button class="cp" type="button">Copier</button>';$('.cp',cb).onclick=function(e){try{navigator.clipboard.writeText(cb.dataset.code);e.target.textContent='Copié ✓'}catch(x){}}}
 el.addEventListener('change',function(){upd();touch(el)});el.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;b.dataset.p.split('').forEach(function(d,g){[4,2,1].forEach(function(v,j){$('[data-b="'+(g*3+j)+'"]',el).checked=(+d&v)>0})});upd();touch(el)});upd()});
/* ---- tableau de bits : conversions décimal / binaire / hexadécimal / octal, adresses sur plusieurs octets ---- */
$$('[data-kit="bits"]').forEach(function(el){var c=cfg(el),n=Math.max(1,Math.min(4,c.octets||1)),W=[128,64,32,16,8,4,2,1],lab=c.labels||[];
 function pad(s,l){s=String(s);while(s.length<l)s='0'+s;return s}
 function parse(t){t=String(t).trim();if(n===1){var v=/^0x[0-9a-f]+$/i.test(t)?parseInt(t.slice(2),16):/^0b[01]+$/i.test(t)?parseInt(t.slice(2),2):/^0o[0-7]+$/i.test(t)?parseInt(t.slice(2),8):/^\d+$/.test(t)?+t:NaN;return v>=0&&v<=255?[v]:null}var p=t.split('.');if(p.length!==n)return null;var r=[];for(var i=0;i<n;i++){if(!/^\d+$/.test(p[i])||+p[i]>255)return null;r.push(+p[i])}return r}
 var start=parse(c.start!==undefined?c.start:(n===1?'156':'192.168.1.20'))||[0,0,0,0].slice(0,n);
 if(LEC){el.innerHTML='<table class="stack"><thead><tr><th>Position</th>'+W.map(function(w,i){return '<th>2<sup>'+(7-i)+'</sup></th>'}).join('')+'</tr></thead><tbody><tr><td data-l="Position">Valeur</td>'+W.map(function(w,i){return '<td data-l="2^'+(7-i)+'">'+w+'</td>'}).join('')+'</tr>'+start.map(function(v,k){return '<tr><td data-l="Position"><b>'+esc(lab[k]||(n===1?String(v):'Octet '+(k+1)+' = '+v))+'</b></td>'+W.map(function(w,i){return '<td data-l="'+w+'"><code>'+(v&w?1:0)+'</code></td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';return}
 el.className+=' cc bt kit-in';
 el.innerHTML='<div class="row hd"><b></b>'+W.map(function(w){return '<small>'+w+'</small>'}).join('')+'</div>'+start.map(function(v,k){return '<div class="row"><b>'+esc(lab[k]||(n===1?'Octet':'Octet '+(k+1)))+'</b>'+W.map(function(w,i){return '<label><input type="checkbox" data-b="'+(k*8+i)+'"'+(v&w?' checked':'')+'><span>0</span></label>'}).join('')+'</div>'}).join('')+'<div class="res"><span class="big"></span><span class="sym"></span></div><form class="bin"><input type="text" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="Valeur à convertir" placeholder="'+(n===1?'Décimal (0-255), 0x9C ou 0b1010':'Ex. 192.168.1.20')+'"><button type="submit">Convertir</button></form><div class="pre">'+(c.presets||[]).map(function(x){return '<button type="button" data-p="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div>';
 var inp=$('input[type=text]',el);
 function vals(){var b=$$('[data-b]',el),r=[];for(var k=0;k<n;k++){var v=0;for(var i=0;i<8;i++)if(b[k*8+i].checked)v+=W[i];r.push(v)}return r}
 function set(r){var b=$$('[data-b]',el);for(var k=0;k<n;k++)for(var i=0;i<8;i++)b[k*8+i].checked=!!(r[k]&W[i]);upd()}
 function upd(){$$('[data-b]',el).forEach(function(i){i.nextSibling.textContent=i.checked?'1':'0'});var r=vals();if(n===1){$('.big',el).textContent=r[0];$('.sym',el).innerHTML='bin <code>'+pad(r[0].toString(2),8)+'</code> · hex <code>'+pad(r[0].toString(16).toUpperCase(),2)+'</code> · oct <code>'+r[0].toString(8)+'</code>'}else{$('.big',el).textContent=r.join('.');$('.sym',el).innerHTML='<code>'+r.map(function(v){return pad(v.toString(2),8)}).join('.')+'</code>'}inp.classList.remove('bad')}
 el.addEventListener('change',function(){upd();touch(el)});
 $('form',el).addEventListener('submit',function(e){e.preventDefault();var r=parse(inp.value);if(!r){inp.classList.add('bad');return}set(r);touch(el)});
 el.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;var r=parse(b.dataset.p);if(r){inp.value=b.dataset.p;set(r);touch(el)}});
 upd()});
/* ---- testeur de motifs ---- */
function expand(p){var m=p.match(/^(.*?)\{([^{}]*,[^{}]*)\}(.*)$/);if(!m)return [p];var o=[];m[2].split(',').forEach(function(x){o=o.concat(expand(m[1]+x+m[3]))});return o}
function toRe(p,ext){var i=0;function parse(stop){var r='';while(i<p.length){var c=p[i];if(stop&&(c===')'||c==='|'))return r;
 if(ext&&'?*+@!'.indexOf(c)>-1&&p[i+1]==='('){i+=2;var alts=[parse(true)];while(p[i]==='|'){i++;alts.push(parse(true))}if(p[i]!==')')throw 0;i++;var g='(?:'+alts.join('|')+')';r+=c==='?'?g+'?':c==='*'?g+'*':c==='+'?g+'+':c==='@'?g:'(?:(?!'+g+'$).*)';continue}
 if(c==='*'){r+='.*';i++}else if(c==='?'){r+='.';i++}else if(c==='['){var j=p.indexOf(']',i+2);if(j<0){r+='\\[';i++;continue}var inn=p.slice(i+1,j),neg=false;if(inn[0]==='!'||inn[0]==='^'){neg=true;inn=inn.slice(1)}r+='['+(neg?'^':'')+inn.replace(/[\\\]]/g,'\\$&')+']';i=j+1}else{r+=c.replace(/[.+^$(){}|\\]/g,'\\$&');i++}}return r}
 var r=parse(false);if(i<p.length)throw 0;return new RegExp('^'+r+'$')}
$$('[data-kit="glob"]').forEach(function(el){var c=cfg(el),F=c.files||[];if(LEC){el.innerHTML='<p style="font-size:14.5px;color:var(--mu)">Fichiers du dossier : '+F.map(function(f){return '<code>'+esc(f)+'</code>'}).join(' ')+'</p><table class="stack"><thead><tr><th>Motif</th><th>Fichiers trouvés</th></tr></thead><tbody>'+(c.chips||[]).map(function(pt){var hits=[];try{expand(pt).forEach(function(q){F.forEach(function(f){if(toRe(q,true).test(f)&&hits.indexOf(f)<0)hits.push(f)})})}catch(e){}return '<tr><td data-l="Motif"><code>'+esc(pt)+'</code></td><td data-l="Résultat">'+(hits.map(esc).join(', ')||'—')+'</td></tr>'}).join('')+'</tbody></table>';return}el.className+=' gl';el.innerHTML='<div class="glin"><span style="color:#40E0D0">ls</span><input type="text" value="'+esc(c.value||'*')+'" aria-label="Motif" spellcheck="false" autocomplete="off"><label><input type="checkbox"> shopt -s extglob</label></div><div class="chips" style="padding:10px 0 0"></div><div class="files"></div><div class="glmsg" aria-live="polite"></div>';
 var gi=$('input[type=text]',el),ge=$('input[type=checkbox]',el),fl=$('.files',el),gm=$('.glmsg',el);
 $('.chips',el).innerHTML=(c.chips||[]).map(function(x){return '<button type="button">'+esc(x)+'</button>'}).join('');
 function test(){var p=gi.value.trim(),hits={},n=0,msg='';try{if(!ge.checked&&/[?*+@!]\(/.test(p))throw 'ext';var pats=expand(p);pats.forEach(function(q){F.forEach(function(f){if(toRe(q,ge.checked).test(f)&&!hits[f]){hits[f]=1;n++}})});msg=n?n+' fichier(s) trouvé(s)'+(pats.length>1?' · motifs générés : '+pats.join(' '):''):"ls: impossible d'accéder à '"+p+"': Aucun fichier ou dossier de ce type"}catch(e){msg=e==='ext'?'bash : activez extglob pour ce motif':'Motif incomplet'}
  fl.innerHTML=F.map(function(f){return '<span class="'+(hits[f]?'hit':'')+'">'+esc(f)+'</span>'}).join('');gm.textContent=msg}
 $('.chips',el).addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;gi.value=b.textContent;if(/[?*+@!]\(/.test(gi.value))ge.checked=true;test();touch(el)});
 gi.addEventListener('input',function(){test();touch(el)});ge.addEventListener('change',function(){test();touch(el)});test()});
/* ---- calculateur IPv4 : réseau, diffusion, plage, nombre d'hôtes, type d'adresse ---- */
$$('[data-kit="ipcalc"]').forEach(function(el){var c=cfg(el);
 function p8(v){v=v.toString(2);while(v.length<8)v='0'+v;return v}
 function ip2n(s){var p=String(s).trim().split('.');if(p.length!==4)return null;var n=0;for(var i=0;i<4;i++){if(!/^\d{1,3}$/.test(p[i])||+p[i]>255)return null;n=n*256+(+p[i])}return n}
 function n2ip(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.')}
 function mask(l){return l===0?0:(0xFFFFFFFF<<(32-l))>>>0}
 function parseIn(s){s=String(s).trim();var m=s.split('/');var a=ip2n(m[0]);if(a===null)return null;if(m.length===1)return [a,null];var l=m[1].trim();if(/^\d{1,2}$/.test(l)&&+l<=32)return [a,+l];var mk=ip2n(l);if(mk===null)return null;var b=(mk>>>0).toString(2);while(b.length<32)b='0'+b;if(!/^1*0*$/.test(b))return null;return [a,b.indexOf('0')<0?32:b.indexOf('0')]}
 function kind(a){var o=a>>>24,o2=(a>>>16)&255;if(o===127)return 'boucle locale (loopback)';if(o===10||o===172&&o2>=16&&o2<=31||o===192&&o2===168)return 'privée (RFC 1918)';if(o===169&&o2===254)return 'APIPA / lien local';if(o===100&&o2>=64&&o2<=127)return 'partagée opérateur (CGNAT)';if(o===0)return 'réservée (« ce réseau »)';if(o>=224&&o<=239)return 'multidiffusion (multicast)';if(o>=240)return a===0xFFFFFFFF?'diffusion limitée':'réservée (expérimentale)';return 'publique'}
 function cls(a){var o=a>>>24;return o<128?'A':o<192?'B':o<224?'C':o<240?'D':'E'}
 function calc(a,l){var m=mask(l),net=(a&m)>>>0,bc=(net|(~m>>>0))>>>0,tot=Math.pow(2,32-l),h=l>=31?(l===31?2:1):tot-2;return {m:m,net:net,bc:bc,tot:tot,h:h,first:l>=31?net:net+1,last:l>=31?bc:bc-1}}
 function rows(a,l){var r=calc(a,l);return [['Adresse',n2ip(a)+'/'+l],['Masque',n2ip(r.m)],['Réseau',n2ip(r.net)],['Diffusion',l>=31?'aucune':n2ip(r.bc)],['Plage d’hôtes',n2ip(r.first)+' → '+n2ip(r.last)],['Hôtes utilisables',r.h.toLocaleString('fr-FR')+' (2^'+(32-l)+(l<31?' − 2':'')+')'],['Classe d’origine',cls(a)],['Type',kind(a)]]}
 var ex=(c.examples&&c.examples.length?c.examples:[c.start||'192.168.10.100/24']).map(parseIn).filter(function(x){return x&&x[1]!==null});
 if(LEC){el.innerHTML=ex.map(function(e){return '<table class="stack"><thead><tr><th>Élément</th><th>Valeur pour '+esc(n2ip(e[0])+'/'+e[1])+'</th></tr></thead><tbody>'+rows(e[0],e[1]).map(function(r){return '<tr><td data-l="Élément">'+esc(r[0])+'</td><td data-l="Valeur"><code>'+esc(r[1])+'</code></td></tr>'}).join('')+'</tbody></table>'}).join('');return}
 var st=ex[0]||[ip2n('192.168.10.100'),24];
 el.className+=' cc ipc kit-in';
 el.innerHTML='<form class="bin"><input type="text" autocomplete="off" spellcheck="false" aria-label="Adresse IPv4 et préfixe" value="'+n2ip(st[0])+'/'+st[1]+'"><button type="submit">Calculer</button></form><label class="sl">Préfixe <b>/'+st[1]+'</b><input type="range" min="0" max="32" value="'+st[1]+'" aria-label="Longueur du préfixe"></label><div class="bins" aria-label="Bits de l’adresse"></div><table class="stack"><tbody></tbody></table><div class="pre">'+(c.presets||[]).map(function(x){return '<button type="button" data-p="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div>';
 var inp=$('input[type=text]',el),rg=$('input[type=range]',el),a=st[0],l=st[1];
 function draw(){$('.sl b',el).textContent='/'+l;rg.value=l;var r=calc(a,l),bits='',bm='';for(var i=0;i<32;i++){var bit=(a>>>(31-i))&1,mb=(r.m>>>(31-i))&1;bits+='<i class="'+(i<l?'n':'h')+'">'+bit+'</i>'+(i%8===7&&i<31?'<u>.</u>':'');bm+='<i class="'+(i<l?'n':'h')+'">'+mb+'</i>'+(i%8===7&&i<31?'<u>.</u>':'')}
  $('.bins',el).innerHTML='<div><span>adresse</span>'+bits+'</div><div><span>masque</span>'+bm+'</div><p><i class="n">■</i> partie réseau ('+l+' bits) · <i class="h">■</i> partie hôte ('+(32-l)+' bits)</p>';
  $('tbody',el).innerHTML=rows(a,l).map(function(x){return '<tr><td data-l="Élément">'+esc(x[0])+'</td><td data-l="Valeur"><code>'+esc(x[1])+'</code></td></tr>'}).join('');inp.classList.remove('bad')}
 function apply(s){var r=parseIn(s);if(!r){inp.classList.add('bad');return}a=r[0];if(r[1]!==null)l=r[1];inp.value=n2ip(a)+'/'+l;draw();touch(el)}
 $('form',el).addEventListener('submit',function(e){e.preventDefault();apply(inp.value)});
 rg.addEventListener('input',function(){l=+rg.value;inp.value=n2ip(a)+'/'+l;draw();touch(el)});
 el.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(b)apply(b.dataset.p)});
 draw()});
/* ---- terminal simulé (cd, pwd, ls, cat, mkdir, touch, rm, chmod) ---- */
function modeStr(m,dir){var s=dir?'d':'-';for(var i=0;i<3;i++){var v=(m>>(6-3*i))&7;s+=(v&4?'r':'-')+(v&2?'w':'-')+(v&1?'x':'-')}return s}
$$('[data-kit="terminal"]').forEach(function(el){
 var c=cfg(el);if(LEC){var ls=['# Commandes à essayer (la version interactive propose un terminal simulé)'].concat(c.chips||[]);el.innerHTML='<div class="cb"><pre>'+ls.map(hl).join('\n')+'</pre></div>';return}var fs=JSON.parse(JSON.stringify(c.fs||{})),modes={},home=c.home||'/home/user01',cwd=c.cwd||home,user=c.user||'user01';
 Object.keys(c.modes||{}).forEach(function(k){modes[k]=parseInt(c.modes[k],8)});
 el.className+=' sim'+(c.fs?'':' notree');el.innerHTML='<div class="simtree" aria-label="Arborescence simulée"></div><div class="simterm"><div class="simout" aria-live="polite"></div><div class="chips"></div><form class="simin"><span style="color:#3DF59A"></span><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Commande"></form></div>';
 var tree=$('.simtree',el),out=$('.simout',el),form=$('form',el),inp=$('input',form),pr=$('span',form);
 function norm(p){var a=[];p.split('/').forEach(function(x){if(!x||x==='.')return;if(x==='..')a.pop();else a.push(x)});return '/'+a.join('/')}
 function res(a){if(!a||a==='~')return home;if(a.indexOf('~/')===0)return norm(home+'/'+a.slice(2));return norm(a.charAt(0)==='/'?a:cwd+'/'+a)}
 function node(p){var n=fs;if(p==='/')return n;var parts=p.split('/').slice(1);for(var i=0;i<parts.length;i++){if(!n||typeof n!=='object'||!(parts[i] in n))return undefined;n=n[parts[i]]}return n}
 function split(p){var k=p.lastIndexOf('/');return [k?p.slice(0,k):'/',p.slice(k+1)]}
 function mode(p,n){return p in modes?modes[p]:(typeof n==='object'?493:420)}
 function prompt(){return c.ps?c.ps:user+'@'+(c.host||'tssr')+':'+short(cwd)+(user==='root'?'#':'$')}
 function short(p){return p===home?'~':(p.indexOf(home+'/')===0?'~'+p.slice(home.length):p)}
 function drawTree(){var L=[];(function walk(n,path,pre){var ks=Object.keys(n);ks.forEach(function(k,i){var last=i===ks.length-1,full=(path==='/'?'':path)+'/'+k,isd=typeof n[k]==='object',nm=isd?'<b>'+esc(k)+'/</b>':esc(k);L.push(pre+(last?'└── ':'├── ')+(full===cwd?'<span class="cur">'+nm+'</span>':nm));if(isd)walk(n[k],full,pre+(last?'    ':'│   '))})})(fs,'',' ');tree.innerHTML=(cwd==='/'?'<span class="cur"><b>/</b></span>':'<b>/</b>')+'\n'+L.join('\n')}
 function line(t){out.insertAdjacentHTML('beforeend','<div>'+t+'</div>');out.scrollTop=out.scrollHeight}
 function perm(p,n,bit){return (mode(p,n)>>6&bit)>0}
 function applyChmod(spec,p,n){var m=mode(p,n),parts=spec.split(',');if(/^[0-7]{3,4}$/.test(spec)){modes[p]=parseInt(spec.slice(-3),8);return true}
  for(var i=0;i<parts.length;i++){var r=parts[i].match(/^([ugoa]*)([+\-=])([rwx]*)$/);if(!r)return false;var who=r[1]||'a';if(who.indexOf('a')>-1)who='ugo';var bits=(r[3].indexOf('r')>-1?4:0)+(r[3].indexOf('w')>-1?2:0)+(r[3].indexOf('x')>-1?1:0);
   ['u','g','o'].forEach(function(w,k){if(who.indexOf(w)<0)return;var sh=6-3*k;if(r[2]==='+')m|=bits<<sh;else if(r[2]==='-')m&=~(bits<<sh);else{m&=~(7<<sh);m|=bits<<sh}})}
  modes[p]=m;return true}
 function run(raw){var cmd=raw.trim();if(!cmd)return;var t=cmd.split(/\s+/),k=t[0],args=t.slice(1),flags=args.filter(function(a){return a[0]==='-'&&a.length>1}).join(''),pa=args.filter(function(a){return !(a[0]==='-'&&a.length>1)}),res_='';
  line('<span style="color:#3DF59A">'+esc(prompt())+'</span> '+hl(cmd).replace('<span class="k-p">$ </span>',''));
  var CM=c.cmds||{},hit=CM[cmd]!==undefined?CM[cmd]:CM[cmd.replace(/\s+/g,' ')];
  if(hit!==undefined){if(hit)line(String(hit).split('\n').map(esc).join('\n'));touch(el);return}
  if(k==='pwd')res_=esc(cwd);
  else if(k==='whoami')res_=esc(user);
  else if(k==='clear'){out.innerHTML='';return}
  else if(k==='help')res_='Commandes : pwd, cd, ls [-l] [-a], cat, mkdir [-p], touch, rm [-r], chmod, clear';
  else if(k==='cd'){var p=res(pa[0]),n=node(p);if(n===undefined)res_='cd : '+esc(pa[0]||'')+' : Aucun fichier ou dossier de ce type';else if(typeof n!=='object')res_='cd : '+esc(pa[0])+' : N’est pas un dossier';else if(!perm(p,n,1))res_='cd : '+esc(pa[0])+' : Permission non accordée';else cwd=p}
  else if(k==='ls'){var p=res(pa[0]),n=node(p);if(n===undefined)res_="ls : impossible d'accéder à '"+esc(pa[0]||'')+"' : Aucun fichier ou dossier de ce type";else if(typeof n!=='object'){res_=flags.indexOf('l')>-1?modeStr(mode(p,n),false)+' '+user+' '+String(n.length).padStart(5)+' déc.  9 10:00 '+esc(split(p)[1]):esc(split(p)[1])}
   else if(!perm(p,n,4))res_="ls : impossible d'ouvrir le répertoire '"+esc(pa[0]||'.')+"' : Permission non accordée";
   else{var ks=Object.keys(n).sort();if(flags.indexOf('a')<0)ks=ks.filter(function(x){return x[0]!=='.'});
    if(flags.indexOf('l')>-1)res_=ks.map(function(x){var q=(p==='/'?'':p)+'/'+x,v=n[x],d=typeof v==='object';return modeStr(mode(q,v),d)+' '+user+' '+String(d?4096:v.length).padStart(5)+' déc.  9 10:00 '+(d?'<span class="k-c">'+esc(x)+'</span>':esc(x))}).join('\n')||'(vide)';
    else res_=ks.map(function(x){return typeof n[x]==='object'?'<span class="k-c">'+esc(x)+'/</span>':esc(x)}).join('  ')||'(vide)'}}
  else if(k==='cat'){if(!pa[0])res_='cat : indique un fichier';else{var p=res(pa[0]),n=node(p);if(n===undefined)res_='cat : '+esc(pa[0])+' : Aucun fichier ou dossier de ce type';else if(typeof n==='object')res_='cat : '+esc(pa[0])+' : est un dossier';else if(!perm(p,n,4))res_='cat : '+esc(pa[0])+' : Permission non accordée';else res_=esc(n)}}
  else if(k==='mkdir'){if(!pa[0])res_='mkdir : opérande manquant';else{var p=res(pa[0]),sp=split(p),par=node(sp[0]);if(node(p)!==undefined)res_='mkdir : impossible de créer le répertoire « '+esc(pa[0])+' » : Le fichier existe';else if(par===undefined||typeof par!=='object'){if(flags.indexOf('p')>-1){var cur='';p.split('/').slice(1).forEach(function(x){var pn=node(cur||'/');cur+='/'+x;if(node(cur)===undefined)pn[x]={}})}else res_='mkdir : impossible de créer le répertoire « '+esc(pa[0])+' » : Aucun fichier ou dossier de ce type'}else if(!perm(sp[0],par,2))res_='mkdir : impossible de créer le répertoire « '+esc(pa[0])+' » : Permission non accordée';else par[sp[1]]={}}}
  else if(k==='touch'){if(!pa[0])res_='touch : opérande manquant';else{var p=res(pa[0]),sp=split(p),par=node(sp[0]);if(par===undefined||typeof par!=='object')res_='touch : impossible de faire un touch « '+esc(pa[0])+' » : Aucun fichier ou dossier de ce type';else if(node(p)===undefined){if(!perm(sp[0],par,2))res_='touch : impossible de faire un touch « '+esc(pa[0])+' » : Permission non accordée';else par[sp[1]]=''}}}
  else if(k==='rm'){if(!pa[0])res_='rm : opérande manquant';else{var p=res(pa[0]),sp=split(p),par=node(sp[0]),n=node(p);if(n===undefined)res_="rm : impossible de supprimer '"+esc(pa[0])+"' : Aucun fichier ou dossier de ce type";else if(typeof n==='object'&&flags.indexOf('r')<0)res_="rm : impossible de supprimer '"+esc(pa[0])+"' : est un dossier";else if(!perm(sp[0],par,2))res_="rm : impossible de supprimer '"+esc(pa[0])+"' : Permission non accordée";else{delete par[sp[1]];if(cwd===p||cwd.indexOf(p+'/')===0)cwd=sp[0]}}}
  else if(k==='chmod'){if(pa.length<2)res_='chmod : opérande manquant';else{var p=res(pa[1]),n=node(p);if(n===undefined)res_="chmod : impossible d'accéder à '"+esc(pa[1])+"' : Aucun fichier ou dossier de ce type";else if(!applyChmod(pa[0],p,n))res_='chmod : mode invalide : « '+esc(pa[0])+' »'}}
  else res_='<span style="color:#FF7A66">'+esc(k)+' : commande introuvable</span> (essaie help)';
  if(res_)line(res_);drawTree();pr.textContent=prompt();touch(el)}
 $('.chips',el).innerHTML=(c.chips||[]).map(function(x){return '<button type="button">'+esc(x)+'</button>'}).join('');
 $('.chips',el).addEventListener('click',function(e){var b=e.target.closest('button');if(b)run(b.textContent)});
 form.addEventListener('submit',function(e){e.preventDefault();run(inp.value);inp.value=''});drawTree();pr.textContent=prompt();if(c.intro)line('<span class="k-m">'+esc(c.intro)+'</span>')});
/* ---- suivi des activités ---- */
var blocks=$$('[data-kit]').filter(function(b){return b.dataset.kit!=='hero'});st.total=LEC?0:blocks.length;
function touch(el){if(!el.dataset.t){el.dataset.t='1';st.touched++;send()}}
/* ---- sommaire et progression de lecture ---- */
var secs=$$('section.ch'),toc=$('#toc');
if(toc){toc.innerHTML='<b>Sommaire</b>'+secs.map(function(s,i){var subs=V2?$$('h3',s).filter(function(h){return h.parentNode===s}):[];
 return '<a href="#'+s.id+'">'+(i+1)+'. '+esc(s.dataset.toc||$('h2',s).textContent)+'</a>'+subs.map(function(h,j){if(!h.id)h.id=s.id+'-'+(j+1);return '<a class="sub" href="#'+h.id+'">'+(i+1)+'.'+(j+1)+' '+esc(h.dataset.toc||h.textContent)+'</a>'}).join('')}).join('');
 if(V2){var up=D.createElement('a');up.className='totop';up.href='#toc';up.textContent='↑ Sommaire';D.body.appendChild(up)}}
var links=$$('a',toc||D.body).filter(function(a){return a.getAttribute('href')&&a.getAttribute('href')[0]==='#'&&a.id!=='kback'}),maxr=0;
function onScroll(){var h=H,pct=Math.min(100,Math.round(h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100));$('#pbar').style.width=pct+'%';if(pct>maxr+4||pct===100&&maxr<100){maxr=pct;st.read=pct;send()}
 var cur=secs[0]&&secs[0].id;secs.forEach(function(s){if(s.getBoundingClientRect().top<140)cur=s.id});links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+cur)})}
addEventListener('scroll',onScroll,{passive:true});onScroll();
/* ---- quiz et fin de chapitre ---- */
var Q=C.quiz||[],qz=$('#quiz');
if(qz&&Q.length&&LEC){qz.innerHTML='<ol class="qlec">'+Q.map(function(q){return '<li><p>'+esc(q[0])+'</p><ul>'+q[1].map(function(o,j){return '<li'+(j===q[2]?' class="ok"':'')+'>'+esc(o)+(j===q[2]?' ✓':'')+'</li>'}).join('')+'</ul><small>'+esc(q[3]||'')+'</small></li>'}).join('')+'</ol>'}else if(qz&&Q.length){var score=0,ans=0;qz.innerHTML=Q.map(function(q,i){return '<div class="q" data-i="'+i+'"><p>'+(i+1)+'. '+esc(q[0])+'</p>'+q[1].map(function(o,j){return '<button type="button" data-j="'+j+'">'+esc(o)+'</button>'}).join('')+'<div class="ex">'+esc(q[3]||'')+'</div></div>'}).join('');
 qz.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var box=b.closest('.q');if(box.classList.contains('done'))return;var q=Q[+box.dataset.i],ok=+b.dataset.j===q[2];box.classList.add('done');b.classList.add(ok?'good':'bad');$$('button',box)[q[2]].classList.add('good');if(ok)score++;ans++;
  if(ans===Q.length){$('#score').textContent='Score : '+score+' / '+Q.length+(score===Q.length?' — parfait.':' — relis les explications sous chaque question.');st.quiz=[score,Q.length];send()}})}
var doneBtn=$('#done');
if(doneBtn){var setDone=function(v){st.done=v;doneBtn.textContent=v?'Cours terminé ✓':'Marquer le cours comme terminé';doneBtn.style.background=v?'var(--ok)':'';send()};
 setDone(lsGet(KEY)==='1');addEventListener('message',function(e){if(e.data&&e.data.tssr==='done'&&e.data.v)setDone(true)});doneBtn.addEventListener('click',function(){var v=!st.done;lsSet(KEY,v?'1':'0');setDone(v)})}
send();
})();
