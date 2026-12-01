'use strict';
/* Sentinel — Human-in-the-loop AI Agent Dashboard. Simulated data only. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const seed = {
  agents: [
    { id: 'a1', name: 'MailPilot', desc: 'Drafts and sends customer emails.', status: 'waiting', task: 'Send renewal reminder to 214 customers', last: '4 min ago', rate: 97, perms: ['Read CRM', 'Send email (approval)'] },
    { id: 'a2', name: 'DedupeBot', desc: 'Finds and removes duplicate files.', status: 'waiting', task: 'Delete 1,284 duplicate files', last: '12 min ago', rate: 94, perms: ['Read storage', 'Delete files (approval)'] },
    { id: 'a3', name: 'CRM Curator', desc: 'Keeps customer records accurate.', status: 'waiting', task: 'Update 38 customer addresses', last: '20 min ago', rate: 91, perms: ['Read CRM', 'Write CRM (approval)'] },
    { id: 'a4', name: 'Archivist', desc: 'Archives stale records on schedule.', status: 'active', task: 'Scanning records older than 3 years', last: '1 min ago', rate: 99, perms: ['Read database', 'Archive (approval)'] },
    { id: 'a5', name: 'LedgerLens', desc: 'Builds financial summaries.', status: 'waiting', task: 'Generate Q4 financial report', last: '35 min ago', rate: 96, perms: ['Read finance data', 'Export reports (approval)'] },
    { id: 'a6', name: 'AccessGuard', desc: 'Manages account and role settings.', status: 'paused', task: 'Idle', last: '2 h ago', rate: 88, perms: ['Read accounts', 'Modify settings (approval)'] }
  ],
  approvals: [
    { id: 'p1', agent: 'MailPilot', title: 'Send email to 214 customers', desc: 'Renewal reminder with updated pricing.', risk: 'medium', time: '4 min ago', reason: 'Subscriptions expire within 7 days.', ctx: ['Audience: active subscribers', 'Template v3 approved last month', 'Opt-outs excluded (12)'] },
    { id: 'p2', agent: 'DedupeBot', title: 'Delete 1,284 duplicate files', desc: 'Remove exact-hash duplicates in /shared/assets.', risk: 'high', time: '12 min ago', reason: 'Storage is at 92% capacity.', ctx: ['Freed space: 18.4 GB', 'Originals retained', 'Not recoverable after 30 days'] },
    { id: 'p3', agent: 'CRM Curator', title: 'Update 38 customer addresses', desc: 'Apply corrected addresses from postal validation.', risk: 'medium', time: '20 min ago', reason: 'Returned mail detected for these accounts.', ctx: ['Source: postal API (simulated)', 'Confidence: 94%', 'Previous values logged'] },
    { id: 'p4', agent: 'Archivist', title: 'Archive 5,120 old records', desc: 'Move records inactive for 3+ years to cold storage.', risk: 'low', time: '28 min ago', reason: 'Retention policy RP-14.', ctx: ['Reversible', 'No legal holds found'] },
    { id: 'p5', agent: 'LedgerLens', title: 'Generate Q4 financial report', desc: 'Compile revenue, expenses and forecast.', risk: 'low', time: '35 min ago', reason: 'Scheduled quarterly report.', ctx: ['Read-only operation', 'Output: PDF to Finance folder'] },
    { id: 'p6', agent: 'AccessGuard', title: 'Modify admin account settings', desc: 'Disable password login for 6 admin accounts.', risk: 'high', time: '41 min ago', reason: 'Enforce SSO-only policy.', ctx: ['Affects 6 admins', 'Lockout risk if SSO fails', 'Rollback available for 24 h'] }
  ],
  timeline: [
    { t: 'Approval requested', who: 'AccessGuard', time: '41 min ago', k: 'warn' },
    { t: 'Task completed', who: 'LedgerLens', time: '58 min ago', k: 'ok' },
    { t: 'Execution failed', who: 'CRM Curator', time: '1 h ago', k: 'bad' },
    { t: 'Execution started', who: 'Archivist', time: '1 h ago', k: '' },
    { t: 'Action approved', who: 'MailPilot', time: '2 h ago', k: 'ok' },
    { t: 'Action rejected', who: 'DedupeBot', time: '3 h ago', k: 'bad' }
  ],
  completed: 1842, failed: 17
};
let state;
const load = () => { state = JSON.parse(JSON.stringify(seed)); };
load();

/* Execution history (generated) */
const statuses = ['success', 'success', 'success', 'failed', 'running', 'waiting'];
const tasks = ['Sync contacts', 'Weekly digest', 'Scan duplicates', 'Validate addresses', 'Build report', 'Audit roles'];
const history = Array.from({ length: 48 }, (_, i) => {
  const a = seed.agents[i % 6], s = statuses[(i * 7) % 6];
  return { id: 'EX-' + (4800 - i), agent: a.name, task: tasks[(i * 5) % 6], status: s,
    start: `Dec 1, ${String(14 - Math.floor(i / 4)).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}`,
    dur: s === 'running' || s === 'waiting' ? '—' : `${(i % 9) + 1}m ${(i * 13) % 60}s`,
    result: s === 'success' ? 'Completed' : s === 'failed' ? 'Error: timeout' : s === 'waiting' ? 'Awaiting approval' : 'In progress' };
});
const hist = { q: '', status: 'all', agent: 'all', shown: 10 };

/* Helpers */
const badge = (c, t) => `<span class="badge ${c}">${t}</span>`;
const bump = el => { el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 500); };
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').append(t); setTimeout(() => t.remove(), 3000); }
const notifs = [];
function notify(msg) { notifs.unshift(msg); toast(msg); renderNotifs(); }
function renderNotifs() {
  $('#notifList').innerHTML = notifs.length ? notifs.map(n => `<li>${n}</li>`).join('') : '<li class="muted">No notifications yet.</li>';
  $('#bellDot').hidden = !notifs.length;
}
function addEvent(t, who, k) { state.timeline.unshift({ t, who, time: 'just now', k }); }
const stats = () => {
  const ag = state.agents;
  return { total: ag.length, active: ag.filter(a => a.status === 'active').length, pending: state.approvals.length };
};

/* Modal */
const modal = $('#modal');
function openModal(html, onConfirm, confirmLabel = 'Confirm', danger = false) {
  modal.innerHTML = html + `<div class="row"><button class="btn" value="x" id="mCancel">${onConfirm ? 'Cancel' : 'Close'}</button>${onConfirm ? `<button class="btn ${danger ? 'danger' : 'primary'}" id="mOk">${confirmLabel}</button>` : ''}</div>`;
  modal.showModal();
  $('#mCancel').onclick = () => modal.close();
  if (onConfirm) $('#mOk').onclick = () => { modal.close(); onConfirm(); };
}

/* Approvals */
function decide(id, ok) {
  const p = state.approvals.find(x => x.id === id); if (!p) return;
  state.approvals = state.approvals.filter(x => x.id !== id);
  const ag = state.agents.find(a => a.name === p.agent);
  if (ag && ag.status === 'waiting') { ag.status = 'active'; ag.task = ok ? 'Executing: ' + p.title : 'Task cancelled by reviewer'; }
  if (ok) state.completed++; else state.failed += 0;
  addEvent(ok ? 'Action approved' : 'Action rejected', p.agent, ok ? 'ok' : 'bad');
  notify(`${ok ? 'Approved' : 'Rejected'}: ${p.title}`);
  renderAll();
}
function requestDecision(id, ok) {
  const p = state.approvals.find(x => x.id === id);
  if (ok && p.risk === 'low') return decide(id, true);
  const warn = ok && p.risk === 'high' ? '<p class="reason"><strong>High risk.</strong> This action may be hard to undo.</p>' : '';
  openModal(`<h2 id="modalTitle">${ok ? 'Approve' : 'Reject'} this action?</h2><p><strong>${p.title}</strong><br><span class="muted">${p.agent} · ${p.risk} risk</span></p>${warn}`,
    () => decide(id, ok), ok ? 'Approve' : 'Reject', !ok);
}
function showDetails(id) {
  const p = state.approvals.find(x => x.id === id);
  openModal(`<h2 id="modalTitle">${p.title}</h2><p class="muted">${p.agent} · ${p.time} ${badge(p.risk, p.risk + ' risk')}</p><p style="margin-top:10px">${p.desc}</p><div class="reason"><strong>Why:</strong> ${p.reason}</div><strong>Context</strong><ul>${p.ctx.map(c => `<li>${c}</li>`).join('')}</ul>`);
}
function approvalsView() {
  const list = state.approvals;
  $('#view-approvals').innerHTML = `<h2>Approval Center</h2><p class="sub">Agents pause until a human approves sensitive actions.</p>` +
    (list.length ? `<div class="grid cards">${list.map(p => `<article class="card risk-bar ${p.risk}">
      <div class="row between"><small class="muted">${p.agent} · ${p.time}</small>${badge(p.risk, p.risk + ' risk')}</div>
      <h3 style="margin-top:8px">${p.title}</h3><p class="muted">${p.desc}</p>
      <div class="reason"><strong>Reason:</strong> ${p.reason}</div>
      <small class="muted">${p.ctx[0]}</small>
      <div class="row actions"><button class="btn primary" data-act="approve" data-id="${p.id}">Approve</button><button class="btn danger" data-act="reject" data-id="${p.id}">Reject</button><button class="btn ghost" data-act="details" data-id="${p.id}">Review details</button></div></article>`).join('')}</div>`
      : '<div class="empty">🎉 All caught up. No pending approvals.</div>');
}

/* Overview */
const tl = items => `<ol class="timeline">${items.map(e => `<li class="${e.k}"><strong>${e.t}</strong><br><small>${e.who} · ${e.time}</small></li>`).join('')}</ol>`;
function overviewView() {
  const s = stats(), m = [['Total agents', s.total], ['Active agents', s.active], ['Pending approvals', s.pending], ['Completed tasks', state.completed.toLocaleString()], ['Failed executions', state.failed]];
  const approved = state.timeline.filter(e => e.t === 'Action approved').length, rejected = state.timeline.filter(e => e.t === 'Action rejected').length;
  const tot = approved + rejected + s.pending || 1;
  const bar = (l, n) => `<div><div class="row between"><span>${l}</span><b>${n}</b></div><div class="bar"><i style="width:${n / tot * 100}%"></i></div></div>`;
  $('#view-overview').innerHTML = `<h2>Good afternoon, Alex</h2><p class="sub">Supervise your agents and approve sensitive actions. <em>Simulated data.</em></p>
  <div class="grid metrics">${m.map(([l, v]) => `<div class="card metric"><small>${l}</small><b>${v}</b></div>`).join('')}</div>
  <div class="grid two"><div class="card"><h3>Recent activity</h3><div class="table-wrap"><table><thead><tr><th>Execution</th><th>Agent</th><th>Task</th><th>Status</th></tr></thead><tbody>${history.slice(0, 5).map(h => `<tr><td>${h.id}</td><td>${h.agent}</td><td>${h.task}</td><td>${badge(h.status, h.status)}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>Approval statistics</h3><div class="bars">${bar('Pending', s.pending)}${bar('Approved', approved)}${bar('Rejected', rejected)}</div></div></div>
  <div class="grid two"><div class="card"><h3>Agent status</h3><div class="bars">${state.agents.map(a => `<div class="row between"><span>${a.name}</span>${badge(a.status, a.status)}</div>`).join('')}</div></div>
  <div class="card"><h3>Latest events</h3><br>${tl(state.timeline.slice(0, 4))}</div></div>`;
  $('#navPending').textContent = s.pending; $('#navPending').hidden = !s.pending;
}

/* Agents */
function agentsView() {
  $('#view-agents').innerHTML = `<h2>AI Agents</h2><p class="sub">Enable, pause or inspect each agent.</p><div class="grid cards">${state.agents.map(a => `<article class="card">
    <div class="row between"><h3>${a.name}</h3>${badge(a.status, a.status)}</div><p class="muted">${a.desc}</p>
    <p style="margin-top:8px"><small class="muted">Current task</small><br>${a.task}</p>
    <p class="muted" style="margin:8px 0 4px"><small>Last run ${a.last} · Success ${a.rate}%</small></p><div class="bar"><i style="width:${a.rate}%"></i></div>
    <div class="row actions"><button class="btn" data-act="detail" data-id="${a.id}">View details</button><button class="btn" data-act="toggle" data-id="${a.id}">${a.status === 'paused' ? 'Enable' : 'Pause'}</button><button class="btn ghost" data-act="agent-history" data-id="${a.id}">History</button></div></article>`).join('')}</div>`;
}
function detailView(id) {
  const a = state.agents.find(x => x.id === id), runs = history.filter(h => h.agent === a.name).slice(0, 5);
  $('#view-detail').innerHTML = `<button class="btn ghost" data-act="back">← All agents</button><h2 style="margin-top:8px">${a.name} ${badge(a.status, a.status)}</h2><p class="sub">${a.desc}</p>
  <div class="grid metrics"><div class="card metric"><small>Success rate</small><b>${a.rate}%</b></div><div class="card metric"><small>Last run</small><b style="font-size:20px">${a.last}</b></div><div class="card metric"><small>Total runs</small><b>${history.filter(h => h.agent === a.name).length * 41}</b></div></div>
  <div class="grid two"><div class="card"><h3>Recent executions</h3><div class="table-wrap"><table><tbody>${runs.map(h => `<tr><td>${h.id}</td><td>${h.task}</td><td>${badge(h.status, h.status)}</td><td>${h.dur}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>Permissions</h3><ul style="padding-left:18px;margin-top:8px">${a.perms.map(p => `<li>${p}</li>`).join('')}</ul></div></div>
  <div class="card"><h3>Activity history</h3><br>${tl(state.timeline.filter(e => e.who === a.name).concat([{ t: 'Agent created', who: a.name, time: '30 days ago', k: '' }]))}</div>`;
  show('detail');
}
function toggleAgent(id) {
  const a = state.agents.find(x => x.id === id), pausing = a.status !== 'paused';
  a.status = pausing ? 'paused' : 'active'; a.task = pausing ? 'Idle' : 'Resuming…';
  addEvent(pausing ? 'Agent paused' : 'Agent enabled', a.name, pausing ? 'warn' : 'ok');
  notify(`${a.name} ${pausing ? 'paused' : 'enabled'}`); renderAll();
}

/* Timeline & history */
function timelineView() { $('#view-timeline').innerHTML = `<h2>Activity Timeline</h2><p class="sub">Every agent event, newest first.</p><div class="card">${tl(state.timeline)}</div>`; }
function historyView(keep) {
  if (!keep) $('#view-history').innerHTML = `<h2>Execution History</h2><p class="sub">Search and filter past runs.</p>
  <div class="toolbar"><input type="search" id="hQ" placeholder="Search ID, agent, task…" aria-label="Search executions"><select id="hS" aria-label="Status"><option value="all">All statuses</option><option>success</option><option>failed</option><option>running</option><option>waiting</option></select><select id="hA" aria-label="Agent"><option value="all">All agents</option>${seed.agents.map(a => `<option>${a.name}</option>`).join('')}</select></div>
  <div class="card"><div class="table-wrap"><table><thead><tr><th>ID</th><th>Agent</th><th>Task</th><th>Status</th><th>Started</th><th>Duration</th><th>Result</th></tr></thead><tbody id="hBody"></tbody></table></div><div class="row between" style="margin-top:12px"><small class="muted" id="hCount"></small><button class="btn" id="hMore">Load more</button></div></div>`;
  const q = hist.q.toLowerCase();
  const rows = history.filter(h => (hist.status === 'all' || h.status === hist.status) && (hist.agent === 'all' || h.agent === hist.agent) && (!q || (h.id + h.agent + h.task).toLowerCase().includes(q)));
  $('#hBody').innerHTML = rows.slice(0, hist.shown).map(h => `<tr><td>${h.id}</td><td>${h.agent}</td><td>${h.task}</td><td>${badge(h.status, h.status)}</td><td>${h.start}</td><td>${h.dur}</td><td>${h.result}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No matching executions.</td></tr>';
  $('#hCount').textContent = `Showing ${Math.min(hist.shown, rows.length)} of ${rows.length}`;
  $('#hMore').hidden = hist.shown >= rows.length;
}

/* Navigation */
const titles = { overview: 'Overview', approvals: 'Approval Center', agents: 'Agents', detail: 'Agent Details', timeline: 'Activity Timeline', history: 'Execution History' };
function show(v) {
  $$('.view').forEach(s => s.hidden = s.id !== 'view-' + v);
  $$('#nav button').forEach(b => { const on = b.dataset.view === (v === 'detail' ? 'agents' : v); b.classList.toggle('active', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $('#pageTitle').textContent = titles[v]; closeNav(); $('#main').focus(); scrollTo(0, 0);
}
function renderAll() { overviewView(); approvalsView(); agentsView(); timelineView(); if ($('#hBody')) historyView(true); }
const closeNav = () => $('#sidebar').classList.remove('open');

/* Events */
document.addEventListener('click', e => {
  const nav = e.target.closest('[data-view]'); if (nav) return show(nav.dataset.view);
  const b = e.target.closest('[data-act]');
  if (b) {
    const { act, id } = b.dataset;
    if (act === 'approve') requestDecision(id, true);
    if (act === 'reject') requestDecision(id, false);
    if (act === 'details') showDetails(id);
    if (act === 'toggle') toggleAgent(id);
    if (act === 'detail') detailView(id);
    if (act === 'back') show('agents');
    if (act === 'agent-history') { hist.agent = state.agents.find(a => a.id === id).name; hist.shown = 10; show('history'); $('#hA').value = hist.agent; historyView(true); }
    return;
  }
  if (e.target.id === 'hMore') { hist.shown += 10; historyView(true); }
  ['bell', 'user'].forEach(n => { const btn = $('#' + n + 'Btn'), panel = $('#' + n + 'Panel');
    if (btn.contains(e.target)) { panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', !panel.hidden); }
    else if (!panel.contains(e.target)) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
});
document.addEventListener('input', e => { if (e.target.id === 'hQ') { hist.q = e.target.value; hist.shown = 10; historyView(true); } });
document.addEventListener('change', e => { if (e.target.id === 'hS') hist.status = e.target.value; else if (e.target.id === 'hA') hist.agent = e.target.value; else return; hist.shown = 10; historyView(true); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });
$('#menuBtn').onclick = () => $('#sidebar').classList.add('open');
$('#scrim').onclick = closeNav;
$('#resetBtn').onclick = () => { load(); notifs.length = 0; renderNotifs(); renderAll(); toast('Demo data reset'); };
function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (_) {} }
$('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
try { setTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); } catch (_) {}

/* Live metric simulation */
setInterval(() => { state.completed += Math.random() < .5 ? 1 : 0; const el = $('#view-overview .metric:nth-child(4) b'); if (el && !$('#view-overview').hidden) { el.textContent = state.completed.toLocaleString(); bump(el); } }, 4000);

renderAll(); historyView(false); renderNotifs();
