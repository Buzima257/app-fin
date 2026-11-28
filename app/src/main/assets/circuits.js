/* Académie Finance v1.4.0 — Phase 5 : onglet « Circuits » (catalogue, mélange, outils, anti-arnaque, quiz)
   Modèles pédagogiques : aucune transaction, aucun conseil personnalisé, aucun rendement garanti. */
(function () {
'use strict';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = id => { const el = $(id); if (!el || el.value.trim() === '') return NaN; return Number(el.value.replace(',', '.')); };
const f0 = x => new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 0}).format(x);
const f1 = x => new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1, minimumFractionDigits: 1}).format(x);
const f2 = x => new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2, minimumFractionDigits: 2}).format(x);
const out = (id, html, bad) => { const e = $(id); if (!e) return; e.className = 'callout' + (bad ? ' bad' : ''); e.innerHTML = html; };
const fail = (id, msg) => out(id, '<b>Entrée invalide :</b> ' + esc(msg), true);
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const LEVELS = ['', 'Débutant', 'Intermédiaire', 'Avancé'];
const RISKS = ['', 'Très faible', 'Faible', 'Modéré', 'Élevé', 'Très élevé'];
const LIQS = ['', 'Très faible', 'Faible', 'Moyenne', 'Bonne', 'Très bonne'];

/* ---------- Enregistrement des leçons, du glossaire et des quiz ---------- */
function shuffleOptions(l) {
  const correct = l.opts[l.a];
  const arr = l.opts.slice();
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  l.opts = arr; l.a = arr.indexOf(correct);
}
circuitLessons.forEach(l => { shuffleOptions(l); if (!lessons.some(x => x.id === l.id)) lessons.push(l); });
circuitGlossary.forEach(g => { if (!glossary.some(x => x[0] === g[0])) glossary.push(g); });

/* ---------- Partage / export (le téléchargement par Blob ne marche pas dans un WebView) ---------- */
function shareText(title, text, filename) {
  try {
    if (window.AndroidShare && typeof window.AndroidShare.shareText === 'function') { window.AndroidShare.shareText(title, text); return true; }
  } catch (e) { /* repli ci-dessous */ }
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + text], {type: 'text/plain;charset=utf-8'}));
    a.download = filename || 'academie_finance.txt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return true;
  } catch (e) { return false; }
}
window.afShare = shareText;

/* Remplace l'export CSV du journal par une version compatible Android */
window.exportJournal = function () {
  const rows = [['Date','Actif','Operation','Quantite','Prix BIF','Frais BIF','These'],
    ...journal.map(x => [x.date, x.asset, x.side, x.qty, x.price, x.fees, x.thesis])];
  const csv = rows.map(r => r.map(v => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;           // neutralise l'injection de formule dans un tableur
    return '"' + s.replace(/"/g, '""') + '"';
  }).join(';')).join('\n');
  if (!shareText('Journal Académie Finance (CSV)', csv, 'journal_academie_finance.csv')) alert('Export impossible sur cet appareil.');
};

/* ---------- Navigation ---------- */
let view = 'catalog';
let filters = {cat: 'all', q: '', maxRisk: 5, level: 0};
let quizState = [];

const TABS = [['catalog','Catalogue'],['mix','Mélanger'],['tools','Outils'],['scam','Anti-arnaque'],['quiz','Quiz']];

function shell() {
  const host = $('circuits');
  host.innerHTML = `<h2>Circuits d’investissement</h2>
  <p class="muted">Bancaires, boursiers et mixtes : comprendre d’où vient le gain, mesurer le risque, puis apprendre à les combiner. Simulations pédagogiques, sans argent réel.</p>
  <div class="seg" role="tablist">${TABS.map(t => `<button role="tab" class="${t[0] === view ? 'on' : ''}" onclick="AFC.go('${t[0]}')">${t[1]}</button>`).join('')}</div>
  <div id="cView"></div>`;
}
function go(v) { view = v; render(); window.scrollTo(0, 0); }
function render() {
  shell();
  const box = $('cView');
  if (view === 'catalog') { box.innerHTML = catalogHtml(); renderList(); }
  else if (view === 'mix') box.innerHTML = mixHtml();
  else if (view === 'tools') box.innerHTML = toolsHtml();
  else if (view === 'scam') box.innerHTML = scamHtml();
  else if (view === 'quiz') { box.innerHTML = quizHtml(); }
  if (view === 'mix') { loadPlan(); mixCalc(); }
  if (view === 'tools') { ladderCalc(); tbillCalc(); fxCalc2(); optCalc(); compareCalc(); }
}

/* ---------- Catalogue ---------- */
function catalogHtml() {
  return `<div class="card"><input class="field" id="cSearch" placeholder="Rechercher un circuit…" value="${esc(filters.q)}" oninput="AFC.filter()">
  <div class="row" style="gap:8px;flex-wrap:wrap">
    <select class="field" id="cCat" onchange="AFC.filter()" style="flex:1;min-width:130px"><option value="all">Tous</option><option value="bank">Banque et titres de dette</option><option value="market">Bourse</option></select>
    <select class="field" id="cLvl" onchange="AFC.filter()" style="flex:1;min-width:130px"><option value="0">Tous niveaux</option><option value="1">Débutant</option><option value="2">Jusqu’à intermédiaire</option><option value="3">Jusqu’à avancé</option></select>
    <select class="field" id="cRisk" onchange="AFC.filter()" style="flex:1;min-width:130px"><option value="5">Tout risque</option><option value="2">Risque faible (≤ 2)</option><option value="3">Risque modéré (≤ 3)</option><option value="4">Jusqu’à élevé (≤ 4)</option></select>
  </div></div><div id="cList"></div>
  <div class="callout"><b>À savoir :</b> il n’existe pas des milliers de façons de gagner sans risque. Il existe des dizaines de mécanismes réels, que cette liste classe par source de gain, risque et liquidité. Les taux, plafonds et produits disponibles dépendent de ton pays et de ton établissement : vérifie-les auprès de sources officielles.</div>`;
}
function filter() {
  filters.q = $('cSearch').value.trim().toLowerCase();
  filters.cat = $('cCat').value; filters.level = +$('cLvl').value; filters.maxRisk = +$('cRisk').value;
  renderList();
}
function renderList() {
  const el = $('cList'); if (!el) return;
  if ($('cCat')) { $('cCat').value = filters.cat; $('cLvl').value = String(filters.level); $('cRisk').value = String(filters.maxRisk); }
  const items = circuitCatalog.filter(c =>
    (filters.cat === 'all' || c.cat === filters.cat) &&
    (filters.level === 0 || c.lvl <= filters.level) &&
    c.risk <= filters.maxRisk &&
    (!filters.q || (c.n + ' ' + c.src + ' ' + c.how).toLowerCase().includes(filters.q)));
  el.innerHTML = items.length ? items.map(c => `<details class="card circ"><summary><span class="tag">${c.cat === 'bank' ? 'BANQUE / DETTE' : 'BOURSE'}</span><b>${esc(c.n)}</b>
    <span class="meter"><span class="pill">${LEVELS[c.lvl]}</span><span class="pill r${c.risk}">Risque : ${RISKS[c.risk]}</span><span class="pill">Liquidité : ${LIQS[c.liq]}</span></span></summary>
    <p><b>D’où vient le gain :</b> ${esc(c.src)}</p><p><b>Comment ça marche :</b> ${esc(c.how)}</p><p><b>Risques :</b> ${esc(c.risks)}</p>
    <p><b>Pour démarrer :</b> ${esc(c.start)}</p><p><b>Erreur à éviter :</b> ${esc(c.err)}</p><p class="small muted"><b>Localement :</b> ${esc(c.loc)}</p></details>`).join('')
    : '<div class="card muted">Aucun circuit ne correspond à ces filtres.</div>';
}

/* ---------- Mélange ---------- */
const BUCKETS = [
  {id:'liq', n:'Liquidité (compte rémunéré, fonds monétaire)', r:4,  s:0},
  {id:'lad', n:'Échelle de dépôts / DAT',                    r:7,  s:0},
  {id:'gov', n:'Titres publics (bons, obligations)',          r:8,  s:-5},
  {id:'cor', n:'Obligations d’entreprise / bancaires',        r:10, s:-15},
  {id:'eq',  n:'Actions et ETF diversifiés',                  r:10, s:-35},
  {id:'sat', n:'Satellites spéculatifs',                      r:15, s:-60}
];
const PROFILES = {
  prudent:   {n:'Prudent',    w:[20, 40, 30, 5, 5, 0]},
  equilibre: {n:'Équilibré',  w:[10, 30, 25, 10, 20, 5]},
  dynamique: {n:'Dynamique',  w:[5, 15, 15, 10, 45, 10]}
};
function mixHtml() {
  return `<div class="card"><h3>Construire une allocation de départ</h3>
  <p class="muted small">Les rendements et pertes ci-dessous sont des <b>hypothèses modifiables</b>, pas des prévisions. Remplace-les par les taux réels que tu as relevés.</p>
  <label>Capital à répartir (BIF)</label><input class="field" id="mxCap" type="number" value="5000000" min="0">
  <label>Dépenses mensuelles à couvrir (BIF)</label><input class="field" id="mxExp" type="number" value="300000" min="0">
  <label>Profil</label><select class="field" id="mxProf"><option value="prudent">Prudent</option><option value="equilibre" selected>Équilibré</option><option value="dynamique">Dynamique</option></select>
  <label>Horizon (années)</label><input class="field" id="mxHor" type="number" value="5" min="0.5" step="0.5">
  <label>Inflation annuelle supposée (%)</label><input class="field" id="mxInf" type="number" value="8" step="0.1">
  <details><summary><b>Hypothèses par poche (modifiables)</b></summary>
  <div class="grid3"><b>Poche</b><b>Rend. %/an</b><b>Perte crise %</b></div>
  ${BUCKETS.map(b => `<div class="grid3"><span class="small">${b.n}</span><input class="field" id="mxR_${b.id}" type="number" value="${b.r}" step="0.5"><input class="field" id="mxS_${b.id}" type="number" value="${b.s}" step="1"></div>`).join('')}
  </details>
  <button class="primary" onclick="AFC.mixCalc()">Calculer l’allocation</button>
  <div id="mxOut" class="callout hide"></div>
  <label>Note personnelle (pourquoi cette allocation ?)</label><textarea class="field" id="mxNote" rows="3" placeholder="Objectif, règle de rééquilibrage, limite par banque…"></textarea>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="secondary" onclick="AFC.savePlan()">Enregistrer mon plan</button><button class="secondary" onclick="AFC.sharePlan()">Partager le plan</button></div>
  <div id="mxSaved" class="small muted"></div></div>
  <h2>Recettes de mélange</h2>
  ${circuitRecipes.map(r => `<details class="card circ"><summary><b>${esc(r.n)}</b><br><span class="small muted">${esc(r.for)}</span></summary>
    <div class="bars">${r.alloc.map(a => `<div class="barrow"><span>${esc(a[0])}</span><div class="bar"><i style="width:${a[1]}%"></i></div><b>${a[1]} %</b></div>`).join('')}</div>
    <p><b>Logique :</b> ${esc(r.logic)}</p><p><b>Quand ça échoue :</b> ${esc(r.fail)}</p></details>`).join('')}
  <div class="callout"><b>Limites par défaut à te fixer :</b> un seul émetteur privé ≤ 30 %, une seule banque ≤ plafond de garantie, une seule action ≤ 5 à 10 %, une seule devise étrangère ≤ 20 % — à adapter à ta situation.</div>`;
}
let lastPlan = null;
function mixCalc() {
  const cap = num('mxCap'), exp = num('mxExp'), hor = num('mxHor'), inf = num('mxInf') / 100;
  if (![cap, exp, hor, inf].every(Number.isFinite) || cap <= 0 || exp < 0 || hor <= 0 || inf <= -0.5 || inf > 5) return fail('mxOut', 'Capital > 0, dépenses ≥ 0, horizon > 0 et inflation plausible.');
  const prof = PROFILES[$('mxProf').value];
  let w = prof.w.map(x => x / 100);
  const notes = [];
  // Règle 1 : horizon court -> on réduit les poches risquées vers titres publics / échelle
  if (hor < 3) {
    const k = hor < 1.5 ? 0.2 : 0.5, moved = (w[4] + w[5]) * (1 - k);
    w[4] *= k; w[5] *= k; w[1] += moved * 0.5; w[2] += moved * 0.5;
    notes.push('Horizon court : la part risquée a été réduite (une baisse peut ne pas être récupérée à temps).');
  }
  // Règle 2 : réserve de liquidité = 6 mois de dépenses
  const minLiq = Math.min(1, 6 * exp / cap);
  if (w[0] < minLiq) {
    const rest = 1 - w[0]; const scale = rest > 0 ? (1 - minLiq) / rest : 0;
    for (let i = 1; i < w.length; i++) w[i] *= scale;
    w[0] = minLiq;
    notes.push('Réserve de liquidité portée à ' + f1(minLiq * 100) + ' % (6 mois de dépenses) avant toute poche risquée.');
  }
  const sum = w.reduce((a, b) => a + b, 0); w = w.map(x => x / sum);
  const R = BUCKETS.map(b => num('mxR_' + b.id)), S = BUCKETS.map(b => num('mxS_' + b.id));
  if (![...R, ...S].every(Number.isFinite) || S.some(x => x > 0 || x < -100)) return fail('mxOut', 'Hypothèses par poche : rendements numériques, pertes entre −100 et 0.');
  const ret = w.reduce((a, x, i) => a + x * R[i], 0) / 100;
  const stress = w.reduce((a, x, i) => a + x * S[i], 0) / 100;
  const real = (1 + ret) / (1 + inf) - 1;
  const rows = BUCKETS.map((b, i) => `<tr><td>${b.n}</td><td>${f1(w[i] * 100)} %</td><td>${f0(cap * w[i])}</td></tr>`).join('');
  if (real <= 0) notes.push('Rendement réel hypothétique ≤ 0 : à ces hypothèses, tu perds du pouvoir d’achat.');
  if (w[4] + w[5] > 0.6) notes.push('Plus de 60 % en actifs risqués : à n’envisager qu’avec un horizon long et une vraie tolérance aux pertes.');
  const worstAmt = cap * stress;
  out('mxOut', `<table class="tbl"><tr><th>Poche</th><th>Poids</th><th>Montant (BIF)</th></tr>${rows}</table>
  <p>Rendement annuel hypothétique : <b>${f2(ret * 100)} %</b> · réel (après inflation) : <b>${f2(real * 100)} %</b><br>
  Scénario de crise hypothétique : <b>${f1(stress * 100)} %</b> soit <b>${f0(worstAmt)} BIF</b> ; il reste ≈ ${f0(cap + worstAmt)} BIF.</p>
  ${notes.length ? '<ul>' + notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : ''}
  <p class="small muted">Modèle pédagogique : les rendements futurs sont incertains et les pertes réelles peuvent être plus fortes. Ce n’est pas un conseil d’investissement.</p>`);
  lastPlan = {date: new Date().toISOString().slice(0, 10), cap, profile: prof.n, hor, weights: w.map(x => Math.round(x * 1000) / 10), ret: Math.round(ret * 10000) / 100, stress: Math.round(stress * 10000) / 100};
}
function savePlan() {
  if (!lastPlan) mixCalc(); if (!lastPlan) return;
  const note = ($('mxNote').value || '').trim().slice(0, 2000);
  if (LS.set('af_c_plan', Object.assign({}, lastPlan, {note}))) $('mxSaved').textContent = 'Plan enregistré sur cet appareil le ' + lastPlan.date + '.';
  else $('mxSaved').textContent = 'Enregistrement impossible (stockage indisponible).';
}
function loadPlan() {
  const p = LS.get('af_c_plan', null); if (!p) return;
  if ($('mxNote')) $('mxNote').value = p.note || '';
  if ($('mxSaved')) $('mxSaved').textContent = 'Dernier plan enregistré : ' + esc(p.date) + ' (' + esc(p.profile) + ').';
}
function sharePlan() {
  if (!lastPlan) mixCalc(); if (!lastPlan) return;
  const note = ($('mxNote').value || '').trim();
  const lines = ['ACADÉMIE FINANCE — Plan d’allocation pédagogique', 'Date : ' + lastPlan.date, 'Profil : ' + lastPlan.profile, 'Capital fictif/de travail : ' + f0(lastPlan.cap) + ' BIF', 'Horizon : ' + lastPlan.hor + ' ans', ''];
  BUCKETS.forEach((b, i) => lines.push('- ' + b.n + ' : ' + lastPlan.weights[i] + ' %'));
  lines.push('', 'Rendement hypothétique : ' + lastPlan.ret + ' %/an', 'Perte en scénario de crise : ' + lastPlan.stress + ' %', '', 'Note : ' + (note || '(aucune)'), '', 'Document pédagogique, pas un conseil d’investissement.');
  shareText('Plan Académie Finance', lines.join('\n'), 'plan_academie_finance.txt');
}

/* ---------- Outils ---------- */
function toolsHtml() {
  return `
  <div class="card"><h3>1. Échelle d’échéances (ladder)</h3>
  <label>Capital (BIF)</label><input class="field" id="ldCap" type="number" value="6000000" min="0">
  <label>Nombre d’échelons (2 à 12)</label><input class="field" id="ldN" type="number" value="4" min="2" max="12" step="1">
  <label>Pas entre échéances (mois)</label><input class="field" id="ldStep" type="number" value="3" min="1" max="24" step="1">
  <label>Taux de l’échelon le plus court (%/an)</label><input class="field" id="ldR1" type="number" value="6" step="0.1">
  <label>Taux de l’échelon le plus long (%/an)</label><input class="field" id="ldR2" type="number" value="8" step="0.1">
  <button class="primary" onclick="AFC.ladderCalc()">Calculer</button><div id="ldOut" class="callout hide"></div></div>

  <div class="card"><h3>2. Bon du Trésor à décote : vrai rendement</h3>
  <label>Valeur faciale (BIF)</label><input class="field" id="tbF" type="number" value="1000000" min="0">
  <label>Taux de décote annoncé (%/an)</label><input class="field" id="tbD" type="number" value="10" step="0.05">
  <label>Durée (jours)</label><input class="field" id="tbT" type="number" value="91" min="1" max="730">
  <button class="primary" onclick="AFC.tbillCalc()">Calculer</button><div id="tbOut" class="callout hide"></div>
  <p class="small muted">Convention de décote supposée : base 360 jours ; rendement sur base 365. Les conventions varient selon les marchés : vérifie celle de ton émetteur.</p></div>

  <div class="card"><h3>3. Change et carry : point mort</h3>
  <label>Taux du dépôt local (%/an)</label><input class="field" id="fxL" type="number" value="8" step="0.1">
  <label>Taux du dépôt en devise (%/an)</label><input class="field" id="fxF" type="number" value="5" step="0.1">
  <label>Durée (mois)</label><input class="field" id="fxM" type="number" value="12" min="1" max="120">
  <label>Spread total achat + vente de devise (% du montant)</label><input class="field" id="fxS" type="number" value="1.5" step="0.1" min="0">
  <button class="primary" onclick="AFC.fxCalc2()">Calculer</button><div id="fxOut2" class="callout hide"></div></div>

  <div class="card"><h3>4. Comparateur net et réel</h3>
  <label>Capital (BIF)</label><input class="field" id="cmCap" type="number" value="1000000" min="0">
  <label>Durée (années)</label><input class="field" id="cmYears" type="number" value="3" min="0.5" step="0.5">
  <label>Inflation annuelle (%)</label><input class="field" id="cmInf" type="number" value="8" step="0.1">
  <div class="grid4"><b>Circuit</b><b>Brut %</b><b>Frais %</b><b>Impôt %</b></div>
  ${[['DAT', 8, 0, 15], ['Actions', 12, 1, 10], ['ETF', 10, 0.3, 10]].map((c, i) => `<div class="grid4"><input class="field" id="cmN${i}" value="${c[0]}" maxlength="18"><input class="field" id="cmG${i}" type="number" value="${c[1]}" step="0.1"><input class="field" id="cmF${i}" type="number" value="${c[2]}" step="0.1"><input class="field" id="cmT${i}" type="number" value="${c[3]}" step="1"></div>`).join('')}
  <button class="primary" onclick="AFC.compareCalc()">Comparer</button><div id="cmOut" class="callout hide"></div>
  <p class="small muted">Taux d’impôt appliqué chaque année au gain, par simplification. Valeurs par défaut fictives : remplace-les par tes données.</p></div>

  <div class="card"><h3>5. DCA et scénarios (Monte-Carlo pédagogique)</h3>
  <label>Versement initial (BIF)</label><input class="field" id="dcInit" type="number" value="0" min="0">
  <label>Versement mensuel (BIF)</label><input class="field" id="dcM" type="number" value="100000" min="0">
  <label>Durée (années, 1 à 40)</label><input class="field" id="dcY" type="number" value="10" min="1" max="40" step="1">
  <label>Rendement annuel moyen supposé (%)</label><input class="field" id="dcMu" type="number" value="9" step="0.5">
  <label>Volatilité annuelle supposée (%)</label><input class="field" id="dcSig" type="number" value="18" step="0.5" min="0">
  <button class="primary" onclick="AFC.dcaCalc()">Simuler 2 000 scénarios</button><div id="dcOut" class="callout hide"></div>
  <p class="small muted">Modèle simplifié (rendements log-normaux indépendants). Il sous-estime les crises extrêmes : lis la fourchette, pas une promesse.</p></div>

  <div class="card"><h3>6. Options : gain / perte à l’échéance</h3>
  <label>Stratégie</label><select class="field" id="opS" onchange="AFC.optDefaults()"><option value="cc">Call couvert (actions détenues + call vendu)</option><option value="pp">Put protecteur (actions détenues + put acheté)</option><option value="csp">Put vendu couvert par du cash</option></select>
  <label>Cours actuel de l’action</label><input class="field" id="opP" type="number" value="1000" min="0" step="any">
  <label>Prix d’exercice (strike)</label><input class="field" id="opK" type="number" value="1100" min="0" step="any">
  <label>Prime par action</label><input class="field" id="opPrem" type="number" value="40" min="0" step="any">
  <label>Nombre d’actions couvertes</label><input class="field" id="opQ" type="number" value="100" min="1" step="1">
  <button class="primary" onclick="AFC.optCalc()">Calculer</button><div id="opOut" class="callout hide"></div>
  <p class="small muted">Gain/perte à l’échéance, hors frais, impôts et exercice anticipé. Les options ne sont pas disponibles sur tous les marchés.</p></div>`;
}

function ladderCalc() {
  const C = num('ldCap'), n = num('ldN'), step = num('ldStep'), r1 = num('ldR1') / 100, r2 = num('ldR2') / 100;
  if (![C, n, step, r1, r2].every(Number.isFinite) || C <= 0 || !Number.isInteger(n) || n < 2 || n > 12 || !Number.isInteger(step) || step < 1 || step > 24 || r1 < -0.5 || r2 < -0.5 || r1 > 5 || r2 > 5) return fail('ldOut', 'Capital > 0, 2 à 12 échelons, pas de 1 à 24 mois, taux plausibles.');
  const amt = C / n; let rows = '', tI = 0, wr = 0;
  for (let k = 1; k <= n; k++) {
    const r = n === 1 ? r1 : r1 + (r2 - r1) * (k - 1) / (n - 1), months = k * step, interest = amt * r * months / 12;
    tI += interest; wr += r; rows += `<tr><td>${k}</td><td>${months} mois</td><td>${f2(r * 100)} %</td><td>${f0(amt)}</td><td>${f0(interest)}</td></tr>`;
  }
  const avgR = wr / n, avgM = (n + 1) / 2 * step;
  out('ldOut', `<table class="tbl"><tr><th>#</th><th>Échéance</th><th>Taux</th><th>Montant</th><th>Intérêts</th></tr>${rows}</table>
  <p>Taux moyen de l’échelle : <b>${f2(avgR * 100)} %</b> · maturité moyenne : <b>${f1(avgM)} mois</b>.<br>
  Premier cash disponible : <b>${step} mois</b>, puis tous les <b>${step} mois</b> si tu réinvestis sur l’échelon le plus long.<br>
  Tout sur l’échelon le plus court : ${f2(r1 * 100)} % mais tu renouvelles à chaque fois (risque de baisse des taux) ; tout sur le plus long : ${f2(r2 * 100)} % mais cash bloqué ${n * step} mois.</p>
  <p class="small muted">Intérêts simples non composés, avant frais et impôt.</p>`);
}

function tbillCalc() {
  const F = num('tbF'), d = num('tbD') / 100, t = num('tbT');
  if (![F, d, t].every(Number.isFinite) || F <= 0 || d < 0 || t < 1 || t > 730) return fail('tbOut', 'Valeur faciale > 0, décote ≥ 0 %, durée de 1 à 730 jours.');
  const P = F * (1 - d * t / 360);
  if (P <= 0) return fail('tbOut', 'Le prix calculé est nul ou négatif : décote ou durée trop élevée.');
  const periodic = (F - P) / P, simple = periodic * 365 / t, comp = Math.pow(F / P, 365 / t) - 1;
  out('tbOut', `Prix d’achat : <b>${f0(P)} BIF</b> pour ${f0(F)} BIF remboursés.<br>
  Gain sur la période : <b>${f0(F - P)} BIF</b> (${f2(periodic * 100)} % du capital investi).<br>
  Rendement annualisé simple : <b>${f2(simple * 100)} %</b> · composé : <b>${f2(comp * 100)} %</b>.<br>
  <span class="small muted">Le rendement est supérieur au taux de décote car le gain est rapporté au prix payé et non à la valeur faciale.</span>`);
}

function fxCalc2() {
  const rl = num('fxL') / 100, rf = num('fxF') / 100, m = num('fxM'), s = num('fxS') / 100;
  if (![rl, rf, m, s].every(Number.isFinite) || m < 1 || m > 120 || s < 0 || s >= 0.5 || rl < -0.5 || rf < -0.5) return fail('fxOut2', 'Taux plausibles, durée 1–120 mois, spread entre 0 et 50 %.');
  const h = m / 12, local = 1 + rl * h, foreign = 1 + rf * h;
  const be = local / (foreign * (1 - s)) - 1;
  const rows = [-20, -10, -5, 0, 5, 10, 20].map(x => {
    const v = foreign * (1 + x / 100) * (1 - s) - 1, gain = v - rl * h;
    return `<tr><td>${x > 0 ? '+' : ''}${x} %</td><td>${f2(v * 100)} %</td><td class="${gain >= 0 ? 'pos' : 'neg'}">${gain >= 0 ? '+' : ''}${f2(gain * 100)} pt</td></tr>`;
  }).join('');
  out('fxOut2', `Point mort : la devise étrangère doit évoluer d’au moins <b>${be >= 0 ? '+' : ''}${f2(be * 100)} %</b> contre ta monnaie locale sur ${m} mois pour égaler le dépôt local.<br>
  ${be > 0 ? '<b>Attention :</b> même avec une devise stable, le dépôt étranger fait moins bien (écart de taux inférieur aux frais).' : 'Tu peux tolérer une dépréciation de ' + f2(-be * 100) + ' % avant de faire moins bien que le dépôt local.'}
  <table class="tbl"><tr><th>Variation de la devise</th><th>Rendement en monnaie locale</th><th>Écart vs dépôt local</th></tr>${rows}</table>
  <p class="small muted">Intérêts simples sur la durée, spread appliqué une fois sur le total aller-retour.</p>`);
}

function compareCalc() {
  const C = num('cmCap'), Y = num('cmYears'), inf = num('cmInf') / 100;
  if (![C, Y, inf].every(Number.isFinite) || C <= 0 || Y <= 0 || Y > 60 || inf <= -0.5 || inf > 5) return fail('cmOut', 'Capital > 0, durée de 0,5 à 60 ans, inflation plausible.');
  let rows = '';
  for (let i = 0; i < 3; i++) {
    const g = num('cmG' + i) / 100, fee = num('cmF' + i) / 100, tax = num('cmT' + i) / 100, name = $('cmN' + i).value.trim() || ('Circuit ' + (i + 1));
    if (![g, fee, tax].every(Number.isFinite) || tax < 0 || tax > 1 || fee < 0 || g < -0.9 || g > 5) return fail('cmOut', 'Ligne « ' + name + ' » : brut plausible, frais ≥ 0, impôt entre 0 et 100 %.');
    const net = (g - fee) - Math.max(0, g - fee) * tax;
    if (net <= -1) return fail('cmOut', 'Ligne « ' + name + ' » : rendement net inférieur à −100 %.');
    const nominal = C * Math.pow(1 + net, Y), real = nominal / Math.pow(1 + inf, Y), rr = (1 + net) / (1 + inf) - 1;
    rows += `<tr><td>${esc(name)}</td><td>${f2(net * 100)} %</td><td>${f2(rr * 100)} %</td><td>${f0(nominal)}</td><td class="${real >= C ? 'pos' : 'neg'}">${f0(real)}</td></tr>`;
  }
  out('cmOut', `<table class="tbl"><tr><th>Circuit</th><th>Net/an</th><th>Réel/an</th><th>Valeur finale</th><th>En pouvoir d’achat d’aujourd’hui</th></tr>${rows}</table>
  <p class="small muted">Les rendements bruts élevés ne sont pas garantis : un circuit risqué peut aussi perdre. Compare toujours risque et liquidité (catalogue).</p>`);
}

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function dcaCalc() {
  const init = num('dcInit'), m = num('dcM'), Y = num('dcY'), mu = num('dcMu') / 100, sg = num('dcSig') / 100;
  if (![init, m, Y, mu, sg].every(Number.isFinite) || init < 0 || m < 0 || init + m <= 0 || !Number.isInteger(Y) || Y < 1 || Y > 40 || mu <= -0.9 || mu > 1 || sg < 0 || sg > 2) return fail('dcOut', 'Montants ≥ 0 (au moins un > 0), durée entière 1–40 ans, rendement et volatilité plausibles.');
  const N = 2000, months = Y * 12, rand = rng(20261128);
  const mLog = (Math.log(1 + mu) - sg * sg / 2) / 12, sLog = sg / Math.sqrt(12);
  const finals = new Float64Array(N), yearly = Array.from({length: Y}, () => new Float64Array(N));
  for (let s = 0; s < N; s++) {
    let v = init;
    for (let k = 1; k <= months; k++) {
      let u1 = rand(); if (u1 < 1e-12) u1 = 1e-12; const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rand());
      v = (v + m) * Math.exp(mLog + sLog * z);
      if (k % 12 === 0) yearly[k / 12 - 1][s] = v;
    }
    finals[s] = v;
  }
  const pct = (arr, p) => { const a = Array.from(arr).sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
  const invested = init + m * months, p10 = pct(finals, .1), p50 = pct(finals, .5), p90 = pct(finals, .9), p5 = pct(finals, .05);
  const below = finals.reduce((a, v) => a + (v < invested ? 1 : 0), 0) / N;
  const rm = Math.pow(1 + mu, 1 / 12) - 1;
  const det = rm === 0 ? invested : init * Math.pow(1 + rm, months) + m * ((Math.pow(1 + rm, months) - 1) / rm) * (1 + rm);
  // mini graphique SVG (p10 / p50 / p90 par année)
  const L = [.1, .5, .9].map(p => yearly.map(a => pct(a, p)));
  const maxV = Math.max(...L[2], 1), W = 300, H = 120;
  const path = arr => arr.map((v, i) => (10 + i / Math.max(1, Y - 1) * (W - 20)).toFixed(1) + ',' + (H - 10 - v / maxV * (H - 20)).toFixed(1)).join(' ');
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Fourchette de scénarios par année"><polyline fill="none" stroke="#a33b35" stroke-width="2" points="${path(L[0])}"/><polyline fill="none" stroke="#1d5578" stroke-width="2.5" points="${path(L[1])}"/><polyline fill="none" stroke="#167a59" stroke-width="2" points="${path(L[2])}"/></svg>
  <div class="small"><span style="color:#a33b35">■ défavorable (10 %)</span> · <span style="color:#1d5578">■ médian</span> · <span style="color:#167a59">■ favorable (90 %)</span></div>`;
  out('dcOut', `Total versé : <b>${f0(invested)} BIF</b><br>
  Scénario médian : <b>${f0(p50)}</b> · défavorable (10 %) : <b>${f0(p10)}</b> · favorable (90 %) : <b>${f0(p90)}</b><br>
  Cas très défavorable (5 %) : ${f0(p5)} · calcul déterministe au rendement moyen : ${f0(det)}<br>
  Probabilité de finir sous le total versé : <b>${f1(below * 100)} %</b>${svg}`);
}

function optDefaults() {
  const d = {cc: [1100, 40], pp: [900, 30], csp: [900, 35]}[$('opS').value];
  $('opK').value = d[0]; $('opPrem').value = d[1]; optCalc();
}
function optCalc() {
  const st = $('opS').value, S0 = num('opP'), K = num('opK'), prem = num('opPrem'), Q = num('opQ');
  if (![S0, K, prem, Q].every(Number.isFinite) || S0 <= 0 || K <= 0 || prem < 0 || Q < 1 || !Number.isInteger(Q)) return fail('opOut', 'Cours > 0, strike > 0, prime ≥ 0, quantité entière ≥ 1.');
  const pay = ST => st === 'cc' ? (ST - S0) + prem - Math.max(ST - K, 0)
                  : st === 'pp' ? (ST - S0) - prem + Math.max(K - ST, 0)
                  : prem - Math.max(K - ST, 0);
  const rows = [-40, -30, -20, -10, 0, 10, 20, 30, 40].map(x => { const ST = S0 * (1 + x / 100), p = pay(ST) * Q; return `<tr><td>${x > 0 ? '+' : ''}${x} %</td><td>${f0(ST)}</td><td class="${p >= 0 ? 'pos' : 'neg'}">${p >= 0 ? '+' : ''}${f0(p)}</td></tr>`; }).join('');
  let txt;
  if (st === 'cc') txt = `Gain maximum : <b>${f0(((K - S0) + prem) * Q)}</b> · perte maximale (cours à 0) : <b>${f0((S0 - prem) * Q)}</b> · point mort : <b>${f2(S0 - prem)}</b>`;
  else if (st === 'pp') { const floor = (K - S0 - prem) * Q; txt = `Résultat minimal (plancher garanti par le put) : <b>${floor >= 0 ? '+' : ''}${f0(floor)}</b> · gain illimité à la hausse · point mort : <b>${f2(S0 + prem)}</b> · coût de l’assurance : ${f0(prem * Q)}`; }
  else txt = `Gain maximum : <b>${f0(prem * Q)}</b> · perte maximale (cours à 0) : <b>${f0((K - prem) * Q)}</b> · point mort : <b>${f2(K - prem)}</b> (cash à garder : ${f0(K * Q)})`;
  out('opOut', `${txt}<table class="tbl"><tr><th>Variation du cours</th><th>Cours à l’échéance</th><th>Gain / perte (BIF)</th></tr>${rows}</table>`);
}

/* ---------- Anti-arnaque ---------- */
const SCAM = [
  ['Rendement garanti élevé, sans risque expliqué', true],
  ['Rendement très régulier et supérieur au marché (par ex. plusieurs % par mois)', true],
  ['Aucun agrément vérifiable auprès du régulateur', true],
  ['Récompense pour recruter d’autres investisseurs', true],
  ['Retrait difficile, retardé ou conditionné à un nouveau dépôt', true],
  ['Pression pour décider vite (« offre limitée »)', false],
  ['Paiement sur compte personnel, mobile money d’un particulier ou crypto non traçable', false],
  ['Application, site ou groupe de messagerie non officiel', false],
  ['Aucun document : pas de contrat, pas de prospectus, pas de nom de société clair', false],
  ['Stratégie vague (« trading automatique secret », « IA miracle »)', false],
  ['Promoteur qui se met en avant par un train de vie luxueux', false],
  ['Vous ne pouvez pas expliquer d’où vient le rendement', false]
];
function scamHtml() {
  return `<div class="card"><h3>Test des signaux d’alerte</h3><p class="muted small">Coche ce qui s’applique à l’offre qu’on te propose. Les signaux marqués ⚠ suffisent à justifier un refus.</p>
  ${SCAM.map((s, i) => `<label class="choice"><input type="checkbox" class="scam" value="${i}" onchange="AFC.scamCalc()"> ${s[1] ? '⚠ ' : ''}${esc(s[0])}</label>`).join('')}
  <div id="scOut" class="callout">Aucun signal coché.</div></div>
  <div class="card"><h3>Avant d’investir : 6 vérifications</h3><ol>
  <li>Je peux expliquer en deux phrases <b>qui me paie et pourquoi</b>.</li>
  <li>J’ai vérifié l’agrément de la société et du produit auprès de l’autorité compétente, par un canal officiel que j’ai moi-même retrouvé.</li>
  <li>J’ai lu le contrat et les frais ; j’ai une copie.</li>
  <li>Je peux retirer mon argent et je sais dans quel délai ; j’ai testé avec une petite somme.</li>
  <li>La somme engagée est une perte que je peux supporter.</li>
  <li>Je ne suis pas pressé et je ne recrute personne.</li></ol></div>
  <div class="callout"><b>Si tu penses avoir été victime :</b> arrête tout versement, conserve les preuves (messages, reçus, numéros) et signale-le à ta banque et à l’autorité de supervision ou de police de ton pays. Ne paie jamais de « frais de déblocage » pour récupérer des gains.</div>`;
}
function scamCalc() {
  const checked = [...document.querySelectorAll('.scam:checked')].map(x => +x.value);
  const crit = checked.filter(i => SCAM[i][1]).length, n = checked.length;
  let msg, bad = false;
  if (!n) msg = 'Aucun signal coché.';
  else if (crit > 0) { msg = `<b>STOP.</b> ${crit} signal(aux) critique(s) sur ${n}. Ne verse rien. Ce profil correspond à des schémas de pyramide ou d’escroquerie.`; bad = true; }
  else if (n >= 3) { msg = `<b>Très méfiant.</b> ${n} signaux. Demande des documents écrits et la vérification officielle avant tout engagement.`; bad = true; }
  else msg = `<b>Prudence.</b> ${n} signal(aux). Continue à vérifier l’agrément et la possibilité de retrait.`;
  out('scOut', msg, bad);
}

/* ---------- Quiz ---------- */
function quizHtml() {
  quizState = circuitQuiz.map(q => {
    const o = q.o.map((t, i) => ({t, ok: i === q.a}));
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return {q: q.q, e: q.e, o};
  });
  const hist = LS.get('af_c_quiz', []);
  return `<div class="card"><h3>Quiz Circuits (${circuitQuiz.length} questions)</h3><p class="muted small">Questions et réponses mélangées à chaque tentative. Réponse vide = faux.</p>
  ${quizState.map((q, i) => `<div class="lesson"><b>${i + 1}. ${esc(q.q)}</b>${q.o.map((o, j) => `<label class="choice"><input type="radio" name="cq${i}" value="${j}"> ${esc(o.t)}</label>`).join('')}<div id="cqf${i}" class="small"></div></div>`).join('')}
  <button class="primary" onclick="AFC.quizSubmit()">Corriger</button><div id="cqOut" class="callout hide"></div>
  <div class="small muted" id="cqHist">${hist.length ? 'Historique : ' + hist.slice(-5).map(h => esc(h.date) + ' ' + h.score + '/' + h.total).join(' · ') : ''}</div></div>`;
}
function quizSubmit() {
  let score = 0, answered = 0;
  quizState.forEach((q, i) => {
    const c = document.querySelector(`input[name="cq${i}"]:checked`), fb = $('cqf' + i);
    if (c) answered++;
    const ok = !!c && q.o[+c.value].ok; if (ok) score++;
    fb.innerHTML = ok ? '<span class="pos">✔ Correct.</span> ' + esc(q.e) : '<span class="neg">✘ ' + (c ? 'Incorrect.' : 'Sans réponse.') + '</span> Bonne réponse : <b>' + esc(q.o.find(o => o.ok).t) + '</b>. ' + esc(q.e);
  });
  const total = quizState.length, pc = Math.round(score / total * 100);
  out('cqOut', `Score : <b>${score}/${total} (${pc} %)</b> · ${answered}/${total} réponses données.`);
  const hist = LS.get('af_c_quiz', []); hist.push({date: new Date().toISOString().slice(0, 10), score, total}); LS.set('af_c_quiz', hist.slice(-20));
}

/* ---------- Sauvegarde et restauration locales ---------- */
function backupExport() {
  const data = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('af_')) data[k] = localStorage.getItem(k); } } catch (e) { alert('Stockage indisponible.'); return; }
  const n = Object.keys(data).length;
  if (!n) { alert('Aucune donnée à sauvegarder pour le moment.'); return; }
  const json = JSON.stringify({app: 'academie-finance', version: '1.4.0', date: new Date().toISOString(), data});
  shareText('Sauvegarde Académie Finance', json, 'sauvegarde_academie_finance.json');
}
function backupImport() {
  const box = $('bkText'), msg = $('bkMsg'); if (!box || !msg) return;
  let obj;
  try { obj = JSON.parse(box.value.trim()); } catch (e) { msg.textContent = 'Texte invalide : colle le contenu complet de la sauvegarde.'; return; }
  if (!obj || obj.app !== 'academie-finance' || !obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) { msg.textContent = 'Ce texte n’est pas une sauvegarde Académie Finance.'; return; }
  const keys = Object.keys(obj.data);
  if (!keys.length || keys.length > 500 || keys.some(k => !k.startsWith('af_') || typeof obj.data[k] !== 'string' || obj.data[k].length > 500000)) { msg.textContent = 'Sauvegarde refusée : contenu inattendu.'; return; }
  if (!confirm('Restaurer ' + keys.length + ' éléments ? Les données actuelles portant les mêmes noms seront remplacées.')) return;
  try { keys.forEach(k => localStorage.setItem(k, obj.data[k])); } catch (e) { msg.textContent = 'Restauration interrompue : stockage plein ou indisponible.'; return; }
  alert('Sauvegarde restaurée. L’application va se recharger.');
  location.reload();
}
(function injectBackup() {
  const src = $('sources'); if (!src) return;
  const card = document.createElement('div'); card.className = 'card'; card.style.marginTop = '14px';
  card.innerHTML = `<h3>Sauvegarde de mes données</h3><p class="small muted">Progression, journal, portefeuille, notes et plans sont stockés uniquement sur cet appareil. Exporte une sauvegarde avant de changer de téléphone ou de réinitialiser l’application.</p>
  <button class="secondary" onclick="AFC.backupExport()">Exporter une sauvegarde</button>
  <label style="display:block;margin-top:12px">Restaurer : colle ici le texte de la sauvegarde</label><textarea class="field" id="bkText" rows="3"></textarea>
  <button class="secondary" onclick="AFC.backupImport()">Restaurer</button><div id="bkMsg" class="small muted"></div>
  <p class="small muted">Version de l’application : 1.4.0</p>`;
  const reset = src.querySelector('button.secondary'); src.insertBefore(card, reset || null);
})();

/* ---------- Intégration ---------- */
window.AFC = {go, filter, mixCalc, savePlan, sharePlan, ladderCalc, tbillCalc, fxCalc2, compareCalc, dcaCalc, optCalc, scamCalc, quizSubmit, optDefaults, backupExport, backupImport};
window.renderCircuits = function () { if (!$('circuits')) return; render(); };

const baseShowTab = window.showTab;
window.showTab = function (id) {
  baseShowTab(id);
  if (id === 'circuits') renderCircuits();
  const b = document.querySelector('.nav button.active'); if (b && b.scrollIntoView) { try { b.scrollIntoView({inline: 'center', block: 'nearest'}); } catch (e) {} }
};

/* Bouton Retour Android : retourne true si l'action a été gérée dans l'interface */
window.afBack = function () {
  const visible = [...document.querySelectorAll('main section')].find(s => !s.classList.contains('hide'));
  if (!visible || visible.id === 'home') return false;
  if (visible.id === 'lessonView') { window.showTab('courses'); return true; }
  if (visible.id === 'circuits' && view !== 'catalog') { go('catalog'); return true; }
  window.showTab('home'); return true;
};

renderHome(); renderCourses(); renderGlossary();
})();
