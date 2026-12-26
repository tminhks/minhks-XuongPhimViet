const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fileUrl = p => '/file?path=' + encodeURIComponent(p) + '&t=' + state.fileVer;
const ST = {live:'Sống', dead:'Chết', queued:'Chờ', running:'Đang chạy', done:'Xong', failed:'Lỗi', cancelled:'Đã huỷ', ready:'Sẵn sàng', login_required:'Cần đăng nhập', new:'Mới'};
const PURPOSE = {ideas:'Ý tưởng', spy_bible:'Spy hồ sơ', spy_script:'Spy kịch bản', bible:'Hồ sơ', outline:'Dàn ý', script:'Kịch bản', script_review:'Rà soát kịch bản', qc_keyframe:'Kiểm tra DNA', dna:'DNA nhân vật', location:'Bối cảnh', keyframe:'Keyframe', video:'Video', publish:'Đăng bài'};

async function api(name, args = {}) {
  const r = await fetch('/api/' + name, {method: 'POST', headers: {'Content-Type': 'application/json', 'X-XPV': '1'}, body: JSON.stringify(args)});
  const j = await r.json();
  if (!j.ok) { toast(j.error, true); throw new Error(j.error); }
  return j.data;
}
function toast(msg, err) {
  const d = document.createElement('div'); d.textContent = msg; if (err) d.className = 'err';
  $('#toast').appendChild(d); setTimeout(() => d.remove(), err ? 9000 : 4000);
}
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
const st = s => `<span class="st ${s}">${ST[s] || s}</span>`;
const ago = t => { if (!t) return ''; const m = Math.round((Date.now() / 1000 - t) / 60); return m < 1 ? 'vừa xong' : m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : `${Math.round(m / 1440)} ngày trước`; };
const accLabel = t => t.account_id ? `<span title="${esc(t.account_email || '')}">${esc(t.account_email || `${t.account_name || 'Tài khoản'} #${t.account_id}`)}</span>` : '<span class="muted">—</span>';
const IC = {
  plus: '<path d="M12 5v14M5 12h14"/>', spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  redo: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  img: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>', alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', back: '<path d="M15 18l-6-6 6-6"/>', save: '<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v6h8M7 21v-7h10v7"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24">${IC[n] || ''}</svg>`;
const empty = (icon, title, sub = '', action = '') => `<div class="empty">${ic(icon)}<div class="empty-t">${title}</div>${sub ? `<div class="muted">${sub}</div>` : ''}${action}</div>`;
const bar = (d, t) => `<div class="pbar"><i style="width:${t ? Math.round(100 * d / t) : 0}%"></i></div>`;

const state = {view: 'projects', projectId: null, episodeId: null, tab: 'bible', logSeq: 0, logs: [], fileVer: Date.now(),
  autoActive: false, autoRenderAt: 0};

let lastUserScroll = 0, restoringScroll = false, lastRenderKey = '';
$('#main').addEventListener('scroll', () => { if (!restoringScroll) lastUserScroll = Date.now(); }, {passive: true});
const userBusy = () => (Date.now() - lastUserScroll < 2500)
  || [...document.querySelectorAll('video')].some(v => !v.paused && !v.ended)
  || !$('#modal').classList.contains('hidden');

document.querySelectorAll('nav a').forEach(a => a.onclick = () => go(a.dataset.view));
function go(view) {
  state.view = view;
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.dataset.view === view));
  render(true);
}
async function render(resetScroll = false) {
  const main = $('#main');
  const key = `${state.view}|${state.projectId || ''}|${state.episodeId || ''}|${state.tab || ''}`;
  const keep = !resetScroll && key === lastRenderKey;
  const sy = keep && main ? main.scrollTop : 0;
  lastRenderKey = key;
  await (VIEWS[state.view] || VIEWS.projects)();
  if (main) {
    const applyScroll = () => {
      restoringScroll = true;
      main.scrollTop = sy;
      requestAnimationFrame(() => { restoringScroll = false; });
    };
    applyScroll();
    if (keep && sy > 0) setTimeout(() => { if (Date.now() - lastUserScroll > 400) applyScroll(); }, 100);
  }
}

$('#btnStart').onclick = async () => { const n = await api('start_workers'); toast(n ? `Đã chạy ${n} luồng tài khoản` : 'Chưa có tài khoản Muse nào được bật'); };
$('#btnStop').onclick = async () => { await api('stop_workers'); toast('Sẽ dừng sau tác vụ hiện tại'); };

// ---------------- Dự án ----------------
const VIEWS = {};
VIEWS.projects = async () => {
  if (state.projectId) return projectView();
  const [list, d] = await Promise.all([api('projects'), api('dashboard')]);
  const stat = (icon, val, label, sub = '', cls = '') => `<div class="stat ${cls}">${ic(icon)}<div><div class="stat-v">${val}</div><div class="stat-l">${label}</div>${sub ? `<div class="stat-s">${sub}</div>` : ''}</div></div>`;
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Bảng điều khiển</h2><div class="sub">Toàn bộ phim đang sản xuất, từ ý tưởng tới phim hoàn chỉnh.</div></div>
    <button class="auto" onclick="go('spy')">${ic('eye')}Spy video mẫu</button><button class="auto" onclick="go('ideas')">${ic('spark')}Sinh ý tưởng</button><button class="auto primary" id="btnNew">${ic('plus')}Dự án mới</button></div>
  <div class="stats">${stat('folder', d.projects, 'Dự án', `${d.episodes} tập`)}${stat('check', d.episodes_done, 'Tập đã xuất phim', d.episodes ? Math.round(100 * d.episodes_done / d.episodes) + '% hoàn thành' : '')}
    ${stat('film', d.videos, 'Clip video', `${d.images} ảnh đã tạo`)}${stat('list', d.queued, 'Tác vụ đang chờ', d.failed ? `${d.failed} lỗi cần xem` : 'Không có lỗi', d.failed ? 'bad' : '')}</div>
  <div class="section-head" style="margin:26px 0 12px"><h3 class="grow" style="margin:0">Dự án của bạn <span class="muted">(${list.length})</span></h3></div>
  ${list.length ? `<div class="proj-grid">${list.map(p => `<div class="list-item" data-id="${p.id}">
    <div class="cover ${p.ratio === '16:9' ? 'wide' : ''}">${p.cover ? `<img src="${fileUrl(p.cover)}" loading="lazy">` : ic('film')}<span class="cover-r">${p.ratio}</span></div>
    <div class="pc-body"><div class="title">${esc(p.title)}</div>
      <div class="muted">${esc(p.genre || 'Chưa có thể loại')} · ${p.episodes_count} tập × ${p.minutes} phút</div>
      <div class="pc-prog"><span>Video ${p.videos}/${p.shots || '–'}</span><span>${p.episodes_done}/${p.episodes_count} tập xong</span></div>${bar(p.videos, p.shots)}</div></div>`).join('')}
    <div class="list-item new-card" id="btnNew2">${ic('plus')}<div>Dự án mới</div></div></div>`
    : empty('film', 'Chưa có dự án nào', 'Tạo dự án mới hoặc để Muse gợi ý ý tưởng phim.', '<button class="primary" id="btnNew2">Tạo dự án đầu tiên</button>')}`;
  const openNew = () => { modal(`<h3>Dự án mới</h3>${projectForm()}<div class="row" style="margin-top:16px"><button class="primary auto" id="btnCreate">Tạo dự án</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
    $('#btnCreate').onclick = async () => { await createProject(); closeModal(); }; };
  $('#btnNew').onclick = openNew; if ($('#btnNew2')) $('#btnNew2').onclick = openNew;
  document.querySelectorAll('.list-item[data-id]').forEach(el => el.onclick = () => { state.projectId = +el.dataset.id; state.episodeId = null; render(); });
};
function projectForm(v = {}) {
  return `<div class="row"><div><label>Tên phim (4–5 chữ)</label><input id="pTitle" value="${esc(v.title)}"></div>
  <div><label>Thể loại</label><input id="pGenre" value="${esc(v.genre || 'Gia đình, tình cảm')}"></div></div>
  <label>Ý tưởng / logline</label><textarea id="pIdea" style="min-height:60px">${esc(v.idea)}</textarea>
  <div class="row"><div><label>Khung hình</label><select id="pRatio"><option>9:16</option><option>16:9</option></select></div>
  <div><label>Phút mỗi tập</label><input id="pMin" type="number" step="0.5" value="${v.minutes || 2}"></div>
  <div><label>Số tập</label><input id="pEps" type="number" value="${v.episodes_count || 1}"></div>
  <div><label>Độ dài mỗi clip Muse</label><select id="pClip"><option value="10" ${(v.clip_seconds || 10) == 10 ? 'selected' : ''}>10 giây (cảnh 20 giây)</option><option value="5" ${v.clip_seconds == 5 ? 'selected' : ''}>5 giây (cảnh 10 giây)</option></select></div></div>`;
}
async function createProject() {
  const title = $('#pTitle').value.trim();
  if (!title) return toast('Nhập tên phim', true);
  state.projectId = await api('create_project', {title, genre: $('#pGenre').value, idea: $('#pIdea').value,
    ratio: $('#pRatio').value, minutes: +$('#pMin').value, episodes_count: +$('#pEps').value, clip_seconds: +$('#pClip').value});
  state.tab = 'bible'; render();
}

async function projectView() {
  const p = await api('project', {id: state.projectId});
  if (!state.episodeId && p.episodes.length) state.episodeId = p.episodes[0].id;
  const [pr, auto] = await Promise.all([
    api('episode_progress', {pid: p.id, eid: state.episodeId}),
    api('auto_status', {eid: state.episodeId}),
  ]);
  state.autoActive = !!(auto && auto.active);
  const frac = (a, full) => full ? `${a}/${full}` : '';
  const stepInfo = {
    bible: [pr.bible, pr.bible ? `${pr.dna[1]} nhân vật` : 'chưa có'],
    dna: [pr.dna[1] && pr.dna[0] >= pr.dna[1], frac(pr.dna[0], pr.dna[1])],
    images: [pr.images[1] && pr.images[0] >= pr.images[1], frac(pr.images[0], pr.images[1])],
    script: [pr.script[1], pr.script[0] ? `${pr.script[0]} cảnh${pr.script[1] ? ' · đã duyệt' : ''}` : 'chưa có'],
    shots: [pr.video[1] && pr.video[0] >= pr.video[1], pr.keyframe[1] ? `KF ${pr.keyframe[0]}/${pr.keyframe[1]} · Video ${pr.video[0]}/${pr.video[1]}` : ''],
    post: [pr.post, pr.post ? 'đã xuất phim' : ''],
  };
  const tabs = {bible: 'Hồ sơ', dna: 'DNA nhân vật', images: 'Bối cảnh', script: 'Kịch bản', shots: 'Keyframe & Video', post: 'Hậu kỳ & đăng bài'};
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><a href="#" id="back" class="crumb">${ic('back')}Bảng điều khiển</a>
      <h2>${esc(p.title)}</h2>
      <div class="chips"><span class="chip accent">${p.ratio}</span><span class="chip">${p.scenes_per_episode} cảnh/tập</span><span class="chip">clip ${p.clip_seconds || 10}s</span>${p.genre ? `<span class="chip">${esc(p.genre)}</span>` : ''}</div></div>
    <div class="auto" style="width:300px"><label style="margin-top:0">Tập đang làm</label><select id="epSel">${p.episodes.map(e =>
      `<option value="${e.id}" ${e.id === state.episodeId ? 'selected' : ''}>Tập ${e.number}: ${esc(e.title)} — ${e.status}${e.approved ? ' ✔' : ''}</option>`).join('')}</select></div>
    ${auto && auto.active
      ? '<button class="auto danger" id="autoStop">Dừng Auto</button>'
      : `<button class="auto primary" id="autoRun">${ic('spark')}Chạy Auto</button>`}
    <button class="auto" id="addEp">${ic('plus')}Thêm tập</button><button class="auto danger" id="delProj">Xoá dự án</button></div>
    <div class="tabs steps">${Object.entries(tabs).map(([k, v], i) => `<a data-tab="${k}" class="${state.tab === k ? 'active' : ''} ${stepInfo[k][0] ? 'done' : ''}"><span class="num">${stepInfo[k][0] ? ic('check') : i + 1}</span><span class="st-txt"><span>${v}</span><small>${stepInfo[k][1] || '&nbsp;'}</small></span></a>`).join('')}</div>
    ${auto ? `<div id="autoBar" class="${auto.error ? 'warn' : 'card'}">
      ${auto.active
        ? `Chạy Auto · Bước ${auto.index}/8: ${esc(auto.label)} · lần ${(auto.rounds || {})[auto.stage] || 1} — ${esc(auto.message)}`
        : auto.stage === 'done'
          ? `Chạy Auto hoàn thành — ${esc(auto.message)} <button class="sm" id="autoOpen">Mở video</button>`
          : esc(auto.error || auto.message)}
    </div>` : ''}
    <div id="tab"></div>`;
  $('#back').onclick = () => { state.projectId = null; render(); return false; };
  $('#epSel').onchange = e => { state.episodeId = +e.target.value; render(); };
  if ($('#autoRun')) $('#autoRun').onclick = async () => {
    if (!confirm('Tool sẽ tự chạy lần lượt: hồ sơ → DNA nhân vật → bối cảnh → kịch bản → tự duyệt → keyframe → video → ghép phim. Bước nào lỗi sẽ tự tạo lại. Bắt đầu?')) return;
    await api('start_auto', {eid: state.episodeId});
    toast('Đã bắt đầu Chạy Auto');
    render();
  };
  if ($('#autoStop')) $('#autoStop').onclick = async () => {
    await api('stop_auto', {eid: state.episodeId});
    toast('Đã dừng Chạy Auto');
    render();
  };
  if ($('#autoOpen')) $('#autoOpen').onclick = () => api('open_path', {path: auto.video});
  $('#addEp').onclick = async () => { await api('add_episode', {id: p.id}); render(); };
  $('#delProj').onclick = async () => {
    const u = await api('project_usage', {id: p.id});
    if (u.running) return toast('Dự án đang có tác vụ chạy trên Muse. Đợi tác vụ đó xong (hoặc bấm Dừng hàng đợi) rồi xoá lại.', true);
    if (!confirm(`Xoá vĩnh viễn dự án "${p.title}"?\n\nSẽ xoá ${p.episodes.length} tập, kịch bản, DNA, keyframe, video${u.queued ? `, huỷ ${u.queued} tác vụ đang chờ` : ''} và giải phóng ${fmtSize(u.bytes)} trên ổ đĩa.\nẢnh, video sẽ chuyển vào Thùng rác của Windows.`)) return;
    const freed = await api('delete_project', {id: p.id});
    state.projectId = null; state.episodeId = null; toast(`Đã xoá dự án (thư mục ảnh, video chuyển vào Thùng rác), giải phóng ${fmtSize(freed)}`); render();
  };
  document.querySelectorAll('.tabs a').forEach(a => a.onclick = () => { state.tab = a.dataset.tab; render(); });
  await TABS[state.tab](p);
}

const TABS = {};
TABS.bible = async p => {
  const b = p.bible || {};
  const spy = b._spy || null;
  const spySbs = spy ? (spy.storyboards && spy.storyboards.length ? spy.storyboards : (spy.storyboard ? [spy.storyboard] : [])) : [];
  const spyCard = spy ? `<div class="card"><div class="section-head"><div class="grow"><h3>${ic('eye')}Dự án Spy từ video mẫu</h3>
    <div class="muted">Thời lượng ${Math.round(spy.duration || 0)}s · Đã dò ${spy.cuts_count || Object.keys(spy.frames || {}).length} cảnh cắt gốc (1 frame/cảnh) · Số cảnh & độ dài clip linh hoạt theo kịch bản Muse.</div></div>
    <button class="auto" id="reSpyTr">${ic('spark')}Xuất thoại gốc (Whisper)</button>
    <button class="auto" id="reSpyBible">${ic('redo')}Spy lại hồ sơ</button>
    <button class="auto" id="reSpyScript">${ic('redo')}Spy lại kịch bản</button></div>
    <label style="display:flex;align-items:center;gap:8px;margin-top:8px;cursor:pointer"><input type="checkbox" id="spyUseRef" style="width:auto" ${spy.use_ref_frames !== false ? 'checked' : ''}> Bám sát khung hình video mẫu khi tạo DNA, Bối cảnh và Keyframe</label>
    <div style="margin-top:10px">
      <div class="row" style="align-items:center;margin-bottom:4px">
        <label class="grow" style="margin:0">Kịch bản thoại nguyên văn từ âm thanh video gốc (khóa cứng khi gửi Muse)</label>
        <button class="sm" id="saveSpyTr">Lưu thoại gốc</button>
      </div>
      <textarea id="spyTrBox" rows="6" placeholder="Bấm 'Xuất thoại gốc (Whisper)' để tự động chép nguyên văn lời thoại từ video gốc…">${esc(spy.transcript || '')}</textarea>
    </div>
    ${spySbs.length ? `<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">${spySbs.map((sb, i) => `<img src="${fileUrl(sb)}" style="max-width:100%;max-height:240px;border-radius:8px;cursor:pointer" title="Bảng khung hình gốc trang ${i + 1} (bấm để phóng to)" onclick="api('open_path',{path:${esc(JSON.stringify(sb))}})">`).join('')}</div>` : ''}</div>` : '';
  $('#tab').innerHTML = `${spyCard}<div class="card">${projectForm(p)}<div style="margin-top:10px"><button id="saveP">Lưu thông tin</button></div></div>
  <div class="card"><div class="section-head"><div class="grow"><h3>Hồ sơ sản xuất</h3><div class="muted">Nhân vật, bối cảnh, tóm tắt tập (JSON). Có thể tự sửa.</div></div>
    <button class="auto primary" id="genBible">${ic('spark')}Muse tạo hồ sơ</button><button class="auto" id="saveBible">Lưu hồ sơ</button></div>
  ${(b.characters || []).length ? `<div class="sub-h">${ic('users')}Nhân vật (${b.characters.length})</div><div class="bible-grid">${b.characters.map(c => `<div class="bcard">
      <div class="bcard-h"><b>${esc(c.name)}</b><span class="chip">${esc(c.key)}</span></div>
      <div class="muted">${esc(c.gender)} · ${esc(c.age)} tuổi${c.role ? ' · ' + esc(c.role) : ''}</div>
      ${c.look ? `<div class="kv"><span>Ngoại hình</span>${esc(c.look)}</div>` : ''}${c.outfit ? `<div class="kv"><span>Trang phục</span>${esc(c.outfit)}</div>` : ''}${c.voice ? `<div class="kv"><span>Giọng</span>${esc(c.voice)}</div>` : ''}</div>`).join('')}</div>`
    : empty('users', 'Chưa có hồ sơ nhân vật', 'Bấm "Muse tạo hồ sơ" để Muse lập nhân vật và bối cảnh từ ý tưởng phim.')}
  ${(b.locations || []).length ? `<div class="sub-h">${ic('img')}Bối cảnh (${b.locations.length})</div><div class="bible-grid">${b.locations.map(l => `<div class="bcard">
      <div class="bcard-h"><b>${esc(l.name)}</b><span class="chip">${esc(l.key)}</span></div><div class="muted">${esc(l.desc)}</div></div>`).join('')}</div>` : ''}
  <details class="json-box"><summary>Sửa trực tiếp JSON hồ sơ</summary><textarea id="bibleJson" style="min-height:260px">${esc(JSON.stringify(b, null, 2))}</textarea></details></div>`;
  $('#pRatio').value = p.ratio;
  $('#saveP').onclick = async () => { await api('update_project', {id: p.id, title: $('#pTitle').value, genre: $('#pGenre').value, idea: $('#pIdea').value, ratio: $('#pRatio').value, minutes: +$('#pMin').value, clip_seconds: +$('#pClip').value}); toast('Đã lưu'); render(); };
  $('#genBible').onclick = async () => { await api('request_bible', {pid: p.id}); toast('Muse đang tạo hồ sơ…'); };
  $('#saveBible').onclick = async () => {
    let data; try { data = JSON.parse($('#bibleJson').value); } catch (e) { return toast('JSON không hợp lệ: ' + e.message, true); }
    await api('save_bible', {id: p.id, bible: data}); toast('Đã lưu hồ sơ'); render();
  };
  if (spy) {
    $('#spyUseRef').onchange = async e => { await api('set_spy_use_ref_frames', {id: p.id, enabled: e.target.checked}); toast(e.target.checked ? 'Đã bật bám sát khung hình gốc' : 'Đã tắt bám sát khung hình gốc'); };
    $('#reSpyTr').onclick = async () => {
      const b = $('#reSpyTr'); b.disabled = true; b.textContent = 'Đang bóc thoại gốc (Whisper)…';
      try {
        const res = await api('retranscribe_spy', {id: p.id});
        if (res.ok) { $('#spyTrBox').value = res.formatted || ''; toast(`Đã xuất ${(res.segments || []).length} câu thoại nguyên văn từ video gốc`); }
        else toast(res.error || 'Chưa bóc được thoại', true);
      } finally { b.disabled = false; b.innerHTML = `${ic('spark')}Xuất thoại gốc (Whisper)`; }
    };
    $('#saveSpyTr').onclick = async () => { await api('save_spy_transcript', {id: p.id, transcript: $('#spyTrBox').value}); toast('Đã lưu kịch bản thoại gốc'); };
    $('#reSpyBible').onclick = async () => { await api('request_spy_bible', {id: p.id}); toast('Đã gửi Muse phân tích lại hồ sơ từ video mẫu'); };
    $('#reSpyScript').onclick = async () => { await api('request_spy_script', {id: state.episodeId}); toast('Đã gửi Muse copy lại kịch bản & lời thoại từ video mẫu'); };
  }
};

function thumb(asset, label, wide, extra = '') {
  const media = !asset ? `<div class="missing">chưa có</div>` : asset.path.toLowerCase().endsWith('.mp4')
    ? `<video src="${fileUrl(asset.path)}" controls preload="metadata"></video>`
    : `<img src="${fileUrl(asset.path)}" onclick="api('open_path',{path:${esc(JSON.stringify(asset.path))}})">`;
  return `<div class="thumb ${wide ? 'wide' : ''}">${media}<div class="cap"><span>${esc(label)}</span>${extra}</div></div>`;
}
const latest = (assets, kind, key) => assets.filter(a => a.kind === kind && a.key === key).pop();

let dnaTimer = null, shotTimer = null;
function regenModal(title, hint, onOk) {
  modal(`<h3 style="margin-top:0">${title}</h3>
    <label>Muốn chỉnh gì? (không bắt buộc, ví dụ: "${hint}")</label>
    <textarea id="regenNote" style="min-height:80px"></textarea>
    <div class="row" style="margin-top:10px"><button class="primary auto" id="regenOk">Tạo lại</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
  $('#regenOk').onclick = async () => { await onOk($('#regenNote').value); closeModal(); render(); };
}
const isBusy = t => t && ['queued', 'running'].includes(t.status);
function versionStrip(versions, video) {
  if (versions.length < 2) return '';
  return `<div class="muted" style="margin-top:6px">Các bản đã tạo (bấm để dùng lại):</div><div class="dna-versions">${versions.map((v, i) =>
    video ? `<video src="${fileUrl(v.path)}#t=1" preload="metadata" muted class="${i === 0 ? 'cur' : ''}" title="${i === 0 ? 'Đang dùng' : 'Dùng bản này'}" data-use="${v.id}"></video>`
      : `<img src="${fileUrl(v.path)}" class="${i === 0 ? 'cur' : ''}" title="${i === 0 ? 'Đang dùng' : 'Dùng bản này'}" data-use="${v.id}">`).join('')}</div>`;
}
function bindVersions() {
  document.querySelectorAll('[data-use]').forEach(el => el.onclick = async () => {
    if (el.classList.contains('cur')) return;
    await api('use_version', {asset_id: +el.dataset.use}); toast('Đã đổi sang bản đã chọn'); render();
  });
}
TABS.dna = async p => {
  clearTimeout(dnaTimer);
  const chars = await api('characters', {pid: p.id});
  if (!chars.length) { $('#tab').innerHTML = '<div class="card muted">Hãy tạo hồ sơ nhân vật ở tab "Hồ sơ nhân vật & bối cảnh" trước.</div>'; return; }
  const busy = c => c.task && ['queued', 'running'].includes(c.task.status);
  $('#tab').innerHTML = `<div class="card"><div class="section-head"><div class="grow"><h3>DNA nhân vật</h3>
    <div class="muted">Character sheet Muse tạo cho từng nhân vật: dùng làm ảnh tham chiếu cho mọi keyframe và video. Chưa ưng thì bấm "Tạo lại".
    Sau khi đổi DNA, nên tạo lại keyframe/video các cảnh có nhân vật đó.</div></div>
    <button class="auto primary" id="qDna">${ic('spark')}Tạo Hình Nhân vật</button><button class="auto" id="qDnaAll">${ic('redo')}Tạo lại tất cả</button></div></div>
  <div class="dna-grid">${chars.map(c => `<div class="card dna-card">
    <div class="dna-sheet">${c.current ? `<img src="${fileUrl(c.current.path)}" title="Bấm để mở ảnh gốc" onclick="api('open_path',{path:${esc(JSON.stringify(c.current.path))}})">`
      : `<div class="missing">${busy(c) ? 'Muse đang tạo…' : 'Chưa có character sheet'}</div>`}
      ${busy(c) && c.current ? '<div class="dna-busy">Muse đang tạo bản mới…</div>' : ''}</div>
    <div class="row" style="margin-top:8px"><div><b class="dna-name">${esc(c.name)}</b> <span class="muted">${esc(c.key)} · ${esc(c.gender)} · ${esc(c.age)} tuổi</span></div>
      ${c.task ? `<span class="auto">${st(c.task.status)}</span>` : ''}</div>
    <div class="muted dna-desc">${esc(c.look)}${c.outfit ? ' · Trang phục: ' + esc(c.outfit) : ''}</div>
    ${c.task && c.task.status === 'failed' ? `<div class="warn">${esc(c.task.message)}</div>` : ''}
    <div class="row" style="margin-top:8px">
      <button class="primary auto" data-regen="${esc(c.key)}" ${busy(c) ? 'disabled' : ''}>${ic('redo')}Tạo lại</button>
      <button class="auto" onclick="manualUpload(${p.id},'dna','${esc(c.key)}',null)">Thay bằng ảnh có sẵn</button></div>
    ${versionStrip(c.versions)}
  </div>`).join('')}</div>`;
  const q = all => async () => { const n = await api('queue_dna', {pid: p.id, only_missing: !all}); await api('start_workers'); toast(`Đã thêm ${n} tác vụ`); render(); };
  $('#qDna').onclick = q(false); $('#qDnaAll').onclick = q(true);
  document.querySelectorAll('[data-regen]').forEach(b => b.onclick = () => {
    const c = chars.find(x => x.key === b.dataset.regen);
    regenModal(`Tạo lại DNA: ${esc(c.name)}`, 'tóc ngắn hơn, mặt gầy hơn, áo màu nâu', async note => {
      await api('regen_dna', {pid: p.id, key: c.key, note}); toast(`Đang tạo lại ${c.name}`);
    });
  });
  bindVersions();
  const dnaSig = JSON.stringify(chars);
  const dnaTick = async () => {
    if (!(state.view === 'projects' && state.tab === 'dna' && state.projectId === p.id)) return;
    if (userBusy()) { dnaTimer = setTimeout(dnaTick, 3000); return; }
    try {
      const fresh = await api('characters', {pid: p.id});
      if (JSON.stringify(fresh) !== dnaSig) { state.fileVer = Date.now(); render(); return; }
      if (fresh.some(busy)) dnaTimer = setTimeout(dnaTick, 5000);
    } catch (e) { dnaTimer = setTimeout(dnaTick, 5000); }
  };
  if (chars.some(busy)) dnaTimer = setTimeout(dnaTick, 5000);
};

let locTimer = null;
TABS.images = async p => {
  clearTimeout(locTimer);
  const locs = await api('locations', {pid: p.id}), wide = p.ratio === '16:9';
  if (!locs.length) { $('#tab').innerHTML = '<div class="card muted">Hãy tạo hồ sơ bối cảnh ở tab "Hồ sơ nhân vật & bối cảnh" trước.</div>'; return; }
  $('#tab').innerHTML = `<div class="card"><div class="section-head"><div class="grow"><h3>Bối cảnh</h3>
    <div class="muted">Ảnh bối cảnh Muse tạo, dùng làm tham chiếu cho keyframe. Chưa ưng thì bấm "Tạo lại". Sau khi đổi bối cảnh, nên tạo lại keyframe/video các cảnh dùng bối cảnh đó.</div></div>
    <button class="auto primary" id="qLoc">${ic('spark')}Tạo ảnh còn thiếu</button><button class="auto" id="qLocAll">${ic('redo')}Tạo lại tất cả</button></div></div>
  <div class="dna-grid">${locs.map(l => `<div class="card dna-card">
    <div class="shot-media ${wide ? 'wide' : ''}">${l.current ? `<img src="${fileUrl(l.current.path)}" title="Bấm để mở ảnh gốc" onclick="api('open_path',{path:${esc(JSON.stringify(l.current.path))}})">`
      : `<div class="missing">${isBusy(l.task) ? 'Muse đang tạo…' : 'Chưa có ảnh bối cảnh'}</div>`}
      ${isBusy(l.task) && l.current ? '<div class="dna-busy">Muse đang tạo bản mới…</div>' : ''}</div>
    <div class="row" style="margin-top:8px"><div><b class="dna-name">${esc(l.name)}</b> <span class="muted">${esc(l.key)}</span></div>
      ${l.task ? `<span class="auto">${st(l.task.status)}</span>` : ''}</div>
    <div class="muted dna-desc">${esc(l.desc)}</div>
    ${l.task && l.task.status === 'failed' ? `<div class="warn">${esc(l.task.message)}</div>` : ''}
    <div class="row" style="margin-top:8px">
      <button class="primary auto" data-regen="${esc(l.key)}" ${isBusy(l.task) ? 'disabled' : ''}>${ic('redo')}Tạo lại</button>
      <button class="auto" onclick="manualUpload(${p.id},'location','${esc(l.key)}',null)">Thay bằng ảnh có sẵn</button></div>
    ${versionStrip(l.versions)}
  </div>`).join('')}</div>`;
  const q = all => async () => { const n = await api('queue_locations', {pid: p.id, only_missing: !all}); await api('start_workers'); toast(`Đã thêm ${n} tác vụ`); render(); };
  $('#qLoc').onclick = q(false); $('#qLocAll').onclick = q(true);
  document.querySelectorAll('[data-regen]').forEach(b => b.onclick = () => {
    const l = locs.find(x => x.key === b.dataset.regen);
    regenModal(`Tạo lại bối cảnh: ${esc(l.name)}`, 'bếp rộng hơn, ánh đèn vàng ấm, có cửa sổ nhìn ra sân', async note => {
      await api('regen_location', {pid: p.id, key: l.key, note}); toast(`Đang tạo lại ${l.name}`);
    });
  });
  bindVersions();
  const locSig = JSON.stringify(locs);
  const locTick = async () => {
    if (!(state.view === 'projects' && state.tab === 'images' && state.projectId === p.id)) return;
    if (userBusy()) { locTimer = setTimeout(locTick, 3000); return; }
    try {
      const fresh = await api('locations', {pid: p.id});
      if (JSON.stringify(fresh) !== locSig) { state.fileVer = Date.now(); render(); return; }
      if (fresh.some(l => isBusy(l.task))) locTimer = setTimeout(locTick, 5000);
    } catch (e) { locTimer = setTimeout(locTick, 5000); }
  };
  if (locs.some(l => isBusy(l.task))) locTimer = setTimeout(locTick, 5000);
};

window.manualUpload = async (pid, kind, key, eid) => {
  const path = prompt('Đường dẫn file trên máy (ví dụ C:\\Anh\\lan.png):');
  if (path) { await api('upload_asset', {project_id: pid, kind, key, path: path.replace(/^"|"$/g, ''), episode_id: eid}); render(); }
};

function sceneHtml(s) {
  const row = (k, v) => v ? `<div class="sc-row"><span class="sc-k">${k}</span><span>${v}</span></div>` : '';
  return `<div class="scene"><div class="section-head"><b>SCENE ${String(s.no).padStart(2, '0')}</b>${s.timecode ? `<span class="chip">${esc(s.timecode)}</span>` : ''}${s.mode ? `<span class="chip accent">${esc(s.mode)}</span>` : ''}</div>
    ${row('Nhân vật', esc((s.characters || []).join(', ')))}${row('Bối cảnh', esc(s.location))}${row('Thời điểm', esc(s.daytime))}
    ${row('Góc máy', esc(s.camera))}${row('Hành động & Biểu cảm', esc(s.action))}${row('Cảm xúc', esc(s.emotion))}
    ${(s.dialogue || []).map((d, i) => row(`Thoại ${i + 1}${d.start != null ? ` (${d.start}s-${d.end}s)` : ''}`, `<b>${esc(d.speaker)}</b>${d.direction ? ` <i class="muted">(${esc(d.direction)})</i>` : ''}: “${esc(d.text)}” <span class="muted">· phân đoạn ${d.half}</span>`)).join('')}
    ${row('Nối cảnh', esc(s.transition))}</div>`;
}
TABS.script = async p => {
  if (!state.episodeId) return $('#tab').innerHTML = '<div class="muted">Chưa có tập.</div>';
  const e = await api('episode', {id: state.episodeId});
  $('#tab').innerHTML = `<div class="card"><div class="section-head"><div class="grow"><h3>Tập ${e.number}: ${esc(e.title)}</h3>
    <div class="muted">${esc((e.outputs || {}).summary || '')}</div></div>
    <button class="auto primary" id="genScript">${ic('spark')}Muse viết kịch bản</button>
    <button class="auto" id="approve">${e.approved ? 'Bỏ duyệt' : '✔ Duyệt kịch bản'}</button></div>
    <label>Dán kịch bản có sẵn (SCENE 01..N, hội thoại "Tên: lời thoại", hoặc nội dung file .srt)</label>
    <textarea id="scriptText" style="min-height:200px">${esc(e.script_text)}</textarea>
    <div style="margin-top:8px"><button id="importScript">Đọc kịch bản</button>
    <input type="file" id="srtFile" accept=".srt,.txt" style="width:auto;display:inline-block"></div></div>
  ${(e.outputs || {}).outline ? `<details class="card"><summary style="cursor:pointer"><b>Dàn ý do Muse lập</b> <span class="muted">(bấm để xem)</span></summary><div style="white-space:pre-wrap;margin-top:8px;font-size:13px">${esc(e.outputs.outline)}</div></details>` : ''}
  <div class="card"><h3 style="margin-top:0">${e.scenes.length} cảnh ${e.approved ? '<span class="st done">Đã duyệt</span>' : ''}</h3>${e.scenes.map(sceneHtml).join('')}</div>`;
  $('#genScript').onclick = async () => { await api('request_script', {eid: e.id}); toast('Đã gửi Muse, đang chạy…'); };
  $('#approve').onclick = async () => { await api('approve', {eid: e.id, value: !e.approved}); render(); };
  $('#importScript').onclick = async () => { const s = await api('import_script', {eid: e.id, text: $('#scriptText').value}); toast(`Đọc được ${s.length} cảnh`); render(); };
  $('#srtFile').onchange = async ev => { const f = ev.target.files[0]; if (f) $('#scriptText').value = await f.text(); };
};

TABS.shots = async p => {
  clearTimeout(shotTimer);
  if (!state.episodeId) return;
  const eid = state.episodeId;
  const [e, list, removed] = await Promise.all([
    api('episode', {id: eid}), api('shots', {eid}), api('removed_shots', {eid}),
  ]);
  const wide = p.ratio === '16:9';
  const mr = e.missing_refs || {locations: [], characters: []};
  const fixRows = [
    ...mr.locations.map((m, i) => `<div class="fix-row"><span>Bối cảnh <b>"${esc(m.name)}"</b> <span class="muted">(SCENE ${m.scenes.map(n => String(n).padStart(2, '0')).join(', ')})</span></span>
      <select data-fixsel="L${i}"><option value="">— Gán vào bối cảnh có sẵn —</option>${(p.bible.locations || []).map(l => `<option value="${esc(l.key)}">${esc(l.name)}</option>`).join('')}</select>
      <button class="sm primary" data-fix="location|${i}|map">Gán</button><button class="sm" data-fix="location|${i}|new">+ Thêm bối cảnh mới & tạo ảnh</button></div>`),
    ...mr.characters.map((m, i) => `<div class="fix-row"><span>Nhân vật <b>"${esc(m.name)}"</b> <span class="muted">(SCENE ${m.scenes.map(n => String(n).padStart(2, '0')).join(', ')})</span></span>
      <select data-fixsel="C${i}"><option value="">— Gán vào nhân vật có sẵn —</option>${(p.bible.characters || []).map(c => `<option value="${esc(c.key)}">${esc(c.name)}</option>`).join('')}</select>
      <button class="sm primary" data-fix="character|${i}|map">Gán</button><button class="sm danger" data-fix="character|${i}|remove">Bỏ khỏi cảnh</button></div>`)].join('');
  const pf = e.preflight.length ? `<div class="warn"><b>Kiểm tra trước khi quay — chưa đạt:</b>\n${e.preflight.map(esc).join('\n')}${fixRows ? `<div class="fix-box">${fixRows}</div>` : ''}</div>` : `<div class="ok">Kiểm tra trước khi quay: đạt ✔</div>`;
  const panel = (sh, kind) => {
    const x = sh[kind], cur = x.current, busy = isBusy(x.task), video = kind === 'video';
    const media = cur ? (video ? `<video src="${fileUrl(cur.path)}" controls preload="metadata"></video>`
        : `<img src="${fileUrl(cur.path)}" title="Bấm để mở ảnh gốc" onclick="api('open_path',{path:${esc(JSON.stringify(cur.path))}})">`)
      : `<div class="missing">${busy ? 'Muse đang tạo…' : 'chưa có'}</div>`;
    return `<div class="shot-panel"><div class="row"><b>${video ? `Video ${p.clip_seconds || 10} giây` : 'Keyframe'}</b>${x.task && x.task.status !== 'done' ? `<span class="auto">${st(x.task.status)}</span>` : ''}</div>
      <div class="shot-media ${wide ? 'wide' : ''}">${media}${!video && cur && cur.meta && cur.meta.qc ? `<span class="st qc-badge ${cur.meta.qc.score >= 7 ? 'done' : 'failed'}" title="${esc(cur.meta.qc.issues || 'Khớp DNA')}">DNA ${cur.meta.qc.score}/10</span>` : ''}${busy && cur ? '<div class="dna-busy">Muse đang tạo bản mới…</div>' : ''}</div>
      ${video && sh.video_stale ? '<div class="warn" style="padding:6px;margin-top:6px">Keyframe đã đổi sau khi quay video này, nên quay lại.</div>' : ''}
      ${x.task && x.task.status === 'failed' ? `<div class="warn" style="padding:6px;margin-top:6px">${esc(x.task.message)}</div>` : ''}
      <div class="row" style="margin-top:6px"><button class="primary auto sm" data-regen="${kind}|${sh.key}" ${busy || (video && !sh.keyframe.current) ? 'disabled' : ''}>${ic('redo')}Tạo lại</button>
        <button class="auto sm" onclick="manualUpload(${p.id},'${kind}','${sh.key}',${eid})">Thay</button></div>
      ${versionStrip(x.versions, video)}</div>`;
  };
  const btns = (regen, save) => `<div class="row col-btns"><button class="sm" ${regen}>${ic('redo')}Tạo lại</button><button class="sm" data-edit>Sửa</button><button class="sm primary" ${save} disabled>Lưu</button></div>`;
  const sceneCol = sh => {
    const t = sh.scene_task, busy = isBusy(t);
    return `<div class="shot-col shot-info"><div class="col-head"><b class="dna-name">SCENE ${String(sh.scene).padStart(2, '0')} · phân đoạn ${sh.half}</b><span class="tag" style="margin-left:6px">${sh.clip_seconds || 5}s</span>${t ? `<span class="auto">${st(t.status)}</span>` : ''}<button class="sm danger" style="margin-left:auto" data-shotdel="${esc(sh.key)}">Xoá</button></div>
      <div class="muted">${esc(sh.key)} · ${esc(sh.camera)}</div>
      <div class="sc-view col-box">
        <div class="muted dna-desc">${esc(sh.location)}${sh.characters.length ? ' · ' + sh.characters.map(esc).join(', ') : ''}</div>
        ${sh.spy_frame ? `<div style="margin:6px 0"><img src="${fileUrl(sh.spy_frame)}" style="max-width:120px;max-height:140px;border-radius:6px;cursor:pointer;border:1px solid var(--border)" title="Khung gốc từ video mẫu (bấm để phóng to)" onclick="api('open_path',{path:${esc(JSON.stringify(sh.spy_frame))}})"><div class="muted" style="font-size:11px">Khung gốc video mẫu</div></div>` : ''}
        <div class="dna-desc">${esc(sh.acting || sh.action)}</div>
        ${sh.dialogue.length ? sh.dialogue.map(d => `<div class="dna-desc"><b>${esc(d.speaker)}:</b> “${esc(d.text)}”</div>`).join('') : '<div class="muted dna-desc">Không có thoại</div>'}
        ${sh.sfx ? `<div class="dna-desc"><span class="muted">Âm thanh:</span> ${esc(sh.sfx)}</div>` : ''}
        ${sh.dialogue.length && !sh.speaker ? '<div class="warn" style="padding:6px;margin-top:6px">Phân đoạn này có nhiều người nói, dễ bị nhầm thoại. Nên sửa để mỗi phân đoạn chỉ một người nói.</div>' : ''}
        ${busy ? '<div class="warn" style="padding:6px;margin-top:6px">Muse đang viết lại cảnh…</div>' : ''}
        ${t && t.status === 'failed' ? `<div class="warn" style="padding:6px;margin-top:6px">${esc(t.message)}</div>` : ''}</div>
      <textarea class="col-text sc-text" spellcheck="false" readonly hidden>${esc(sh.shot_text || sh.scene_text)}</textarea>
      ${btns(`data-scregen="${sh.scene}" ${busy ? 'disabled' : ''}`, `data-scsave="${sh.scene}|${sh.half}"`)}</div>`;
  };
  const removedLine = removed.length ? `<div class="muted" style="margin:0 0 10px">Đã xoá: ${removed.map(key =>
    `<span>${esc(key)} <button class="sm" data-shotrestore="${esc(key)}">Khôi phục</button></span>`).join(' · ')}</div>` : '';
  $('#tab').innerHTML = `${pf}${removedLine}
  <div class="card"><div class="section-head">
    <button class="auto primary" id="qKf">${ic('spark')}Tạo keyframe chính</button><button class="auto" id="qKfAll">${ic('redo')}Tạo lại tất cả keyframe</button>
    <button class="auto primary" id="qVid">${ic('film')}Tạo video</button><button class="auto" id="qVidAll">${ic('redo')}Tạo lại tất cả video</button><button class="auto" id="qVidForce">Quay bỏ qua kiểm tra</button></div></div>
  ${list.map(sh => `<div class="card shot-card${wide ? ' wide' : ''}" data-key="${sh.key}">${sceneCol(sh)}${panel(sh, 'keyframe')}${panel(sh, 'video')}</div>`).join('') || '<div class="card muted">Tập chưa có kịch bản.</div>'}`;
  const add = async (fn, args, emptyMessage = 'Không có tác vụ cần tạo lại') => {
    const n = await api(fn, args);
    if (n) await api('start_workers');
    toast(n ? `Đã thêm ${n} tác vụ` : emptyMessage);
    render();
  };
  $('#qKf').onclick = () => add('queue_keyframes', {eid}, 'Tất cả keyframe đã đạt, không cần tạo lại');
  $('#qKfAll').onclick = () => confirm('Tạo lại toàn bộ keyframe của tập?') && add('queue_keyframes', {eid, only_missing: false});
  $('#qVid').onclick = () => add('queue_videos', {eid}, 'Tất cả video đã đạt, không cần tạo lại');
  $('#qVidAll').onclick = () => confirm(`Tạo lại toàn bộ ${list.length} video của tập? Việc này tốn ${list.length} lượt Muse.`) && add('queue_videos', {eid, only_missing: false});
  $('#qVidForce').onclick = () => confirm('Quay dù chưa đủ ảnh tham chiếu?') && add('queue_videos', {eid, force: true});
  document.querySelectorAll('[data-shotdel]').forEach(b => b.onclick = async () => {
    const key = b.dataset.shotdel;
    if (!confirm(`Xoá phân đoạn ${key} khỏi phim? Ảnh/video vẫn giữ trong Data, có thể khôi phục.`)) return;
    await api('remove_shot', {eid, key});
    toast(`Đã xoá phân đoạn ${key} khỏi phim`);
    render();
  });
  document.querySelectorAll('[data-shotrestore]').forEach(b => b.onclick = async () => {
    const key = b.dataset.shotrestore;
    await api('restore_shot', {eid, key});
    toast(`Đã khôi phục phân đoạn ${key}`);
    render();
  });
  document.querySelectorAll('[data-regen]').forEach(b => b.onclick = async () => {
    const [kind, key] = b.dataset.regen.split('|');
    b.disabled = true;
    try {
      await api('regen_shot', {eid, kind, key});
      toast(`Đang tạo lại ${kind === 'video' ? 'video' : 'keyframe'} ${key} theo Scene mới nhất`);
    } finally { render(); }
  });
  bindVersions();
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
    const col = b.closest('.shot-col'), ta = col.querySelector('.col-text'), view = col.querySelector('.sc-view');
    if (view) { view.hidden = true; ta.hidden = false; }
    ta.readOnly = false; ta.classList.add('editing'); ta.focus();
    col.querySelector('[data-scsave]').disabled = false;
  });
  document.querySelectorAll('.col-text').forEach(t => t.oninput = () => { t.dataset.dirty = '1'; });
  document.querySelectorAll('[data-scsave]').forEach(b => b.onclick = async () => {
    const [no, half] = b.dataset.scsave.split('|').map(Number);
    await api('save_shot_text', {eid, no, half, text: b.closest('.shot-col').querySelector('.sc-text').value});
    toast(`Đã lưu SCENE ${String(no).padStart(2, '0')} · phân đoạn ${half}`); render();
  });
  document.querySelectorAll('[data-scregen]').forEach(b => b.onclick = () => {
    const no = +b.dataset.scregen;
    regenModal(`Muse viết lại SCENE ${String(no).padStart(2, '0')}`, 'thêm tiếng khóc nấc khi bé nói, bà ngoại ôm bé',
      async note => { await api('rewrite_scene', {eid, no, note}); toast(`Muse đang viết lại SCENE ${String(no).padStart(2, '0')}`); });
  });
  const editing = () => [...document.querySelectorAll('.col-text')].some(t => t.dataset.dirty || !t.readOnly || t === document.activeElement);
  const shotSig = JSON.stringify(list);
  const tick = async () => {
    if (!(state.view === 'projects' && state.tab === 'shots' && state.episodeId === eid)) return;
    if (editing() || userBusy()) { shotTimer = setTimeout(tick, 3000); return; }
    try {
      const fresh = await api('shots', {eid});
      if (JSON.stringify(fresh) !== shotSig) { state.fileVer = Date.now(); render(); return; }
      if (fresh.some(sh => isBusy(sh.keyframe.task) || isBusy(sh.video.task) || isBusy(sh.scene_task))) shotTimer = setTimeout(tick, 5000);
    } catch (e) { shotTimer = setTimeout(tick, 5000); }
  };
  if (list.some(sh => isBusy(sh.keyframe.task) || isBusy(sh.video.task) || isBusy(sh.scene_task))) shotTimer = setTimeout(tick, 5000);
  document.querySelectorAll('[data-fix]').forEach(b => b.onclick = async () => {
    const [kind, i, how] = b.dataset.fix.split('|'), m = mr[kind === 'location' ? 'locations' : 'characters'][+i];
    const key = $(`[data-fixsel="${kind === 'location' ? 'L' : 'C'}${i}"]`).value;
    if (how === 'map' && !key) return toast('Hãy chọn mục trong danh sách trước', true);
    if (how === 'remove' && !confirm(`Bỏ "${m.name}" và thoại của họ khỏi các cảnh?`)) return;
    await api('fix_reference', {eid, kind, name: m.name, key: how === 'map' ? key : null, new: how === 'new', remove: how === 'remove'});
    toast(how === 'new' ? 'Đã thêm bối cảnh mới, Muse đang tạo ảnh' : 'Đã sửa'); render();
  });
};

TABS.post = async p => {
  if (!state.episodeId) return;
  const [e, pl] = await Promise.all([api('episode', {id: state.episodeId}), api('get_pipeline_cfg')]), o = e.outputs || {}, pub = o.publish || {};
  const outs = ['9:16', '16:9'].filter(r => o[r] && o[r].video).map(r => `<div class="card"><b>Khung hình ${r}</b>
    <div class="row" style="margin-top:8px;align-items:flex-start;gap:14px">
      <div class="auto" style="width:${r === '9:16' ? 220 : 400}px">
        <video src="${fileUrl(o[r].video)}" controls style="width:100%;border-radius:8px"></video>
      </div>
      <div class="grow">
        <button class="auto primary" onclick="api('reveal_path',{path:${esc(JSON.stringify(o[r].video))}})">Mở thư mục</button>
      </div>
    </div></div>`).join('');
  $('#tab').innerHTML = `<div class="card"><h3 style="margin-top:0">Ghép phim & Phụ đề</h3>
    <div class="row"><label class="auto"><input type="checkbox" id="r916" style="width:auto" ${p.ratio === '9:16' ? 'checked' : ''}> 9:16 (1080×1920 · TikTok/Reels)</label>
    <label class="auto"><input type="checkbox" id="r169" style="width:auto" ${p.ratio === '16:9' ? 'checked' : ''}> 16:9 (1920×1080 · YouTube/Facebook)</label></div>
    <div class="row"><div><label>Hậu kỳ đời thực</label><select id="look">${[['off', 'Tắt (mặc định · sáng sạch như phim truyền hình)'], ['nhe', 'Nhẹ: bớt bóng, bớt rực màu, hạt nhiễu nhẹ'], ['vua', 'Vừa: thêm hạt nhiễu và rung tay nhẹ'], ['manh', 'Mạnh: như quay điện thoại cũ']]
      .map(([v, t]) => `<option value="${v}" ${(pl.real_look || 'off') === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <div class="muted" style="font-size:11.5px;margin-top:3px">Giảm độ bóng kiểu video AI khi ghép phim. Không tốn lượt Muse, clip gốc giữ nguyên.</div></div></div>
    <div class="row" style="margin-top:10px;gap:8px">
      <button class="auto primary" id="assemble">${ic('play')}Ghép phim</button>
      <button class="auto" id="addSubs">Thêm phụ đề</button>
    </div></div>
  ${outs}
  <div class="card"><div class="section-head"><h3 class="grow" style="margin:0">Nội dung đăng bài</h3><button class="auto primary" id="pub">${ic('spark')}Muse viết caption</button></div>
    <label>Tiêu đề thumbnail</label><input value="${esc(pub.thumbnail_title)}" readonly>
    <label>Caption Facebook</label><textarea readonly>${esc(pub.caption)}\n\n${esc((pub.hashtags || []).join(' '))}</textarea>
    ${pub.tiktok_caption ? `<label>Caption TikTok</label><textarea readonly style="min-height:50px">${esc(pub.tiktok_caption)}\n${esc((pub.hashtags || []).join(' '))}</textarea>` : ''}
    ${pub.youtube_title ? `<label>YouTube: tiêu đề & mô tả</label><textarea readonly>${esc(pub.youtube_title)}\n\n${esc(pub.youtube_desc)}\n${esc((pub.hashtags || []).join(' '))}</textarea>` : ''}
    <label>Prompt poster công chiếu (4:5)</label><textarea readonly style="min-height:60px">${esc(pub.poster_prompt)}</textarea>
    ${pub.premiere_caption ? `<label>Caption công chiếu</label><textarea readonly style="min-height:50px">${esc(pub.premiere_caption)}</textarea>` : ''}</div>`;
  $('#assemble').onclick = async () => {
    const ratios = [$('#r916').checked && '9:16', $('#r169').checked && '16:9'].filter(Boolean);
    if (!ratios.length) return toast('Chọn ít nhất một khung hình', true);
    toast('Đang ghép phim, vui lòng chờ...');
    await api('assemble', {id: e.id, ratios, look: $('#look').value, burn_subs: false}); toast('Đã ghép phim xong'); render();
  };
  $('#addSubs').onclick = async () => {
    const ratios = [$('#r916').checked && '9:16', $('#r169').checked && '16:9'].filter(Boolean);
    if (!ratios.length) return toast('Chọn ít nhất một khung hình', true);
    toast('Đang thêm phụ đề vào video, vui lòng chờ...');
    await api('add_subtitles', {id: e.id, ratios}); toast('Đã thêm phụ đề xong'); render();
  };
  $('#pub').onclick = async () => { await api('request_publish', {eid: e.id}); toast('Đã gửi Muse, đang chạy…'); };
};

// ---------------- Ý tưởng ----------------
VIEWS.ideas = async () => {
  const rows = await api('idea_results');
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Ý tưởng phim</h2><div class="sub">Muse gợi ý ý tưởng theo thể loại. Bấm vào một ý tưởng để tạo dự án.</div></div></div><div class="card"><div class="row">
    <div><label>Thể loại</label><input id="iGenre" value="Gia đình, mẹ chồng nàng dâu"></div>
    <div class="auto" style="width:110px"><label>Số ý tưởng</label><input id="iN" type="number" value="5"></div></div>
    <label>Yêu cầu thêm</label><input id="iNote" placeholder="Ví dụ: có twist cuối, bối cảnh miền Tây">
    <div style="margin-top:10px"><button class="primary" id="iGo">Muse sinh ý tưởng</button></div></div>
  ${rows.map(r => `<div class="card"><div class="muted">#${r.id} · ${esc(r.name)} · ${st(r.status)} ${esc(r.message)}</div>
    ${Array.isArray(r.ideas) ? r.ideas.map((it, i) => `<div class="card idea" data-t="${r.id}" data-i="${i}"><b>${esc(it.title)}</b><div>${esc(it.logline)}</div>
    <div class="muted">${it.motif ? `Kho ${esc(it.motif)} · ` : ''}Hook: ${esc(it.hook)} · Twist: ${esc(it.twist)}</div></div>`).join('') : (r.status === 'done' ? `<pre>${esc(r.result)}</pre>` : '')}</div>`).join('')}`;
  $('#iGo').onclick = async () => { await api('request_ideas', {genre: $('#iGenre').value, n: +$('#iN').value, note: $('#iNote').value}); toast('Đã gửi Muse, đang chạy…'); render(); };
  document.querySelectorAll('.idea').forEach(el => el.onclick = () => {
    const it = rows.find(r => r.id === +el.dataset.t).ideas[+el.dataset.i];
    modal(`<h3>Tạo dự án từ ý tưởng</h3>${projectForm({title: it.title, genre: $('#iGenre').value, idea: `${it.logline}\nHook: ${it.hook}\nTwist: ${it.twist}`})}
      <div style="margin-top:10px"><button class="primary" id="btnCreate">Tạo dự án</button> <button onclick="closeModal()">Huỷ</button></div>`);
    $('#btnCreate').onclick = async () => { await createProject(); closeModal(); go('projects'); };
  });
};

// ---------------- Spy video mẫu ----------------
let spyUpload = null;
VIEWS.spy = async () => {
  const list = await api('spy_projects');
  const u = spyUpload;
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Spy video mẫu</h2><div class="sub">Tải video mẫu lên để Muse phân tích và bóc tách hồ sơ nhân vật, bối cảnh, DNA, kịch bản, lời thoại và khung hình sát bản gốc nhất.</div></div></div>
  <div class="card">
    <h3 style="margin-top:0">1. Tải video mẫu lên</h3>
    <div id="spyDrop" style="border:2px dashed var(--border);border-radius:10px;padding:20px;text-align:center;cursor:pointer">
      <input type="file" id="spyFile" accept="video/*,.mp4,.mov,.mkv,.webm" style="display:none">
      <div style="font-weight:600;margin-bottom:4px">${u ? esc(u.name) : 'Bấm để chọn hoặc kéo thả file video mẫu (.mp4, .mov, .mkv, .webm)'}</div>
      <div class="muted" id="spyUpState">${u ? `${u.width}×${u.height} · ${Math.round(u.duration)}s · ${u.ratio} · phát hiện ${u.cuts_count || 0} cảnh cắt gốc (cắt 1 frame/cảnh — Muse tự tính số cảnh & độ dài từng clip)` : 'Video sẽ tự dò toàn bộ cú cắt cảnh gốc, cắt 1 frame/cảnh và gửi Muse phân tích trực tiếp'}</div>
    </div>
    ${u ? `<div class="row" style="margin-top:14px;align-items:flex-start;gap:16px">
      <div class="auto" style="width:${u.ratio === '16:9' ? 320 : 180}px">
        <video src="${fileUrl(u.path)}" controls style="width:100%;border-radius:8px"></video>
      </div>
      <div class="grow">
        <div class="row">
          <div><label>Tên dự án (để trống Muse tự đặt)</label><input id="spyTitle" placeholder="Ví dụ: Bản Làm Lại - Về Ra Mắt Nhà Vợ"></div>
          <div class="auto" style="width:130px"><label>Khung hình</label><select id="spyRatio"><option value="9:16" ${u.ratio === '9:16' ? 'selected' : ''}>9:16</option><option value="16:9" ${u.ratio === '16:9' ? 'selected' : ''}>16:9</option></select></div>
        </div>
        <div class="muted" style="margin-top:8px;font-size:12.5px">Tự động chia toàn bộ cảnh theo video gốc (<b>${u.cuts_count || 0} cảnh cắt</b>, mỗi cảnh 1 frame chi tiết không bỏ sót) + tự bóc lời thoại nguyên văn bằng Whisper offline.</div>
        <label style="margin-top:10px">Thoại nguyên văn video gốc (tự bóc bằng Whisper khi bấm Phân tích và sao chép — có thể dán/sửa sẵn trước)</label>
        <textarea id="spyTranscript" rows="5" placeholder="Để trống: bấm 'Phân tích và sao chép' tool sẽ tự bóc thoại gốc → phân tích hồ sơ & DNA → sao chép kịch bản theo thứ tự…">${esc(u.transcript || '')}</textarea>
        <label>Ghi chú thêm cho Muse (không bắt buộc)</label>
        <input id="spyNote" placeholder="Ví dụ: giữ giọng miền Bắc, nhân vật trẻ trung đúng tuổi bản mẫu">
        <label style="display:flex;align-items:center;gap:8px;margin-top:10px;cursor:pointer">
          <input type="checkbox" id="spyRef" style="width:auto" checked> Bám sát khung hình video mẫu khi tạo DNA, Bối cảnh và Keyframe
        </label>
        <label style="display:flex;align-items:center;gap:8px;margin-top:10px;cursor:pointer">
          <input type="checkbox" id="spyAuto" style="width:auto" checked> Chạy Auto đến khi ra phim hoàn chỉnh (tự tạo DNA, bối cảnh, keyframe, video và ghép phim)
        </label>
        <div class="row" style="margin-top:14px;gap:8px">
          <button class="auto primary" id="spyGo">${ic('eye')}Phân tích và sao chép</button>
          <button class="auto" id="spyClear">Chọn video khác</button>
        </div>
      </div>
    </div>` : ''}
  </div>
  <div class="section-head" style="margin:24px 0 12px"><h3 class="grow" style="margin:0">Dự án đã Spy <span class="muted">(${list.length})</span></h3></div>
  ${list.length ? list.map(p => `<div class="card"><div class="row" style="align-items:flex-start;gap:14px">
    ${p.spy.storyboard ? `<div class="auto" style="width:180px"><img src="${fileUrl(p.spy.storyboard)}" style="width:100%;border-radius:6px;cursor:pointer" onclick="api('open_path',{path:${esc(JSON.stringify(p.spy.storyboard))}})"></div>` : ''}
    <div class="grow">
      <div class="row" style="align-items:center;gap:8px"><b style="font-size:15px">${esc(p.title)}</b><span class="chip accent">${p.ratio}</span><span class="chip">${Math.round(p.spy.duration || 0)}s</span><span class="chip">${p.spy.cuts_count || 0} cảnh gốc</span><span class="chip">clip theo kịch bản</span></div>
      <div class="muted" style="margin:6px 0">Nhân vật: <b>${p.characters_count}</b> · Bối cảnh: <b>${p.locations_count}</b> · Kịch bản: <b>${p.scenes_count}</b> cảnh</div>
      <div class="row" style="gap:10px;margin:6px 0;font-size:12px">
        <span>Bước 1 (Hồ sơ & DNA): ${p.bible_task ? st(p.bible_task.status) : '<span class="muted">chưa chạy</span>'}</span>
        <span>Bước 2 (Kịch bản & Thoại): ${p.script_task ? st(p.script_task.status) : '<span class="muted">chờ bước 1</span>'}</span>
      </div>
      ${(p.bible_task && p.bible_task.status === 'failed') ? `<div class="warn" style="padding:6px;margin-top:6px">${esc(p.bible_task.message)}</div>` : ''}
      ${(p.script_task && p.script_task.status === 'failed') ? `<div class="warn" style="padding:6px;margin-top:6px">${esc(p.script_task.message)}</div>` : ''}
      <div class="row" style="margin-top:10px;gap:8px">
        <button class="auto primary" data-spyopen="${p.id}">Mở dự án</button>
        <button class="auto" data-spyre="${p.id}|bible">${ic('redo')}Spy lại hồ sơ</button>
        ${p.episode_id && p.characters_count ? `<button class="auto" data-spyre="${p.episode_id}|script">${ic('redo')}Spy lại kịch bản</button>` : ''}
      </div>
    </div>
  </div></div>`).join('') : empty('eye', 'Chưa có dự án Spy nào', 'Tải một video mẫu lên phía trên để Muse tự động bóc tách nhân vật, bối cảnh, kịch bản và khung hình.')}`;

  const doUpload = async file => {
    if (!file) return;
    $('#spyUpState').textContent = `Đang tải lên "${file.name}" và đọc thông tin video…`;
    try {
      const r = await fetch('/upload?name=' + encodeURIComponent(file.name), {method: 'POST', headers: {'X-XPV': '1'}, body: file});
      const j = await r.json();
      if (!j.ok) { toast(j.error, true); $('#spyUpState').textContent = j.error; return; }
      spyUpload = j.data;
      toast('Đã tải video mẫu lên');
      render();
    } catch (e) { toast('Lỗi tải video: ' + e.message, true); }
  };
  $('#spyDrop').onclick = () => $('#spyFile').click();
  $('#spyDrop').ondragover = e => { e.preventDefault(); $('#spyDrop').style.borderColor = 'var(--accent)'; };
  $('#spyDrop').ondragleave = () => { $('#spyDrop').style.borderColor = 'var(--border)'; };
  $('#spyDrop').ondrop = e => { e.preventDefault(); $('#spyDrop').style.borderColor = 'var(--border)'; doUpload(e.dataTransfer.files[0]); };
  $('#spyFile').onchange = e => doUpload(e.target.files[0]);
  if (u) {
    $('#spyClear').onclick = () => { spyUpload = null; render(); };
    $('#spyGo').onclick = async () => {
      const b = $('#spyGo'), label = `${ic('eye')}Phân tích và sao chép`;
      b.disabled = true;
      try {
        let transcript = $('#spyTranscript').value.trim();
        if (!transcript) {
          b.textContent = 'Bước 1/3: Đang bóc thoại gốc (Whisper offline)…';
          const tr = await api('transcribe_spy_video', {video_path: u.path});
          if (tr.ok) {
            transcript = u.transcript = tr.formatted || '';
            $('#spyTranscript').value = transcript;
            toast(`Bước 1/3: đã bóc ${(tr.segments || []).length} câu thoại nguyên văn`);
          } else {
            toast((tr.error || 'Chưa bóc được thoại') + ' — vẫn tiếp tục phân tích', true);
          }
        }
        b.textContent = 'Bước 2/3: Đang dò cảnh, trích frame & gửi Muse phân tích…';
        const res = await api('create_spy_project', {
          video_path: u.path, title: $('#spyTitle').value, ratio: $('#spyRatio').value,
          note: $('#spyNote').value, use_ref_frames: $('#spyRef').checked,
          transcript,
        });
        if ($('#spyAuto').checked) await api('start_auto', {eid: res.episode_id});
        spyUpload = null;
        toast(`Đã dò ${res.spy.cuts_count || 0} cảnh gốc & gửi Muse. Phân tích hồ sơ xong sẽ tự sao chép kịch bản (Bước 3/3).`);
        state.projectId = res.project_id; state.episodeId = res.episode_id; state.tab = 'bible';
        render();
      } catch (e) { b.disabled = false; b.innerHTML = label; }
    };
  }
  document.querySelectorAll('[data-spyopen]').forEach(b => b.onclick = () => {
    state.projectId = +b.dataset.spyopen; state.episodeId = null; state.tab = 'bible'; go('projects');
  });
  document.querySelectorAll('[data-spyre]').forEach(b => b.onclick = async () => {
    const [id, kind] = b.dataset.spyre.split('|');
    await api(kind === 'bible' ? 'request_spy_bible' : 'request_spy_script', {id: +id});
    toast(kind === 'bible' ? 'Đã gửi Muse phân tích lại hồ sơ' : 'Đã gửi Muse copy lại kịch bản & lời thoại');
    render();
  });
};

// ---------------- Hàng đợi ----------------
VIEWS.queue = async () => {
  const all = await api('tasks');
  const f = state.qFilter || 'all', cnt = s => all.filter(t => s === 'all' || t.status === s).length;
  const rows = all.filter(t => f === 'all' || t.status === f);
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Hàng đợi tác vụ</h2><div class="sub">Mọi lượt tạo chữ, ảnh, video gửi tới Muse. Lỗi sẽ tự thử lại.</div></div>
    <button class="auto" id="retryFailed" ${cnt('failed') ? '' : 'disabled'}>${ic('redo')}Thử lại tất cả lỗi</button><button class="auto ghost" id="clear">Xoá tác vụ đã xong</button></div>
  <div class="filters">${[['all', 'Tất cả'], ['running', 'Đang chạy'], ['queued', 'Chờ'], ['failed', 'Lỗi'], ['done', 'Xong']].map(([k, v]) =>
    `<a data-qf="${k}" class="${f === k ? 'active' : ''} ${k}">${v}<span>${cnt(k)}</span></a>`).join('')}</div>
  <div class="card flush">${rows.length ? `<table><tr><th>#</th><th>Loại</th><th>Mã</th><th>Tên</th><th>Trạng thái</th><th>Tài khoản</th><th>Lần</th><th>Thông báo</th><th></th></tr>
  ${rows.map(t => `<tr><td class="muted">${t.id}</td><td><span class="tag p-${t.purpose}">${PURPOSE[t.purpose] || t.purpose}</span></td><td>${esc(t.key)}</td><td>${esc(t.name)}</td><td>${st(t.status)}</td><td style="font-size:12px">${accLabel(t)}</td>
    <td>${t.attempts}/${t.max_attempts}</td><td class="muted">${esc(t.message)}</td>
    <td>${['failed', 'done', 'cancelled'].includes(t.status) ? `<button class="sm" onclick="api('retry_task',{tid:${t.id}}).then(render)">Chạy lại</button>` : ''}
    ${t.status === 'queued' ? `<button class="sm" onclick="api('cancel_task',{tid:${t.id}}).then(render)">Huỷ</button>` : ''}</td></tr>`).join('')}</table>` : empty('list', 'Không có tác vụ', f === 'all' ? 'Các lượt tạo nội dung bằng Muse sẽ hiện ở đây.' : 'Không có tác vụ ở trạng thái này.')}</div>`;
  document.querySelectorAll('[data-qf]').forEach(a => a.onclick = () => { state.qFilter = a.dataset.qf; render(); });
  $('#clear').onclick = async () => { await api('clear_finished'); render(); };
  $('#retryFailed').onclick = async () => { for (const t of rows.filter(t => t.status === 'failed')) await api('retry_task', {tid: t.id}); render(); };
};

// ---------------- Tài khoản ----------------
const PX_MODES = {private: 'Chỉ proxy riêng còn trống (không dùng proxy chung)', private_shared: 'Proxy riêng, hết thì dùng proxy chung', shared: 'Chia đều proxy chung', none: 'Không gán proxy'};
const pxModeSel = (id, v = 'private_shared') => `<select id="${id}">${Object.entries(PX_MODES).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
VIEWS.accounts = async () => {
  const [rows, pxs] = await Promise.all([api('accounts'), api('list_proxies')]);
  const pxOpts = a => `<option value="">Không dùng proxy</option>` + pxs.map(p => {
    const taken = !p.shared && p.accounts.some(x => x.id !== a.id);
    return `<option value="${p.id}" ${a.proxy_id === p.id ? 'selected' : ''} ${taken ? 'disabled' : ''}>${esc(pxLabel(p))} · ${p.shared ? 'chung' : 'riêng'}${taken ? ' (đã gán)' : ''}${p.status === 'dead' ? ' · chết' : ''}</option>`;
  }).join('');
  const freePriv = pxs.filter(p => !p.shared && !p.accounts.length && p.status !== 'dead').length;
  const noPx = rows.filter(a => !a.proxy_id).length, notReady = rows.filter(a => a.enabled && a.status !== 'ready').length;
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Tài khoản Muse</h2><div class="sub">Tài khoản Meta dùng để tạo nội dung trên Muse. Mỗi tài khoản có hồ sơ Chrome riêng và có thể chạy qua proxy riêng hoặc chung.</div>
      <div class="chips"><span class="chip">${rows.length} tài khoản</span><span class="chip" style="color:#6fdca0">${rows.filter(a => a.status === 'ready').length} sẵn sàng</span><span class="chip">${noPx} chưa có proxy</span><span class="chip">${freePriv} proxy riêng còn trống</span></div></div>
    <button class="auto" id="aBulk">${ic('list')} Nhập hàng loạt…</button>
    <button class="auto" id="aAuto" ${noPx ? '' : 'disabled'}>Tự gán proxy</button>
    <button class="auto primary" id="aLoginAll" ${notReady ? '' : 'disabled'}>Đăng nhập tất cả (${notReady})</button></div>
  <div class="card muted">Bấm "Đăng nhập" để mở Chrome của tài khoản. Nếu đã lưu email và mật khẩu, app tự điền; khi Meta hỏi mã xác minh hoặc captcha, bạn nhập trong cửa sổ đó. Mật khẩu chỉ lưu trên máy này, được mã hoá bằng tài khoản Windows của bạn. Nên gán proxy trước khi đăng nhập lần đầu để tài khoản luôn dùng cùng một IP.</div>
  <div class="card"><div class="row"><div><label>Tên gợi nhớ</label><input id="aName" placeholder="Tài khoản chính"></div>
    <div><label>Email / SĐT (tuỳ chọn)</label><input id="aEmail" autocomplete="off"></div>
    <div><label>Mật khẩu (tuỳ chọn)</label><input id="aPass" type="password" autocomplete="new-password"></div>
    <button class="auto primary" id="aAdd">Thêm tài khoản</button></div></div>
  <div class="card"><table><tr><th>#</th><th>Tên</th><th>Đăng nhập</th><th>Trạng thái</th><th>Đang làm</th><th style="width:300px">Proxy</th><th>Bật</th><th></th></tr>
  ${rows.map(a => `<tr><td>${a.id}</td><td>${esc(a.name)}</td>
    <td>${a.email ? esc(a.email) : '<span class="muted">—</span>'}${a.has_password ? ' <span class="chip accent">đã lưu mật khẩu</span>' : ''}</td><td>${st(a.status)}</td>
    <td style="font-size:12px;max-width:260px">${a.current ? `<span class="st running">#${a.current.id} ${esc(PURPOSE[a.current.purpose] || a.current.purpose)} ${esc(a.current.key || '')}</span><div class="muted">${esc(a.current.project || '')}${a.current.name ? ' · ' + esc(a.current.name) : ''}</div>` : `<span class="muted">Rảnh${a.last_done ? ' · xong việc cuối ' + ago(a.last_done) : ''}</span>`}<div class="muted">${a.done_count} tác vụ đã xong</div></td>
    <td><select data-acc="${a.id}">${pxOpts(a)}</select></td>
    <td><input type="checkbox" ${a.enabled ? 'checked' : ''} onchange="api('update_account',{id:${a.id},enabled:this.checked?1:0})"></td>
    <td style="text-align:right;white-space:nowrap"><button class="sm primary" onclick="api('login_account',{id:${a.id}}).then(()=>toast('Đang mở Chrome${a.has_password ? ', app sẽ tự điền email và mật khẩu' : ', hãy đăng nhập trong cửa sổ đó'}'))">Đăng nhập</button>
    <button class="sm" data-cred="${a.id}">Sửa</button>
    <button class="sm danger" onclick="confirm('Xoá tài khoản?')&&api('delete_account',{id:${a.id}}).then(render)">Xoá</button></td></tr>`).join('')}</table>
  ${rows.length ? '' : `<div class="empty">${ic('users')}<b>Chưa có tài khoản</b><div class="muted">Thêm từng tài khoản ở trên hoặc bấm "Nhập hàng loạt".</div></div>`}</div>`;
  $('#aAdd').onclick = async () => { await api('add_account', {name: $('#aName').value, email: $('#aEmail').value, password: $('#aPass').value}); render(); };
  $('#aBulk').onclick = () => {
    modal(`<h3>Nhập tài khoản hàng loạt</h3><div class="muted">Mỗi dòng một tài khoản, dạng <code>email|mật khẩu</code>; các cột sau mật khẩu (nếu có) được bỏ qua. Dòng trùng email đã có sẽ bị bỏ qua.</div>
      <textarea id="abText" style="min-height:200px;margin-top:8px;font-family:Consolas,monospace" placeholder="ten1@gmail.com|matkhau1&#10;ten2@gmail.com|matkhau2" autocomplete="off" spellcheck="false"></textarea>
      <div class="row"><div><label>Gán proxy cho tài khoản mới</label>${pxModeSel('abMode')}</div></div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="abLogin" checked style="width:auto"> Tự đăng nhập ngay sau khi nhập (tối đa 3 cửa sổ Chrome cùng lúc)</label>
      <div class="muted" style="font-size:12px">Kho hiện có ${freePriv} proxy riêng còn trống và ${pxs.filter(p => p.shared && p.status !== 'dead').length} proxy chung. Proxy đã kiểm tra "Chết" sẽ không được gán.</div>
      <div class="row" style="margin-top:12px"><button class="primary auto" id="abOk">Nhập</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
    $('#abOk').onclick = async () => {
      const r = await api('bulk_add_accounts', {text: $('#abText').value, proxy_mode: $('#abMode').value, login: $('#abLogin').checked});
      closeModal();
      toast(`Đã thêm ${r.added} tài khoản · gán proxy ${r.assigned}` + (r.unassigned ? ` · ${r.unassigned} chưa có proxy (kho không còn proxy phù hợp với cách gán đã chọn)` : '') + (r.login ? `\nĐang mở Chrome đăng nhập ${r.login} tài khoản` : '') + (r.duplicates ? `\nBỏ qua ${r.duplicates} tài khoản trùng` : '')
        + (r.errors.length ? `\nBỏ qua ${r.errors.length} dòng lỗi:\n` + r.errors.slice(0, 5).join('\n') : ''), !!(r.errors.length || r.unassigned));
      render();
    };
  };
  $('#aAuto').onclick = () => {
    modal(`<h3>Tự gán proxy</h3><div class="muted">Gán proxy cho ${noPx} tài khoản chưa có proxy.</div>
      <div class="row" style="margin-top:8px"><div><label>Cách gán</label>${pxModeSel('auMode')}</div></div>
      <div class="row" style="margin-top:12px"><button class="primary auto" id="auOk">Gán</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
    $('#auOk').onclick = async () => { const r = await api('auto_assign_proxies', {mode: $('#auMode').value}); closeModal();
      toast(`Đã gán proxy cho ${r.assigned} tài khoản` + (r.unassigned ? `\n${r.unassigned} tài khoản chưa có proxy vì kho không còn proxy phù hợp` : ''), !!r.unassigned); render(); };
  };
  $('#aLoginAll').onclick = async () => { const n = await api('login_all'); toast(`Đang mở Chrome cho ${n} tài khoản (tối đa 3 cửa sổ cùng lúc)`); };
  document.querySelectorAll('[data-cred]').forEach(b => b.onclick = () => {
    const a = rows.find(x => x.id === +b.dataset.cred);
    modal(`<h3>Sửa tài khoản #${a.id}</h3><div class="row"><div><label>Tên gợi nhớ</label><input id="cName" value="${esc(a.name)}"></div></div>
      <div class="row"><div><label>Email / SĐT</label><input id="cEmail" value="${esc(a.email || '')}" autocomplete="off"></div>
      <div><label>Mật khẩu</label><input id="cPass" type="password" autocomplete="new-password" placeholder="${a.has_password ? '•••••• (để trống = giữ nguyên)' : ''}"></div></div>
      ${a.has_password ? '<label style="display:flex;gap:6px;align-items:center;color:var(--text-2)"><input type="checkbox" id="cClear"> Xoá mật khẩu đã lưu</label>' : ''}
      <div class="row" style="margin-top:12px"><button class="primary auto" id="cOk">Lưu</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
    $('#cOk').onclick = async () => {
      const pw = $('#cClear') && $('#cClear').checked ? '' : ($('#cPass').value || null);
      await api('update_account', {id: a.id, name: $('#cName').value});
      await api('set_account_login', {id: a.id, email: $('#cEmail').value, password: pw});
      closeModal(); toast('Đã lưu'); render();
    };
  });
  document.querySelectorAll('[data-acc]').forEach(sel => sel.onchange = async () => {
    try { await api('assign_proxy', {account_id: +sel.dataset.acc, proxy_id: sel.value ? +sel.value : null}); toast('Đã gán proxy. Áp dụng từ lần mở trình duyệt tiếp theo.'); } finally { render(); }
  });
};

// ---------------- Proxy ----------------
const pxLabel = p => (p.name ? p.name + ' · ' : '') + `${p.scheme}://${p.host}:${p.port}`;
function proxyForm(p = {}) {
  return `<div class="row"><div><label>Tên gợi nhớ</label><input id="pxName" value="${esc(p.name || '')}" placeholder="VD: Proxy VN 1"></div>
    <div class="auto" style="width:130px"><label>Loại</label><select id="pxScheme">${['http', 'https', 'socks5'].map(x => `<option ${p.scheme === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    <div><label>Địa chỉ (host/IP)</label><input id="pxHost" value="${esc(p.host || '')}" placeholder="203.0.113.10"></div>
    <div class="auto" style="width:110px"><label>Cổng</label><input id="pxPort" value="${esc(p.port || '')}" placeholder="8080"></div></div>
  <div class="row"><div><label>Tên đăng nhập (nếu có)</label><input id="pxUser" value="${esc(p.username || '')}" autocomplete="off"></div>
    <div><label>Mật khẩu (nếu có)</label><input id="pxPass" type="password" autocomplete="new-password" placeholder="${p.has_password ? '•••••• (để trống = giữ nguyên)' : ''}"></div>
    <label class="auto" style="display:flex;gap:6px;align-items:center;margin-bottom:9px;color:var(--text-2)"><input type="checkbox" id="pxShared" ${p.shared ? 'checked' : ''}> Dùng chung cho nhiều tài khoản</label></div>`;
}
const pxValues = () => ({name: $('#pxName').value, scheme: $('#pxScheme').value, host: $('#pxHost').value.trim(), port: $('#pxPort').value.trim(),
  username: $('#pxUser').value.trim(), shared: $('#pxShared').checked ? 1 : 0});
VIEWS.proxies = async () => {
  const [pxs, accs] = await Promise.all([api('list_proxies'), api('accounts')]);
  const live = pxs.filter(p => p.status === 'live').length, dead = pxs.filter(p => p.status === 'dead').length;
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Proxy</h2><div class="sub">Mỗi tài khoản Muse có thể chạy qua một proxy riêng hoặc dùng chung một proxy. Kiểm tra proxy trước khi gán.</div>
      <div class="chips"><span class="chip">${pxs.length} proxy</span><span class="chip" style="color:#6fdca0">${live} sống</span><span class="chip" style="color:#ff9090">${dead} chết</span><span class="chip">${accs.filter(a => a.proxy_id).length}/${accs.length} tài khoản đã gán</span></div></div>
    <button class="auto" id="pxCheckAll" ${pxs.length ? '' : 'disabled'}>Kiểm tra tất cả</button></div>
  <div class="card"><h3>Thêm proxy</h3>${proxyForm({scheme: 'http'})}
    <div style="margin-top:12px" class="section-head"><button class="primary auto" id="pxAdd">Thêm proxy</button><button class="auto" id="pxBulk">Thêm nhiều proxy…</button></div></div>
  <div class="card"><table><tr><th>#</th><th>Proxy</th><th>Kiểu</th><th>Trạng thái</th><th>IP ra ngoài</th><th>Vị trí</th><th>Độ trễ</th><th>Tài khoản đang dùng</th><th></th></tr>
  ${pxs.map(p => `<tr><td>${p.id}</td><td><b>${esc(p.name || p.host)}</b><div class="muted">${p.scheme}://${esc(p.host)}:${p.port}${p.username ? ' · có xác thực' : ''}</div></td>
    <td><span class="chip ${p.shared ? 'accent' : ''}">${p.shared ? 'Chung' : 'Riêng'}</span></td>
    <td>${st(p.status)}${p.status === 'dead' ? `<div class="muted" style="max-width:220px">${esc(p.message)}</div>` : ''}</td>
    <td>${esc(p.ip || '—')}</td><td>${esc(p.country || '—')}${p.status === 'live' && p.message ? `<div class="muted">${esc(p.message)}</div>` : ''}</td>
    <td>${p.latency_ms != null ? p.latency_ms + ' ms' : '—'}</td>
    <td>${p.accounts.length ? p.accounts.map(a => `<span class="chip">${esc(a.name)}</span>`).join(' ') : '<span class="muted">Chưa gán</span>'}</td>
    <td style="text-align:right;white-space:nowrap"><button class="sm" data-check="${p.id}">Kiểm tra</button> <button class="sm" data-assign="${p.id}">Gán</button>
      <button class="sm" data-edit="${p.id}">Sửa</button> <button class="sm danger" data-del="${p.id}">Xoá</button></td></tr>`).join('')}</table>
  ${pxs.length ? '' : '<div class="muted" style="padding:10px">Chưa có proxy nào.</div>'}
  ${pxs.some(p => p.scheme === 'socks5' && p.username) ? '<div class="warn" style="margin:12px 0 0">Chrome không hỗ trợ SOCKS5 có tên đăng nhập/mật khẩu. Với loại này hãy dùng HTTP hoặc proxy SOCKS5 xác thực theo IP.</div>' : ''}</div>`;
  $('#pxAdd').onclick = async () => { await api('add_proxy', {...pxValues(), password: $('#pxPass').value}); toast('Đã thêm proxy'); render(); };
  $('#pxBulk').onclick = () => {
    modal(`<h3>Thêm nhiều proxy</h3><div class="muted">Mỗi dòng một proxy, dạng <code>host:port</code>, <code>host:port:user:pass</code>, <code>user:pass@host:port</code> hoặc <code>socks5://user:pass@host:port</code>.</div>
      <textarea id="bulkText" style="min-height:180px;margin-top:8px" placeholder="203.0.113.10:8080:user:pass"></textarea>
      <div class="row"><div class="auto" style="width:140px"><label>Loại mặc định</label><select id="bulkScheme"><option>http</option><option>https</option><option>socks5</option></select></div>
      <label class="auto" style="display:flex;gap:6px;align-items:center;margin-bottom:9px;color:var(--text-2)"><input type="checkbox" id="bulkShared"> Dùng chung</label></div>
      <div class="row" style="margin-top:12px"><button class="primary auto" id="bulkOk">Thêm</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
    $('#bulkOk').onclick = async () => {
      const r = await api('bulk_add_proxies', {text: $('#bulkText').value, scheme: $('#bulkScheme').value, shared: $('#bulkShared').checked ? 1 : 0});
      closeModal(); toast(`Đã thêm ${r.added} proxy` + (r.errors.length ? `\nBỏ qua ${r.errors.length} dòng lỗi:\n` + r.errors.slice(0, 5).join('\n') : ''), !!r.errors.length); render();
    };
  };
  const checkBtns = on => document.querySelectorAll('[data-check],#pxCheckAll').forEach(b => b.disabled = on);
  $('#pxCheckAll').onclick = async () => { checkBtns(true); $('#pxCheckAll').textContent = 'Đang kiểm tra…';
    try { const r = await api('check_all_proxies'); toast(`${r.filter(x => x.status === 'live').length}/${r.length} proxy sống`); } finally { render(); } };
  document.querySelectorAll('[data-check]').forEach(b => b.onclick = async () => { checkBtns(true); b.textContent = 'Đang kiểm tra…';
    try { const r = await api('check_proxy', {id: +b.dataset.check}); toast(r.status === 'live' ? `Proxy sống · IP ${r.ip} · ${r.latency_ms} ms` : 'Proxy không kết nối được: ' + r.message, r.status !== 'live'); } finally { render(); } });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const p = pxs.find(x => x.id === +b.dataset.del);
    if (confirm(`Xoá proxy ${pxLabel(p)}?` + (p.accounts.length ? `\n${p.accounts.length} tài khoản đang dùng sẽ chuyển về không dùng proxy.` : ''))) { await api('delete_proxy', {id: p.id}); render(); } });
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
    const p = pxs.find(x => x.id === +b.dataset.edit);
    modal(`<h3>Sửa proxy #${p.id}</h3>${proxyForm(p)}<div class="row" style="margin-top:14px"><button class="primary auto" id="pxSave">Lưu</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
    $('#pxSave').onclick = async () => { const v = pxValues(); if ($('#pxPass').value) v.password = $('#pxPass').value; await api('update_proxy', {id: p.id, ...v}); closeModal(); toast('Đã lưu'); render(); };
  });
  document.querySelectorAll('[data-assign]').forEach(b => b.onclick = () => {
    const p = pxs.find(x => x.id === +b.dataset.assign);
    modal(`<h3>Gán ${esc(pxLabel(p))}</h3><div class="muted">${p.shared ? 'Proxy chung: chọn được nhiều tài khoản.' : 'Proxy riêng: chỉ chọn được 1 tài khoản.'}</div>
      <div style="margin-top:10px">${accs.map(a => { const other = a.proxy_id && a.proxy_id !== p.id ? pxs.find(x => x.id === a.proxy_id) : null;
        return `<label style="display:flex;gap:8px;align-items:center;color:var(--text);font-size:13.5px"><input type="${p.shared ? 'checkbox' : 'radio'}" name="asg" value="${a.id}" ${a.proxy_id === p.id ? 'checked' : ''}>
        ${esc(a.name)} ${other ? `<span class="muted">(đang dùng ${esc(pxLabel(other))})</span>` : ''}</label>`; }).join('') || '<div class="muted">Chưa có tài khoản Muse.</div>'}</div>
      <div class="row" style="margin-top:14px"><button class="primary auto" id="asgOk">Lưu</button><button class="auto" onclick="closeModal()">Huỷ</button></div>`);
    $('#asgOk').onclick = async () => {
      const chosen = new Set([...document.querySelectorAll('[name=asg]:checked')].map(i => +i.value));
      for (const a of accs) {
        if (chosen.has(a.id) && a.proxy_id !== p.id) await api('assign_proxy', {account_id: a.id, proxy_id: p.id});
        if (!chosen.has(a.id) && a.proxy_id === p.id) await api('assign_proxy', {account_id: a.id, proxy_id: null});
      }
      closeModal(); toast('Đã gán proxy'); render();
    };
  });
};

// ---------------- Data ----------------
const LIB = {dna: 'Nhân vật', location: 'Bối cảnh', keyframe: 'Keyframe', video: 'Video'};
const fmtSize = n => n >= 1073741824 ? (n / 1073741824).toFixed(2) + ' GB' : n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
VIEWS.library = async () => {
  state.libKind = state.libKind || 'dna';
  const [lib, projects] = await Promise.all([api('library', {kind: state.libKind, project_id: state.libProject || null}), api('projects')]);
  const k = state.libKind, wide = r => r === '16:9';
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Data</h2><div class="sub">Toàn bộ ảnh và video Muse đã tạo. Bản có viền vàng là bản đang dùng trong phim.</div></div>
    <div class="auto" style="width:260px"><label style="margin-top:0">Dự án</label><select id="libProj"><option value="">Tất cả dự án</option>${projects.map(p => `<option value="${p.id}" ${+state.libProject === p.id ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}</select></div></div>
  <div class="tabs">${Object.entries(LIB).map(([kk, v]) => `<a data-lib="${kk}" class="${k === kk ? 'active' : ''}">${v} <span class="num" style="width:auto;padding:0 7px;border-radius:9px">${lib.counts[kk] || 0}</span></a>`).join('')}</div>
  ${lib.items.length ? `<div class="lib-grid ${k === 'dna' ? 'lib-dna' : ''}">${lib.items.map((a, i) => `<div class="lib-item ${a.current ? 'cur' : ''}" data-i="${i}">
      <div class="lib-media ${wide(a.ratio) && k !== 'dna' ? 'wide' : ''}">${k === 'video' ? `<video src="${fileUrl(a.path)}" preload="metadata" muted></video><span class="play">▶</span>` : `<img src="${fileUrl(a.path)}" loading="lazy">`}
        ${a.current ? '<span class="lib-badge">Đang dùng</span>' : ''}</div>
      <div class="lib-cap"><b>${esc(a.name || 'Phân đoạn ' + a.key)}</b> <span class="muted">${a.name ? esc(a.key) : ''}${a.episode ? (a.name ? ' · ' : '') + 'Tập ' + a.episode : ''}</span>
        <div class="muted">${esc(a.project || '')} · ${new Date(a.created_at * 1000).toLocaleString('vi-VN', {dateStyle: 'short', timeStyle: 'short'})}</div></div></div>`).join('')}</div>`
    : `<div class="card muted">Chưa có ${LIB[k].toLowerCase()} nào${state.libProject ? ' trong dự án này' : ''}. Ảnh và video sẽ xuất hiện ở đây sau khi Muse tạo xong.</div>`}`;
  document.querySelectorAll('[data-lib]').forEach(a => a.onclick = () => { state.libKind = a.dataset.lib; render(); });
  $('#libProj').onchange = e => { state.libProject = e.target.value; render(); };
  document.querySelectorAll('.lib-item').forEach(el => el.onclick = () => {
    const a = lib.items[+el.dataset.i];
    modal(`<div class="section-head" style="margin-bottom:10px"><div class="grow"><h3 style="margin:0">${esc(a.name || a.key)} <span class="muted">${esc(a.key)}${a.episode ? ' · Tập ' + a.episode : ''}</span></h3>
        <div class="muted">${esc(a.project || '')} · ${LIB[k]} · ${fmtSize(a.size)} ${a.current ? '· <span style="color:var(--accent-2)">đang dùng</span>' : ''}</div></div>
      <button class="auto sm" id="libOpen">Mở file</button><button class="auto sm" id="libReveal">Mở thư mục</button>${a.project_id ? '<button class="auto sm primary" id="libGo">Tới dự án</button>' : ''}</div>
      <div class="lib-view">${k === 'video' ? `<video src="${fileUrl(a.path)}" controls autoplay></video>` : `<img src="${fileUrl(a.path)}">`}</div>
      <div class="muted" style="margin-top:8px;word-break:break-all">${esc(a.path)}</div>`);
    $('#libOpen').onclick = () => api('open_path', {path: a.path});
    $('#libReveal').onclick = () => api('reveal', {path: a.path});
    if ($('#libGo')) $('#libGo').onclick = () => { closeModal(); state.projectId = a.project_id; state.episodeId = a.episode_id || null;
      state.tab = {dna: 'dna', location: 'images', keyframe: 'shots', video: 'shots'}[k]; go('projects'); };
  });
};

// ---------------- Nhật ký ----------------
VIEWS.logs = async () => {
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Nhật ký</h2></div></div><div class="logbox" id="logbox"></div>`;
  drawLogs();
};
function drawLogs() {
  const box = $('#logbox'); if (!box) return;
  box.innerHTML = state.logs.map(l => `<div class="lv-${l.level}">${esc(l.line)}</div>`).join('');
  box.scrollTop = box.scrollHeight;
}

// ---------------- Cài đặt ----------------
const LOOKS = {
  'Mặc định (phim người đóng)': {style: null, video_motion: null, video_rules: null},
  'Phim tài liệu': {style: 'ảnh tĩnh từ phim tài liệu Việt Nam quay bằng máy quay thường, người thật việc thật, da thật có lỗ chân lông và nếp nhăn, không làm mịn da, ánh sáng tự nhiên sẵn có, màu sắc trung tính, hạt nhiễu phim nhẹ, không HDR, không render 3D, không giống ảnh AI, không chữ, không logo, không watermark',
    video_motion: 'máy quay vác vai bám theo nhân vật, rung nhẹ, lấy nét đôi khi trễ một chút',
    video_rules: 'Trông như cảnh quay phim tài liệu thật, không giống video AI: da thật, ánh sáng tự nhiên, màu trung tính, không slow-motion, không hiệu ứng. Diễn xuất tự nhiên, giàu cảm xúc. Khẩu hình khớp lời thoại, giọng đúng giới tính và tuổi nhân vật, âm thanh môi trường thật. Không chữ, không phụ đề, không nhạc nền.'},
  'Điện ảnh': {style: 'phong cách điện ảnh chân thực, người Việt Nam, ánh sáng tự nhiên, độ chi tiết cao, không chữ, không logo, không watermark, không phụ đề trên hình',
    video_motion: 'chuyển động máy nhẹ',
    video_rules: 'Diễn xuất tự nhiên, giàu cảm xúc, nét mặt thay đổi theo lời thoại. Khẩu hình khớp lời thoại, giọng đúng giới tính và tuổi nhân vật. Không chữ, không phụ đề, không nhạc nền.'},
};
const LAYOUTS = {
  'Trang phục 3 góc + mặt 3 góc (6 ô)': '6 khung chia lưới 2 hàng x 3 cột. Hàng trên: 3 ảnh toàn thân chỉ có bộ trang phục mặc trên người vô hình (ghost mannequin, không đầu), chính diện, nghiêng 90 độ, sau lưng. Hàng dưới: 3 ảnh cận đầu và vai mặc đúng bộ trang phục đó, chính diện, nghiêng 3/4, nghiêng 90 độ',
  'Toàn thân + 3 góc mặt': '1 ảnh toàn thân đứng thẳng bên trái, bên phải là 3 ảnh cận mặt góc chính diện, nghiêng 3/4 và nghiêng 90 độ',
  'Toàn thân + 5 góc mặt': '1 ảnh toàn thân đứng thẳng bên trái, bên phải là lưới 5 ảnh cận mặt: chính diện, nghiêng 3/4 trái, nghiêng 3/4 phải, nghiêng 90 độ, nhìn từ trên xuống',
  'Toàn thân 3 góc (turnaround)': '3 ảnh toàn thân xếp hàng ngang: chính diện, nghiêng 90 độ, sau lưng; hàng dưới là 3 ảnh cận mặt chính diện, nghiêng 3/4, nghiêng 90 độ',
  'Chỉ cận mặt 4 góc': 'Lưới 2x2 ảnh cận mặt: chính diện, nghiêng 3/4 trái, nghiêng 3/4 phải, nghiêng 90 độ',
  'Biểu cảm': '1 ảnh toàn thân bên trái, bên phải là 4 ảnh cận mặt chính diện với các biểu cảm: bình thường, vui, buồn, giận',
};
VIEWS.settings = async () => {
  const [sel, info, pc, pl] = await Promise.all([api('get_selectors'), api('info'), api('get_prompt_cfg'), api('get_pipeline_cfg')]);
  const v = pc.values, f = (k, label, hint, rows) => `<label>${label}</label>${rows
    ? `<textarea data-pc="${k}" style="min-height:${rows * 22}px;font-family:inherit;font-size:13px">${esc(v[k])}</textarea>`
    : `<input data-pc="${k}" value="${esc(v[k])}">`}${hint ? `<div class="muted" style="font-size:11.5px;margin-top:3px">${hint}</div>` : ''}`;
  $('#main').innerHTML = `<div class="page-head"><div class="grow"><h2>Cài đặt</h2><div class="sub">Tuỳ chỉnh cách Muse tạo ảnh tham chiếu, bối cảnh, keyframe và video.</div></div></div>
  <div class="card"><div>Thư mục phim xuất: <a href="#" id="openOut">${esc(info.output)}</a></div></div>
  <div class="card"><h3>Kiểm soát chất lượng</h3>
    <label style="display:flex;gap:8px;align-items:center;color:var(--text);font-size:13.5px"><input type="checkbox" data-pl="review_script" ${pl.review_script ? 'checked' : ''}> Muse tự rà soát logic và sửa kịch bản sau khi viết</label>
    <label style="display:flex;gap:8px;align-items:center;color:var(--text);font-size:13.5px"><input type="checkbox" data-pl="qc_keyframe" ${pl.qc_keyframe ? 'checked' : ''}> Muse tự so keyframe với DNA nhân vật, lệch thì tự tạo lại</label>
    <div class="row"><div><label>Điểm DNA tối thiểu (0–10)</label><input type="number" min="0" max="10" data-pln="qc_min" value="${pl.qc_min}"></div>
      <div><label>Số lần tự tạo lại tối đa</label><input type="number" min="0" max="5" data-pln="qc_retries" value="${pl.qc_retries}"></div>
      <button class="auto primary" id="savePl">Lưu</button></div></div>
  <div class="card"><div class="section-head"><div class="grow"><h3>Ảnh tham chiếu nhân vật (character sheet)</h3>
      <div class="muted">Áp dụng cho các lần tạo/tạo lại DNA nhân vật tiếp theo. Ảnh đã tạo không bị đổi.</div></div></div>
    <label>Mẫu bố cục nhanh</label><div class="chips" id="layoutPresets">${Object.keys(LAYOUTS).map(n => `<button class="sm" data-layout="${esc(n)}">${esc(n)}</button>`).join('')}</div>
    ${f('dna_layout', 'Bố cục', 'Mô tả cách sắp xếp các góc nhìn trong ảnh tham chiếu.', 3)}
    <div class="row"><div>${f('dna_background', 'Nền', 'VD: Nền trắng trơn, Nền xám studio')}</div></div>
    ${f('dna_extra', 'Yêu cầu thêm cho ảnh nhân vật', 'VD: biểu cảm trung tính, ánh sáng studio đều, không phụ kiện thừa', 2)}</div>
  <div class="card"><h3>Phong cách & câu lệnh tạo hình</h3>
    <label>Phong cách nhanh</label><div class="chips">${Object.keys(LOOKS).map(n => `<button class="sm" data-look="${esc(n)}">${esc(n)}</button>`).join('')}</div>
    ${f('style', 'Phong cách hình ảnh chung', 'Thêm vào cuối mọi câu lệnh tạo ảnh: nhân vật, bối cảnh, keyframe.', 3)}
    ${f('location_extra', 'Yêu cầu thêm cho bối cảnh', 'VD: góc rộng, có chiều sâu, ánh sáng ban ngày', 2)}
    ${f('keyframe_extra', 'Yêu cầu thêm cho keyframe', 'VD: bố cục theo quy tắc 1/3, nhân vật nhìn vào nhau', 2)}
    <div class="row"><div>${f('video_motion', 'Chuyển động máy của video', 'VD: máy đứng yên, đẩy máy chậm vào')}</div></div>
    ${f('video_palette', 'Bảng màu video (để trống = không áp)', 'VD: Bảng màu mùa đông lạnh giá của New York phủ tuyết, tương phản với ánh sáng ấm áp từ quán cà phê', 2)}
    ${f('video_rules', 'Quy tắc cho video', 'Thêm vào cuối câu lệnh tạo video.', 2)}
    <div class="section-head" style="margin-top:14px"><button class="primary auto" id="savePc">Lưu</button><button class="auto" id="previewPc">Xem trước câu lệnh</button>
      <button class="auto ghost" id="resetPc">Khôi phục mặc định</button></div>
    <div id="pcPreview"></div></div>
  <div class="card"><h3 style="margin-top:0">Bộ chọn giao diện Muse (CSS selector)</h3>
  <div class="muted">Khi Muse đổi giao diện, sửa các bộ chọn này để ứng dụng tìm đúng ô nhập, nút gửi, nút đính kèm.</div>
  ${Object.entries(sel).map(([k, v]) => `<label>${k}</label><input data-k="${k}" value="${esc(v)}">`).join('')}
  <div style="margin-top:10px"><button class="primary" id="saveSel">Lưu</button></div></div>`;
  $('#openOut').onclick = () => { api('open_path', {path: info.output}); return false; };
  const pcVals = () => { const o = {}; document.querySelectorAll('[data-pc]').forEach(i => o[i.dataset.pc] = i.value); return o; };
  document.querySelectorAll('[data-look]').forEach(b => b.onclick = () => { const l = LOOKS[b.dataset.look];
    Object.entries(l).forEach(([k, val]) => { const i = $(`[data-pc="${k}"]`); if (i) i.value = val ?? pc.defaults[k]; }); toast(`Đã chọn phong cách "${b.dataset.look}", bấm Lưu để áp dụng`); });
  document.querySelectorAll('[data-layout]').forEach(b => b.onclick = () => { $('[data-pc="dna_layout"]').value = LAYOUTS[b.dataset.layout]; });
  $('#savePl').onclick = async () => { const o = {}; document.querySelectorAll('[data-pl]').forEach(i => o[i.dataset.pl] = i.checked);
    document.querySelectorAll('[data-pln]').forEach(i => o[i.dataset.pln] = +i.value); await api('set_pipeline_cfg', {values: o}); toast('Đã lưu'); };
  $('#savePc').onclick = async () => { await api('set_prompt_cfg', {values: pcVals()}); toast('Đã lưu. Áp dụng cho các lần tạo tiếp theo.'); };
  $('#resetPc').onclick = () => { if (!confirm('Khôi phục toàn bộ câu lệnh về mặc định?')) return;
    document.querySelectorAll('[data-pc]').forEach(i => i.value = pc.defaults[i.dataset.pc]); toast('Đã điền lại mặc định, bấm Lưu để áp dụng'); };
  $('#previewPc').onclick = async () => { const pv = await api('preview_prompts', {values: pcVals(), ratio: '9:16'});
    $('#pcPreview').innerHTML = `<div class="muted" style="margin-top:14px">Ví dụ với nhân vật mẫu "Lan" (chưa lưu):</div>` + Object.entries({dna: 'Nhân vật', location: 'Bối cảnh', keyframe: 'Keyframe', video: 'Video'})
      .map(([kk, n]) => `<div class="scene"><b>${n}</b><div style="white-space:pre-wrap;font-size:12.5px">${esc(pv[kk])}</div></div>`).join(''); };
  $('#saveSel').onclick = async () => { const v = {}; document.querySelectorAll('[data-k]').forEach(i => v[i.dataset.k] = i.value); await api('set_selectors', {values: v}); toast('Đã lưu'); };
};

// ---------------- Vòng cập nhật ----------------
async function tick() {
  try {
    const [counts, logs, info] = await Promise.all([api('task_counts'), api('logs', {since: state.logSeq}), api('info')]);
    $('#qbadge').textContent = (counts.queued || 0) + (counts.running || 0) || '';
    $('#rundot').classList.toggle('on', !!info.running);
    const busy = (counts.queued || 0) + (counts.running || 0);
    $('#runbar').parentElement.classList.toggle('active', !!info.running && busy > 0);
    const ac = info.accounts || {};
    $('#accDot').className = 'dot ' + (ac.ready ? 'on' : ac.total ? 'warn' : '');
    $('#accState').textContent = !ac.total ? 'Chưa có tài khoản' : ac.ready ? `${ac.ready}/${ac.enabled} tài khoản sẵn sàng` : 'Cần đăng nhập';
    $('#runstate').textContent = info.running ? `Đang chạy · chờ ${counts.queued || 0} · lỗi ${counts.failed || 0}` : `Đang dừng · chờ ${counts.queued || 0}`;
    if (state.autoActive && state.view === 'projects' && state.projectId && state.episodeId
        && Date.now() - state.autoRenderAt >= 5000
        && !document.activeElement.matches('input,textarea,select')) {
      state.autoRenderAt = Date.now();
      await api('auto_status', {eid: state.episodeId});
      render();
    }
    if (logs.length) {
      state.logSeq = logs[logs.length - 1].seq; state.logs.push(...logs); state.logs = state.logs.slice(-1500);
      drawLogs();
      if (logs.some(l => l.level === 'SUCCESS')) state.fileVer = Date.now();
      if ((logs.some(l => l.level === 'SUCCESS') && ['queue', 'projects', 'ideas', 'spy', 'library', 'accounts'].includes(state.view) || logs.some(l => /đã gửi prompt/.test(l.line || '')) && ['queue', 'accounts', 'spy'].includes(state.view)) && !document.activeElement.matches('input,textarea,select') && !userBusy() && !(state.view === 'projects' && state.projectId && ['shots', 'dna', 'images'].includes(state.tab))) render();
    }
  } catch (e) {}
  setTimeout(tick, 2500);
}
api('info').then(i => $('#ver').textContent = 'phiên bản ' + i.version);
render(); tick();
$('#openZalo').onclick = () => { api('open_url', {url: 'https://zalo.me/0961833663'}); return false; };
