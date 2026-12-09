/* ============ Design tokens ============ */
:root {
  --bg: #0A1016;
  --bar: #0F1720;
  --card: #111A23;
  --card-2: #16222D;
  --panel: #0C141C;
  --line: #1E2C39;
  --line-2: #243645;
  --text: #E8EEF3;
  --muted: #93A4B3;
  --teal: #4FD1C5;
  --teal-fg: #7FF0DD;
  --green: #3DDC97;
  --green-fg: #7BE8B5;
  --green-bg: rgba(61, 220, 151, 0.16);
  --yellow: #F5B83D;
  --yellow-fg: #F7CB6B;
  --yellow-bg: rgba(245, 184, 61, 0.18);
  --red: #E0705F;
  --red-fg: #F2998A;
  --red-bg: rgba(224, 112, 95, 0.2);
  --neutral: #6B7C8C;
  --neutral-fg: #A9B8C5;
  --neutral-bg: rgba(255, 255, 255, 0.07);
  --radius: 20px;
  --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  --sans: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}

* { box-sizing: border-box; }
html { color-scheme: dark; }
body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: var(--sans);
  line-height: 1.4;
}
h1, h2, h3, p { margin: 0; }
button { font-family: inherit; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* ============ Level colors (set by JS through data-level / data-tone) ============ */
[data-level="green"] { --lv: var(--green); --heat: var(--green); }
[data-level="yellow"] { --lv: var(--yellow); --heat: var(--yellow); }
[data-level="red"] { --lv: var(--red); --heat: var(--red); }
[data-level="idle"] { --lv: var(--neutral); --heat: #2C6B73; }
[data-level="ready"] { --lv: var(--teal); --heat: #4FD1C5; }

.chip {
  --c: var(--neutral); --cf: var(--neutral-fg); --cb: var(--neutral-bg);
  display: inline-flex; align-items: center; gap: 8px;
  height: 32px; padding: 0 14px; border-radius: 16px;
  background: var(--cb); color: var(--cf);
  font-size: 13px; font-weight: 600; white-space: nowrap;
}
.chip i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); flex: none; }
.chip.small { height: 28px; font-size: 12px; padding: 0 12px; }
.chip[data-tone="green"] { --c: var(--green); --cf: var(--green-fg); --cb: var(--green-bg); }
.chip[data-tone="yellow"] { --c: var(--yellow); --cf: var(--yellow-fg); --cb: var(--yellow-bg); }
.chip[data-tone="red"] { --c: var(--red); --cf: var(--red-fg); --cb: var(--red-bg); }
.chip[data-tone="teal"] { --c: var(--teal); --cf: var(--teal-fg); --cb: rgba(94, 234, 212, 0.14); }

/* ============ Top bar ============ */
.topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  padding: 16px 40px; background: var(--bar); border-bottom: 1px solid var(--line);
}
.brand { display: flex; align-items: center; gap: 14px; }
.brand h1 { font-size: 18px; font-weight: 700; line-height: 1.2; }
.brand p { font-size: 13px; color: var(--muted); }
.chips { display: flex; gap: 12px; flex-wrap: wrap; }
.chips .chip { height: 36px; }

/* ============ Layout ============ */
.layout {
  display: grid; grid-template-columns: minmax(0, 1fr) 460px; gap: 24px;
  padding: 32px 40px 72px; max-width: 1440px; margin: 0 auto;
}
@media (max-width: 1100px) {
  .layout { grid-template-columns: minmax(0, 1fr); padding: 20px 16px 72px; }
  .topbar { padding: 14px 16px; }
}
.card {
  background: var(--card); border: 1px solid var(--line); border-radius: var(--radius);
  padding: 24px 28px; display: flex; flex-direction: column; gap: 14px;
}
.card h2 { font-size: 20px; font-weight: 700; }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.card-head h2 { font-size: 22px; }
.card-head.slim h2 { font-size: 20px; }
.sub { font-size: 14px; color: var(--muted); margin-top: 4px; }
.card-head.slim .sub { margin: 0; font-size: 13px; }
.legend { display: flex; gap: 16px; flex-wrap: wrap; list-style: none; margin: 0; padding: 0; font-size: 13px; font-weight: 600; color: #B6C3CE; }
.legend li { display: flex; align-items: center; gap: 6px; }
.legend i { width: 10px; height: 10px; border-radius: 50%; }
.side { display: flex; flex-direction: column; gap: 20px; min-width: 0; }

/* ============ Heatmap ============ */
.heat { padding: 28px 32px; gap: 20px; }
.hands { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
@media (max-width: 640px) { .hands { grid-template-columns: minmax(0, 1fr); } }
.hand-panel {
  border: 1px solid var(--line); border-radius: 16px; padding: 20px 12px 20px;
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  background-color: var(--panel);
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 32px 32px;
}
.hand-panel h3 { font-size: 15px; font-weight: 600; }
.hand-svg { width: min(100%, 300px); height: auto; overflow: visible; }
.hand-svg circle { transition: opacity 0.4s; }
.reading { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: center; }
.adc { font-size: 12px; color: var(--muted); }
.adc b { font-family: var(--mono); font-size: 22px; font-weight: 700; color: var(--text); }
.connect-row { display: flex; justify-content: center; }

/* ============ Buttons ============ */
.btn {
  min-height: 48px; padding: 0 22px; border-radius: 12px; cursor: pointer;
  border: 1px solid var(--line-2); background: #1B2733; color: var(--text);
  font-size: 15px; font-weight: 700;
}
.btn:hover:not(:disabled) { background: #223140; }
.btn.primary { background: var(--teal); border-color: var(--teal); color: #06201D; }
.btn.primary:hover:not(:disabled) { background: #6EE0D6; }
.btn.stop { background: var(--red-bg); border-color: rgba(224, 112, 95, 0.45); color: var(--red-fg); }
.btn.wide { min-width: 300px; }
.btn:disabled, .rest-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn:focus-visible, .rest-btn:focus-visible, .opt:focus-visible, .x:focus-visible, .demo button:focus-visible {
  outline: 2px solid var(--teal-fg); outline-offset: 2px;
}

/* ============ Gauge ============ */
.gauge-card { align-items: center; }
.gauge-card h2 { align-self: flex-start; }
.gauge { position: relative; width: 320px; max-width: 100%; }
.gauge svg { width: 100%; height: auto; display: block; }
.g-track, .g-fill { fill: none; stroke-width: 20; stroke-linecap: round; }
.g-track { stroke: var(--line); }
.g-fill { stroke: var(--lv); transition: stroke-dasharray 0.6s ease, stroke 0.4s; }
.g-num { position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; }
.g-num b { font-family: var(--mono); font-size: 54px; font-weight: 700; line-height: 1; }
.g-num span { font-size: 16px; color: var(--muted); margin-left: 4px; }
.note { font-size: 14px; line-height: 1.5; color: var(--muted); text-align: center; }

/* ============ Work + Rest ============ */
.work-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.timer { font-family: var(--mono); font-size: 38px; font-weight: 700; letter-spacing: -1px; white-space: nowrap; }
.btn.small { min-height: 36px; min-width: 84px; padding: 0 16px; font-size: 14px; border-radius: 10px; }
.work-row { justify-content: flex-start; gap: 18px; }
.rest-btn {
  width: 100%; min-height: 56px; padding: 0 16px; border: 1px solid var(--line-2); border-radius: 12px;
  background: var(--card-2); color: var(--text); font-size: 17px; font-weight: 600; text-align: center; cursor: pointer;
}
.rest-btn:hover:not(:disabled) { border-color: rgba(94, 234, 212, 0.5); }
.rec { font-size: 12px; font-weight: 600; color: var(--teal-fg); }

/* ============ Break pop-up (red) ============ */
dialog.modal {
  width: min(440px, calc(100vw - 32px)); padding: 28px; border-radius: 22px; border: 1px solid #2A3B4A;
  background: #131E29; color: var(--text); box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55); overflow: visible;
}
dialog.modal::backdrop { background: rgba(4, 8, 12, 0.74); }
dialog.modal[open] { display: flex; flex-direction: column; gap: 14px; animation: pop 0.2s ease-out; }
@keyframes pop { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: none; } }
.modal-head { display: flex; align-items: center; gap: 12px; padding-right: 36px; margin-bottom: 4px; }
.modal-head h2 { font-size: 20px; font-weight: 700; line-height: 1.25; display: flex; align-items: center; gap: 8px; }
.horn { color: var(--teal-fg); flex: none; }
.x {
  position: absolute; top: 12px; right: 12px; min-width: 44px; height: 44px; border-radius: 12px; border: 0;
  background: transparent; color: var(--text); font-size: 15px; font-weight: 700; cursor: pointer;
}
.x:hover { background: var(--neutral-bg); }
.opt {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; padding: 0 20px;
  border: 1px solid var(--line-2); border-radius: 12px; background: var(--card-2); color: var(--text); cursor: pointer;
  font-size: 16px; text-align: left; font-family: inherit;
}
.opt:hover { border-color: rgba(94, 234, 212, 0.55); }
.opt b { font-weight: 600; }
.opt span { font-size: 13px; color: var(--muted); }

/* ============ Yellow notification (bottom-right) ============ */
.toast {
  position: fixed; right: 24px; bottom: 24px; z-index: 20; width: min(380px, calc(100vw - 32px));
  display: flex; align-items: center; gap: 14px; padding: 16px 20px; border-radius: 14px;
  background: linear-gradient(100deg, #1F8F89 0%, #4FD1C5 100%); color: #05211E;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
}
.toast[hidden] { display: none; }
.toast.in { animation: slide 0.35s ease-out; }
.toast b { display: block; font-size: 15px; font-weight: 700; }
.toast p { font-size: 14px; line-height: 1.35; }
.toast-logo { flex: none; width: 40px; height: 40px; border-radius: 11px; background: #0F2A30; display: grid; place-items: center; }
@keyframes slide { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: none; } }
.logo { flex: none; width: 40px; height: 40px; border-radius: 11px; background: #12303A; border: 1px solid #2C6B73; display: grid; place-items: center; }

/* ============ Demo controls ============ */
.demo { position: fixed; left: 16px; bottom: 16px; z-index: 5; font-size: 13px; }
.demo-toggle, .demo-body button {
  min-height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid var(--line-2);
  background: #16222D; color: var(--text); font-size: 13px; font-weight: 600; cursor: pointer;
}
.demo-body { margin-bottom: 8px; padding: 12px; border-radius: 14px; background: #101922; border: 1px solid var(--line-2); display: flex; flex-direction: column; gap: 8px; width: 270px; }
.demo-body[hidden] { display: none; }
.demo-body p { font-size: 12px; color: var(--muted); }
.demo-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.demo-row button { padding: 0 6px; }
.demo { display: flex; flex-direction: column-reverse; align-items: flex-start; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}


dialog.modal.wide { width: min(500px, calc(100vw - 32px)); padding: 28px 32px; }
dialog.modal.tall { min-height: 240px; }
.modal-head.slim h2 { font-size: 16px; }
.logo.sm { width: 32px; height: 32px; border-radius: 9px; }
.notice { font-size: 17px; font-weight: 700; line-height: 1.4; margin: 18px 0 0 6px; max-width: 220px; }
.lead { font-size: 17px; line-height: 1.5; color: #C7D2DC; }
.lead.center { text-align: center; }
.count { font-family: var(--mono); font-size: 34px; font-weight: 700; line-height: 1.1; text-align: center; letter-spacing: -1px; }
.count.light { font-size: 32px; }
.actions { display: flex; gap: 12px; }
.actions .btn { flex: 1; min-height: 44px; }
.btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* Massage rings */
.rings { position: relative; width: 220px; height: 220px; margin: 4px auto 6px; }
.rings i { position: absolute; border-radius: 50%; inset: 0; border: 6px solid; }
.rings i:nth-child(1) { border-color: rgba(44, 107, 115, 0.65); }
.rings i:nth-child(2) { inset: 22px; border-color: rgba(62, 156, 154, 0.85); }
.rings i:nth-child(3) { inset: 44px; border-color: #5EEAD4; }
.rings i:nth-child(4) { inset: 76px; border: 0; background: rgba(127, 240, 221, 0.92); }
.rings.on i { animation: ring 3s ease-in-out infinite; }
.rings.on i:nth-child(2) { animation-delay: 0.4s; }
.rings.on i:nth-child(3) { animation-delay: 0.8s; }
.rings.on i:nth-child(4) { animation-name: core; animation-delay: 0.2s; }
.rings.paused i { animation-play-state: paused; }
@keyframes ring { 0%, 100% { transform: scale(0.94); opacity: 0.95; } 50% { transform: scale(1.06); opacity: 0.55; } }
@keyframes core { 0%, 100% { transform: scale(0.92); } 50% { transform: scale(1.12); } }

/* Exercise */
.step-title { font-size: 22px; font-weight: 700; text-align: center; }
.ex-panel {
  border-radius: 16px; border: 1px solid var(--line); background-color: var(--panel); padding: 16px 20px 18px;
  background-image: linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
  background-size: 32px 32px; display: flex; flex-direction: column; align-items: center; gap: 8px;
}
.ex-art { width: min(100%, 420px); height: auto; overflow: visible; }
.ex-text { font-size: 15px; font-weight: 600; text-align: center; }
.ex-art g { transform-box: fill-box; }
.a-fade-a { animation: fadeA 2.4s ease-in-out infinite; }
.a-fade-b { animation: fadeB 2.4s ease-in-out infinite; }
.a-press-l { animation: pressL 1.8s ease-in-out infinite; transform-box: view-box; transform-origin: 240px 270px; }
.a-press-r { animation: pressR 1.8s ease-in-out infinite; transform-box: view-box; transform-origin: 240px 270px; }
.a-rotate { animation: rot 2.6s ease-in-out infinite; transform-origin: center; }
.a-shake-l { animation: shk 0.45s ease-in-out infinite alternate; transform-origin: 50% 100%; }
.a-shake-r { animation: shk2 0.45s ease-in-out infinite alternate; transform-origin: 50% 100%; }
.ex-art.paused *, .rings.paused * { animation-play-state: paused !important; }
@keyframes fadeA { 0%, 38% { opacity: 1; } 50%, 88% { opacity: 0; } 100% { opacity: 1; } }
@keyframes fadeB { 0%, 38% { opacity: 0; } 50%, 88% { opacity: 1; } 100% { opacity: 0; } }
@keyframes pressL { 0%, 100% { transform: translateX(-14px) rotate(-5deg); } 50% { transform: translateX(6px) rotate(-1deg); } }
@keyframes pressR { 0%, 100% { transform: translateX(14px) rotate(5deg); } 50% { transform: translateX(-6px) rotate(1deg); } }
@keyframes rot { 0%, 100% { transform: rotate(-28deg); } 50% { transform: rotate(28deg); } }
@keyframes shk { from { transform: rotate(-12deg); } to { transform: rotate(6deg); } }
@keyframes shk2 { from { transform: rotate(12deg); } to { transform: rotate(-6deg); } }
[hidden] { display: none !important; }

dialog.modal.center-modal { align-items: center; text-align: center; width: min(400px, calc(100vw - 32px)); gap: 18px; padding: 24px 28px 26px; }
.center-modal .modal-head { align-self: flex-start; padding-right: 0; }
.check { margin: 6px 0 2px; }
.btn.small.ghost { min-width: 96px; background: #0F1A24; }
.spent-label { font-size: 14px; font-weight: 600; margin-top: -8px; }
.center-modal .count { margin-top: 10px; font-size: 32px; }
.center-modal .btn.small.primary { min-width: 160px; }

.ex-art g { transform-box: fill-box; }
.a-press { animation: press 1.6s ease-in-out infinite; transform-origin: 50% 100%; }
.a-rotate { animation: rot 2.6s ease-in-out infinite; transform-origin: 50% 100%; }
.a-shake-l { animation: shk 0.45s ease-in-out infinite alternate; transform-origin: 50% 100%; }
.a-shake-r { animation: shk2 0.45s ease-in-out infinite alternate; transform-origin: 50% 100%; }
@keyframes press { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.93, 0.97); } }
@keyframes rot { 0%, 100% { transform: rotate(-22deg); } 50% { transform: rotate(22deg); } }
@keyframes shk { from { transform: rotate(-8deg); } to { transform: rotate(8deg); } }
@keyframes shk2 { from { transform: rotate(8deg); } to { transform: rotate(-8deg); } }

.connect-row { flex-direction: column; align-items: center; gap: 10px; }
.connect-msg { max-width: 420px; text-align: center; font-size: 13px; line-height: 1.45; color: var(--yellow); }


/* ============ Heatmap legend (Safe / Getting Tired / Tired) ============ */
.legend { justify-content: center; gap: 10px; margin-top: -4px; }
.legend li {
  --c: var(--neutral); --cf: var(--neutral-fg); --cb: var(--neutral-bg);
  gap: 8px; padding: 6px 14px; border-radius: 999px; border: 1px solid transparent;
  font-size: 13px; font-weight: 600; color: var(--muted); transition: opacity 0.3s, background 0.3s, border-color 0.3s, color 0.3s;
}
.legend li[data-lv="green"]  { --c: var(--green);  --cf: var(--green-fg);  --cb: var(--green-bg); }
.legend li[data-lv="yellow"] { --c: var(--yellow); --cf: var(--yellow-fg); --cb: var(--yellow-bg); }
.legend li[data-lv="red"]    { --c: var(--red);    --cf: var(--red-fg);    --cb: var(--red-bg); }
.legend i { width: 10px; height: 10px; border-radius: 50%; background: var(--c); flex: none; }
.legend.live li:not(.on) { opacity: 0.45; }
.legend li.on { background: var(--cb); color: var(--cf); border-color: var(--c); }

/* ============ Break pop-ups: phases, timer wheel, confirm ============ */
.phase { display: flex; flex-direction: column; gap: 14px; }
.center-modal .actions { align-self: stretch; }
.center-modal .modal-head h2 { font-size: 17px; }
dialog.modal.wide .actions .btn.primary:only-child { flex: 1; }

.picker { position: relative; display: flex; align-items: center; justify-content: center; margin-top: 4px; }
.pk-band {
  position: absolute; left: 6px; right: 6px; top: 50%; height: 44px; transform: translateY(-50%);
  border-radius: 12px; background: var(--card-2); border: 1px solid var(--line-2); pointer-events: none;
}
.pk-col {
  position: relative; z-index: 1; width: 84px; height: 132px; padding: 44px 0; box-sizing: border-box;
  overflow-y: auto; scroll-snap-type: y mandatory; overscroll-behavior: contain; scrollbar-width: none; border-radius: 12px;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 32%, #000 68%, transparent);
          mask-image: linear-gradient(to bottom, transparent, #000 32%, #000 68%, transparent);
}
.pk-col::-webkit-scrollbar { display: none; }
.pk-col:focus-visible { outline: 2px solid var(--teal-fg); outline-offset: -2px; }
.pk-item {
  height: 44px; display: grid; place-items: center; scroll-snap-align: center; user-select: none; cursor: pointer;
  font-family: var(--mono); font-size: 28px; font-weight: 700; opacity: 0.3; transition: opacity 0.15s;
}
.pk-item.sel { opacity: 1; }
.pk-sep { position: relative; z-index: 1; width: 16px; text-align: center; font: 700 28px var(--mono); color: var(--muted); }
.pk-labels { display: flex; justify-content: center; gap: 16px; font-size: 12px; font-weight: 600; color: var(--muted); }
.pk-labels span { width: 84px; text-align: center; }
