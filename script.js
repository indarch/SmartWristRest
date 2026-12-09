/* Wrist Rest dashboard
 *
 * Flow
 *  1. Not Connected -> "Connect to Wrist Rest" opens the COM port (Web Serial) -> Connected
 *  2. Start (Work Mode): sends START, the ESP32 starts counting the fatigue score from 0
 *  3. zone WARNING          -> yellow notification (bottom-right)
 *  4. zone EXCESSIVE_STRAIN -> "It's Time for Break" pop-up (the ESP32 also gives its haptic nudge)
 *  5. Wrist Massage (timer wheel, default 1 min) / Finger Exercise (1 min) -> Start -> Done -> "Your wrist massage is done"
 *     / "Your finger exercise is done" -> score back to 0
 *     X during a break -> "Are you sure you want to end your break?" -> Yes: back to the dashboard, score unchanged / No: back to the break
 *  6. Stop -> total time pop-up -> Back to Dashboard -> first screen (port closed)
 *
 * Serial link (must match the firmware): 115200 baud, 8 data bits, no parity, 1 stop bit, no flow control.
 * ESP32 -> web, one JSON line every 100 ms:
 *   {"left_pressure":..,"right_pressure":..,"zone":"IDLE|NORMAL|WARNING|EXCESSIVE_STRAIN|MASSAGE",
 *    "fatigue_score":0-100,"fatigue_left":..,"fatigue_right":..,"massage_status":"ACTIVE|OFF"}
 * web -> ESP32, one text line per command: see CONFIG.commands.
 *
 * Web Serial only works in Chrome / Edge. Add ?demo to the address to use the built-in simulator
 * (also used automatically in browsers without Web Serial). ?fast = timers 10x faster (testing only).
 *
 * Pop-ups while the user is in another app: the page also sends a system notification (Notification API).
 */
(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const K = FAST ? 0.1 : 1;
  const HAS_SERIAL = 'serial' in navigator;
  const DEMO = params.has('demo') || !HAS_SERIAL;   // simulator instead of real hardware
  const CONFIG = {
    serial: { baudRate: 115200, dataBits: 8, stopBits: 1, parity: 'none', flowControl: 'none' },
    connectTimeoutMs: 6000,         // give up when the port opens but no JSON arrives (ESP32 restarts on connect)
    commands: {                     // text lines sent to the ESP32 (the firmware appends nothing, we add "\n")
      start: 'START', stop: 'STOP', reset: 'RESET_FATIGUE',
      massageStart: 'START_MASSAGE', massageStop: 'STOP_MASSAGE',
      massagePause: 'PAUSE_MASSAGE', massageResume: 'RESUME_MASSAGE',
      massageSetSec: 'SET_MASSAGE_SEC:',   // + seconds, sent right before START_MASSAGE (needs the firmware patch)
      massageCancel: 'CANCEL_MASSAGE',     // leave the massage early: motors off, fatigue score NOT reset (needs the firmware patch)
    },
    hand: { yellow: 75, red: 99.5 },      // per-hand colour from fatigue_left / fatigue_right (firmware: warning 75, excessive 100)
    score: { yellow: 75, red: 100 },      // only used by the simulator / when "zone" is missing
    remindMs: 10 * 60 * 1000 * K,   // break pop-up comes back this long after pressing X (while still red)
    toastMs: 8000,                  // how long the yellow notification stays
    autoRate: 1.8,                  // simulator: score points per second while working
    massageDefaultSeconds: 60,      // the timer wheel starts here
    massageMaxSeconds: 10 * 60,     // longest massage the wheel allows
    exerciseSeconds: Math.round(60 * K), // split into 4 equal steps (15 s each)
    doneOnlyWhenFinished: true,     // false = Done can be pressed at any time
    steps: [
      { art: 'fist',   text: 'Open and close your fist slowly' },
      { art: 'pray',   text: 'Press your palms together' },
      { art: 'rotate', text: 'Rotate your wrists' },
      { art: 'shake',  text: 'Shake your hands loosely' },
    ],
  };

  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const hms = (s) => `${pad(Math.floor(s / 3600))} : ${pad(Math.floor((s % 3600) / 60))} : ${pad(s % 60)}`;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const levelFromScore = (s) => (s >= CONFIG.score.red ? 'red' : s >= CONFIG.score.yellow ? 'yellow' : 'green');
  const levelFromZone = (z) => (z === 'EXCESSIVE_STRAIN' ? 'red' : z === 'WARNING' ? 'yellow' : 'green');
  const handLevel = (f) => (f >= CONFIG.hand.red ? 'red' : f >= CONFIG.hand.yellow ? 'yellow' : 'green');
  const levelNow = () => (S.live && S.zone ? levelFromZone(S.zone) : levelFromScore(S.score)); // firmware zone wins

  const S = {
    connected: false, connecting: false, live: false,
    working: false, workSeconds: 0,
    score: 0, fl: 0, fr: 0, zone: '',
    autoRun: true, yellowShown: false, redShown: false, remindAt: null,
    holdUntil: 0,   // ignore packets for a moment after a command (they still carry the old score)
    rest: null,   // { type, paused, remaining, total, step }
    port: null, reader: null, writer: null, readClosed: null, firstTimer: null,
  };

  const el = {
    connChip: $('connChip'), connectRow: $('connectRow'), connectBtn: $('connectBtn'),
    gauge: $('gauge'), gaugeFill: $('gaugeFill'), scoreNum: $('scoreNum'),
    workChip: $('workChip'), workTimer: $('workTimer'), startStop: $('startStopBtn'),
    massageBtn: $('massageBtn'), exerciseBtn: $('exerciseBtn'),
    connectMsg: $('connectMsg'), toast: $('toast'), brk: $('dlgBreak'), notRest: $('dlgNotRest'), massage: $('dlgMassage'), exercise: $('dlgExercise'), confirm: $('dlgConfirm'), restDone: $('dlgRestDone'), workDone: $('dlgWorkDone'), live: $('live'),
  };

  function setChip(chip, tone, text) {
    chip.dataset.tone = tone;
    chip.querySelector('span').textContent = text;
  }

  /* ---------- Rendering ---------- */
  function render() {
    const showData = S.connected && (S.working || el.workDone.open);   // heatmap readings and the gauge appear after Start
    const level = levelNow();

    setChip(el.connChip, S.connected ? 'green' : 'red', S.connected ? 'Connected' : S.connecting ? 'Connecting…' : 'Not Connected');
    el.connectRow.hidden = S.connected;
    el.connectBtn.disabled = S.connecting;
    el.connectBtn.textContent = S.connecting ? 'Connecting…' : 'Connect to Wrist Rest';

    for (const [side, val] of [['L', S.fl], ['R', S.fr]]) {
      $('panel' + side).dataset.level = showData ? handLevel(val) : (S.connected ? 'ready' : 'idle');
    }

    $('legend').classList.toggle('live', showData);   // highlight the current state under the hands
    document.querySelectorAll('#legend li').forEach((li) => li.classList.toggle('on', showData && li.dataset.lv === level));

    el.gauge.dataset.level = showData ? level : 'idle';
    el.gaugeFill.setAttribute('stroke-dasharray', `${showData ? clamp(S.score, 0, 100) : 0} 100`);
    el.scoreNum.textContent = showData ? Math.round(S.score) : 0;

    setChip(el.workChip, S.working ? (S.rest ? 'yellow' : 'green') : 'red', S.working ? (S.rest ? 'Paused' : 'On') : 'Off');
    el.workTimer.textContent = hms(S.workSeconds);
    el.startStop.disabled = !S.connected;
    el.startStop.textContent = S.working ? 'Stop' : 'Start';
    el.startStop.classList.toggle('stop', S.working);
    el.massageBtn.disabled = !S.connected || !!S.rest;
    el.exerciseBtn.disabled = !S.connected || !!S.rest;
  }

  function announce(msg) { el.live.textContent = ''; setTimeout(() => { el.live.textContent = msg; }, 50); }

  /* ---------- Notifications (visible even when the user is in another app) ---------- */
  const baseTitle = document.title;
  let flashTimer = null;
  function systemNotify(title, body, sticky) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (!document.hidden) return; // the page itself is visible, no need to duplicate
    try {
      const n = new Notification(title, { body, tag: 'wrist-rest', requireInteraction: !!sticky });
      n.onclick = () => { window.focus(); n.close(); };
    } catch (_) { /* some browsers only allow notifications from a service worker */ }
  }
  function flashTitle(text) {
    clearInterval(flashTimer);
    if (!document.hidden) return;
    let on = false;
    flashTimer = setInterval(() => { on = !on; document.title = on ? text : baseTitle; }, 1000);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { clearInterval(flashTimer); document.title = baseTitle; }
  });

  let toastTimer = null;
  function showToast() {
    el.toast.hidden = false; el.toast.classList.remove('out'); void el.toast.offsetWidth; el.toast.classList.add('in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, CONFIG.toastMs);
    announce('Ease up a little. Relax your wrist!');
    systemNotify('Wrist Rest', 'Ease up a little. Relax your wrist!', false);
    flashTitle('Relax your wrist');
  }
  function hideToast() { el.toast.classList.remove('in'); el.toast.hidden = true; }

  function showBreak() {
    if (!el.brk.open) el.brk.showModal();
    announce("It's time for a break.");
    systemNotify("It's Time for Break", 'Your wrist is tired. Choose Wrist Massage or Exercise.', true);
    flashTitle("It's Time for Break");
  }
  function closeBreak() { if (el.brk.open) el.brk.close(); }
  const allDialogs = () => [el.brk, el.notRest, el.massage, el.exercise, el.confirm, el.restDone, el.workDone];
  const anyOpen = () => allDialogs().some((d) => d.open);
  const closeAll = () => allDialogs().forEach((d) => { if (d.open) d.close(); });

  /* ---------- Level events ---------- */
  function checkEvents() {
    if (!S.connected || !S.working || S.rest) return;
    const level = levelNow();
    if (level === 'green') { S.yellowShown = false; S.redShown = false; S.remindAt = null; hideToast(); }
    if (level !== 'red') { S.redShown = false; S.remindAt = null; closeBreak(); if (el.notRest.open) el.notRest.close(); }

    if (level === 'yellow' && !S.yellowShown) { S.yellowShown = true; showToast(); }
    if (level === 'red' && !S.redShown) {
      S.redShown = true; S.yellowShown = true; hideToast(); showBreak();
    }
    if (level === 'red' && S.remindAt && Date.now() >= S.remindAt && !anyOpen()) { S.remindAt = null; showBreak(); }
  }

  /* ---------- Actions ---------- */
  const remindText = () => FAST ? `We’ll notify you again in ${Math.round(CONFIG.remindMs / 1000)} seconds (test mode)` : `We’ll notify you again in ${Math.round(CONFIG.remindMs / 60000)} minutes`;
  $('breakX').addEventListener('click', () => {
    closeBreak(); S.remindAt = Date.now() + CONFIG.remindMs;
    $('notRestText').textContent = remindText();
    if (!el.notRest.open) el.notRest.showModal();
  });
  el.brk.addEventListener('cancel', (e) => { e.preventDefault(); $('breakX').click(); });
  $('notRestX').addEventListener('click', () => el.notRest.close());
  [el.restDone, el.workDone].forEach((d) => d.addEventListener('cancel', (e) => e.preventDefault())); // only their button closes them
  el.massage.addEventListener('cancel', (e) => { e.preventDefault(); $('massageX').click(); });   // Esc = X
  el.exercise.addEventListener('cancel', (e) => { e.preventDefault(); $('exX').click(); });
  el.confirm.addEventListener('cancel', (e) => { e.preventDefault(); $('confirmNo').click(); });  // Esc = No

  /* Soft chime (Web Audio, no sound file needed) */
  let audio = null;
  function chime() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime;
      [[660, 0], [880, 0.16]].forEach(([f, d]) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(audio.destination);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.07, t + d + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.7);
        o.start(t + d); o.stop(t + d + 0.75);
      });
    } catch (_) { /* audio not available */ }
  }

  /* Exercise illustrations come from exercise-art.js (exported from Figma) */
  const ART = { fist: () => EX_ART.fist, pray: () => EX_ART.pray, rotate: () => EX_ART.rotate, shake: () => EX_ART.shake };

  /* ---------- Timer wheel (hh : mm : ss, like a phone timer) ---------- */
  const PK = { v: { h: 0, m: 1, s: 0 }, units: ['h', 'm', 's'], built: false, timers: {} };
  const pkCol = (u) => document.querySelector(`#massagePicker [data-unit="${u}"]`);
  const pkRange = (u) => {
    const max = CONFIG.massageMaxSeconds;
    return u === 'h' ? Math.floor(max / 3600) : u === 'm' ? (max >= 3600 ? 59 : Math.floor(max / 60)) : 59;
  };
  const pkItemH = (col) => (col.firstElementChild && col.firstElementChild.offsetHeight) || 44;
  const pkTotal = () => PK.v.h * 3600 + PK.v.m * 60 + PK.v.s;

  function pkMark() {
    PK.units.forEach((u) => {
      const col = pkCol(u);
      [...col.children].forEach((it, i) => it.classList.toggle('sel', i === PK.v[u]));
      col.setAttribute('aria-valuenow', PK.v[u]);
      col.setAttribute('aria-valuemin', 0);
      col.setAttribute('aria-valuemax', pkRange(u));
    });
    $('massageStart').disabled = pkTotal() < 1;
  }
  function pkScroll(u, i, smooth) { const col = pkCol(u); col.scrollTo({ top: i * pkItemH(col), behavior: smooth ? 'smooth' : 'auto' }); }
  function pkSet(total, smooth) {   // total in seconds
    const t = clamp(Math.round(total), 0, CONFIG.massageMaxSeconds);
    PK.v = { h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
    PK.units.forEach((u) => pkScroll(u, PK.v[u], smooth));
    pkMark();
  }
  function pkBuild() {
    if (PK.built) return; PK.built = true;
    PK.units.forEach((u) => {
      const col = pkCol(u);
      for (let i = 0; i <= pkRange(u); i++) {
        const d = document.createElement('div'); d.className = 'pk-item'; d.dataset.i = i; d.textContent = pad(i); col.appendChild(d);
      }
      col.addEventListener('scroll', () => {
        const i = clamp(Math.round(col.scrollTop / pkItemH(col)), 0, pkRange(u));
        if (i !== PK.v[u]) { PK.v[u] = i; pkMark(); }
        clearTimeout(PK.timers[u]);
        PK.timers[u] = setTimeout(() => { if (pkTotal() > CONFIG.massageMaxSeconds) pkSet(CONFIG.massageMaxSeconds, true); }, 140);   // over the limit -> snap back to the maximum
      }, { passive: true });
      col.addEventListener('click', (e) => { const it = e.target.closest('.pk-item'); if (it) pkScroll(u, +it.dataset.i, true); });
      col.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (!d) return;
        e.preventDefault(); pkScroll(u, clamp(PK.v[u] + d, 0, pkRange(u)), true);
      });
    });
  }

  /* ---------- Rest sessions ---------- */
  const mmss = (s) => `${pad(Math.floor(s / 60))} : ${pad(s % 60)}`;
  const msShort = (s) => `${Math.floor(s / 60)} : ${pad(s % 60)}`;
  const stepOf = (r) => Math.min(CONFIG.steps.length - 1, Math.floor(((r.total - r.remaining) / r.total) * CONFIG.steps.length));

  function showStep(withChime) {
    const r = S.rest, st = CONFIG.steps[r.step];
    $('exStep').textContent = `Step ${r.step + 1}/${CONFIG.steps.length}`;
    $('exText').textContent = st.text;
    $('exArt').innerHTML = ART[st.art]();
    if (withChime) chime();
  }
  function paintRest() {
    const r = S.rest; if (!r || !r.started) return;
    if (r.type === 'massage') {
      $('massageCount').textContent = mmss(r.remaining);
      $('massageDone').disabled = CONFIG.doneOnlyWhenFinished && r.remaining > 0;
    } else {
      $('exCount').textContent = msShort(r.remaining);
      $('exDone').disabled = CONFIG.doneOnlyWhenFinished && r.remaining > 0;
    }
  }

  /* A break has two phases: "setup" (before Start) and "running" (after Start) */
  function setPhase(type, running) {
    if (type === 'massage') {
      $('massageSetup').hidden = running; $('massageRun').hidden = !running;
      $('massageLead').textContent = running ? 'Rest your wrist on the pad and relax' : 'Choose how long you want your massage';
    } else {
      ['exStep', 'exCount', 'exText'].forEach((id) => { $(id).hidden = !running; });
      $('exStartRow').hidden = running; $('exRunRow').hidden = !running;
      $('exArt').classList.toggle('paused', !running);   // still picture before Start
    }
  }

  function openRest(type) {   // Wrist Massage / Finger Exercise pressed: show the start screen
    closeAll(); hideToast(); S.remindAt = null;
    S.rest = { type, started: false, paused: false, remaining: 0, total: 0, step: 0 };
    if (type === 'massage') {
      pkBuild(); setPhase('massage', false); el.massage.showModal(); pkSet(CONFIG.massageDefaultSeconds, false);
    } else {
      showStep(false); setPhase('exercise', false); el.exercise.showModal();   // exercise is web-only, the ESP32 is not involved
    }
    render();
  }

  function beginRest() {   // Start pressed
    const r = S.rest; if (!r || r.started) return;
    if (r.type === 'massage') {
      const picked = pkTotal(); if (picked < 1) return;
      r.total = r.remaining = Math.max(1, Math.round(picked * K));
      r.started = true; setPhase('massage', true);
      $('massagePause').textContent = 'Pause'; $('rings').classList.remove('paused');
      sendCommand('massageSetSec', picked); sendCommand('massageStart');
    } else {
      r.total = r.remaining = CONFIG.exerciseSeconds; r.step = 0; r.started = true;
      setPhase('exercise', true); $('exPause').textContent = 'Pause'; showStep(false);
    }
    paintRest(); render();
  }

  function setPaused(r, paused) {
    r.paused = paused;
    const label = paused ? 'Resume' : 'Pause';
    if (r.type === 'massage') { $('massagePause').textContent = label; $('rings').classList.toggle('paused', paused); sendCommand(paused ? 'massagePause' : 'massageResume'); }
    else { $('exPause').textContent = label; $('exArt').classList.toggle('paused', paused); }
  }
  function togglePause() { const r = S.rest; if (r && r.started) setPaused(r, !r.paused); }

  function resetScoreLocally() {
    S.score = 0; S.fl = 0; S.fr = 0; S.zone = '';
    S.holdUntil = Date.now() + 800;   // packets already on the wire still carry the old score
  }

  function finishRest() {
    const r = S.rest; if (!r) return;
    sendCommand(r.type === 'massage' ? 'massageStop' : 'reset');   // both bring the score back to 0
    S.rest = null;
    resetScoreLocally(); S.autoRun = true;   // the simulator starts climbing again
    S.yellowShown = false; S.redShown = false; S.remindAt = null;
    $('rdTitle').textContent = r.type === 'massage' ? 'Your wrist massage is done' : 'Your finger exercise is done';
    closeAll(); el.restDone.showModal(); render();
    window.dispatchEvent(new CustomEvent('smartwrist:rest-done', { detail: { type: r.type } }));
  }
  $('restDoneBack').addEventListener('click', () => { el.restDone.close(); render(); });

  /* Leave a break early: the fatigue score stays as it is and the work timer keeps going */
  function leaveRest() {
    const r = S.rest; if (!r) return;
    if (r.type === 'massage' && r.started) sendCommand('massageCancel');   // motors off, score not reset
    S.rest = null;
    const lv = levelFromScore(S.score);
    S.zone = ''; S.holdUntil = Date.now() + 800;                  // the last packets still say "MASSAGE"; judge by the score meanwhile
    S.yellowShown = lv !== 'green'; S.redShown = lv === 'red';    // do not pop the same warning up again right away
    S.remindAt = lv === 'red' ? Date.now() + CONFIG.remindMs : null;   // red: the break pop-up comes back later, like after the X on it
    closeAll(); render();
  }
  let pausedBeforeConfirm = false;
  function askLeaveRest() {   // X on the massage / exercise pop-up
    const r = S.rest; if (!r) return;
    if (!r.started) { leaveRest(); return; }   // nothing is running yet: just close
    pausedBeforeConfirm = r.paused;
    if (!r.paused) setPaused(r, true);         // the break waits while the question is open
    if (!el.confirm.open) el.confirm.showModal();
  }
  $('confirmYes').addEventListener('click', () => { el.confirm.close(); leaveRest(); });
  $('confirmNo').addEventListener('click', () => {
    el.confirm.close();
    if (S.rest && S.rest.started && !pausedBeforeConfirm) setPaused(S.rest, false);   // back to the massage / exercise
  });
  $('massageX').addEventListener('click', askLeaveRest);
  $('exX').addEventListener('click', askLeaveRest);

  function finishWork() {
    S.working = false; S.rest = null;
    sendCommand('stop');
    hideToast(); closeAll();
    $('spentTime').textContent = hms(S.workSeconds);
    el.workDone.showModal(); render();
  }
  $('workDoneBack').addEventListener('click', () => disconnect()); // back to the very first screen

  $('massageStart').addEventListener('click', beginRest);
  $('exStart').addEventListener('click', beginRest);
  $('massagePause').addEventListener('click', togglePause);
  $('exPause').addEventListener('click', togglePause);
  $('massageDone').addEventListener('click', finishRest);
  $('exDone').addEventListener('click', finishRest);
  document.querySelectorAll('[data-rest]').forEach((b) => b.addEventListener('click', () => openRest(b.dataset.rest)));

  el.startStop.addEventListener('click', () => {
    if (S.working) { finishWork(); return; }
    S.working = true; S.yellowShown = false; S.redShown = false; S.remindAt = null;
    resetScoreLocally(); S.autoRun = true;
    sendCommand('start'); render();
  });
  el.connectBtn.addEventListener('click', connectDevice);

  /* ---------- Serial port (Web Serial) ---------- */
  const enc = new TextEncoder();
  function sendCommand(name, arg) {
    const base = CONFIG.commands[name]; if (!base) return;
    const line = base + (arg === undefined ? '' : arg);
    if (S.writer) S.writer.write(enc.encode(line + '\n')).catch((e) => console.warn('[serial write]', e));
    else console.info('[command]', line);
  }

  function setMsg(text) { el.connectMsg.textContent = text || ''; el.connectMsg.hidden = !text; }

  async function connectSerial() {
    let port;
    try { port = await navigator.serial.requestPort(); }            // the browser shows the COM-port picker
    catch (_) { S.connecting = false; render(); return; }            // user closed the picker
    try { await port.open(CONFIG.serial); }
    catch (_) { S.connecting = false; setMsg('Could not open the port. Close other programs that use it (for example the Arduino Serial Monitor) and try again.'); render(); return; }
    S.port = port;
    S.writer = port.writable.getWriter();
    const dec = new TextDecoderStream();
    S.readClosed = port.readable.pipeTo(dec.writable).catch(() => {});
    S.reader = dec.readable.getReader();
    S.firstTimer = setTimeout(() => {   // port opened but the device never answered
      if (S.connected) return;
      setMsg('No data from the device. Check the cable and that the firmware is running (115200 baud).');
      disconnect();
    }, CONFIG.connectTimeoutMs);
    readLoop(S.reader);
  }

  async function readLoop(reader) {
    let buf = '';
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let i;
        while ((i = buf.indexOf('\n')) >= 0) { handleLine(buf.slice(0, i).trim()); buf = buf.slice(i + 1); }
        if (buf.length > 4096) buf = '';   // never-ending garbage without a newline
      }
    } catch (_) { /* cable removed */ }
    if (S.reader === reader) { setMsg(S.connected ? 'The device was disconnected.' : ''); disconnect(); }
  }

  function handleLine(line) {
    if (line[0] !== '{') return;    // ESP32 boot messages and other text are ignored
    try { onData(JSON.parse(line)); } catch (_) { /* half-received line */ }
  }

  async function closeSerial() {
    const { port, reader, writer, readClosed } = S;
    S.port = null; S.reader = null; S.writer = null; S.readClosed = null; clearTimeout(S.firstTimer);
    try { if (reader) await reader.cancel(); } catch (_) { /* noop */ }
    try { if (readClosed) await readClosed; } catch (_) { /* noop */ }
    try { if (reader) reader.releaseLock(); } catch (_) { /* noop */ }
    try { if (writer) writer.releaseLock(); } catch (_) { /* noop */ }
    try { if (port) await port.close(); } catch (_) { /* noop */ }
  }
  if (HAS_SERIAL) navigator.serial.addEventListener('disconnect', (e) => { if (e.target === S.port) { setMsg('The device was disconnected.'); disconnect(); } });

  /* ---------- Connection ---------- */
  function connectDevice() {
    if (S.connected || S.connecting) return;
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); // needs a user click
    setMsg('');
    S.connecting = true; render();
    if (DEMO) setTimeout(() => { S.connecting = false; S.connected = true; render(); announce('Connected to Wrist Rest (demo)'); }, 1000);
    else connectSerial();
  }

  function disconnect() {
    closeSerial();
    Object.assign(S, { connected: false, connecting: false, live: false, working: false, workSeconds: 0, score: 0, fl: 0, fr: 0, zone: '', autoRun: true, yellowShown: false, redShown: false, remindAt: null, holdUntil: 0 });
    hideToast(); closeAll(); S.rest = null; render();
  }

  /* ---------- Data from the ESP32 ---------- */
  function onData(d) {
    clearTimeout(S.firstTimer);
    if (!S.connected) { S.connected = true; S.connecting = false; announce('Connected to Wrist Rest'); }
    S.live = true;
    if (Date.now() < S.holdUntil) { render(); return; }
    S.zone = String(d.zone || '');
    S.score = clamp(Number(d.fatigue_score) || 0, 0, 100);
    S.fl = clamp(Number(d.fatigue_left) || 0, 0, 100);
    S.fr = clamp(Number(d.fatigue_right) || 0, 0, 100);
    render(); checkEvents();
  }

  /* ---------- Simulator (demo mode only) ---------- */
  function simulate() {
    if (S.working && !S.rest && S.autoRun && S.score < CONFIG.score.red) S.score = Math.min(CONFIG.score.red, S.score + CONFIG.autoRate);
    S.fl = S.score * 0.92; S.fr = S.score;
  }

  setInterval(() => {
    if (!S.connected) return;
    if (S.working && !S.rest) S.workSeconds += 1;
    if (S.rest && S.rest.started && !S.rest.paused && S.rest.remaining > 0) {
      S.rest.remaining -= 1;
      if (S.rest.type === 'exercise') { const n = stepOf(S.rest); if (n !== S.rest.step) { S.rest.step = n; showStep(true); } }
      paintRest();
    }
    if (DEMO) simulate();
    render(); checkEvents();
  }, 1000);

  /* ---------- Demo controls (only visible with ?demo, safe to delete) ---------- */
  $('demo').hidden = !DEMO;
  if (!HAS_SERIAL && !params.has('demo')) setMsg('This browser cannot read the USB device, so the demo simulator is used. Open the page in Chrome or Edge for the real device.');
  const demoToggle = $('demoToggle'), demoBody = $('demoBody');
  demoToggle.addEventListener('click', () => {
    demoBody.hidden = !demoBody.hidden; demoToggle.setAttribute('aria-expanded', String(!demoBody.hidden));
  });
  const SET = { green: 30, yellow: 80, red: 100 };
  document.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.demo;
    if (k in SET) {
      if (!S.connected) return;
      S.autoRun = false; S.score = SET[k]; simulate(); render(); checkEvents();
    } else if (k === 'auto') {
      if (S.connected) { S.autoRun = true; S.score = 0; S.yellowShown = false; S.redShown = false; simulate(); render(); }
    } else if (k === 'disconnect') disconnect();
  }));

  window.SmartWristRest = { onData, sendCommand, config: CONFIG, state: S };
  render();
})();
