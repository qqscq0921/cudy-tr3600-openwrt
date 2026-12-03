'use strict';
'require view';
'require fs';
'require ui';
'require poll';

const BIN = '/usr/sbin/tr3600-fan';
const T_MIN = 30;
const T_MAX = 110;

const CSS = `
.tf { --tf-bg: var(--background-color-high, #fff); --tf-bd: var(--border-color-medium, rgba(128,128,128,.25));
	--tf-mut: var(--text-color-medium, #6b7280); --tf-pri: var(--primary-color, #5e72e4);
	--tf-ok: #2dce89; --tf-warn: #fb8c00; --tf-hot: #f5365c;
	width: 100%; margin: 0 auto; padding: 4px 0 16px; }
.tf > h2 { margin: 0 0 14px; font-size: 20px; font-weight: 600; }
.tf-dashboard { display: grid; gap: 12px; grid-template-columns: 1.35fr .7fr .7fr 1.2fr 1.1fr; margin-bottom: 12px; }
.tf-card { background: var(--tf-bg); border: 1px solid var(--tf-bd); border-radius: 8px; padding: 16px 18px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
.tf-card h3 { margin: 0 !important; padding: 0 !important; border: 0 !important; font-size: 13px; font-weight: 600; line-height: 1.4; color: var(--tf-mut); }
.tf-stat { min-height: 88px; display: flex; flex-direction: column; justify-content: space-between; }
.tf-big { font-size: 30px; font-weight: 700; line-height: 1.05; }
.tf-big small { font-size: 16px; font-weight: 500; margin-left: 2px; color: var(--tf-mut); }
.tf-sub { font-size: 12px; color: var(--tf-mut); }
.tf-mode-panel { min-height: 88px; display: flex; flex-direction: column; gap: 8px; justify-content: space-between; }
.tf-mode { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.tf-seg { display: flex; flex-wrap: wrap; gap: 6px; }
.tf-seg button { cursor: pointer; border: 1px solid var(--tf-bd); background: transparent; color: inherit;
	border-radius: 6px; padding: 7px 14px; font-size: 14px; transition: all .15s; }
.tf-seg button:hover:not(:disabled) { border-color: var(--tf-pri); }
.tf-seg button.on { background: var(--tf-pri); border-color: var(--tf-pri); color: #fff; }
.tf-seg button:disabled { opacity: .5; cursor: not-allowed; }
.tf-desc { margin: 0; font-size: 12px; color: var(--tf-mut); }
.tf-slider { display: flex; align-items: center; gap: 14px; margin-top: 10px; max-width: 520px; }
.tf-slider input { flex: 1; }
.tf-slider b { min-width: 56px; text-align: right; font-size: 18px; }
.tf-legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: 12px; color: var(--tf-mut); margin-top: 10px; }
.tf-legend b { display: inline-block; width: 12px; height: 3px; border-radius: 2px; margin-right: 6px; vertical-align: middle; }
.tf-chart { margin-top: 10px; }
.tf-chart svg { width: 100%; height: auto; display: block; }
.tf-charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
.tf-chart-card { min-height: 320px; }
.tf-warn { color: var(--tf-hot); font-size: 13px; }
.tf-editor { margin-bottom: 12px; }
.tf-editor-head { margin-bottom: 12px; }
.tf-editor-head h3 { margin: 0 !important; width: auto !important; max-width: none !important; }
.tf-editor-note { margin-left: 10px; font-size: 12px; font-weight: 400; color: var(--tf-mut); white-space: nowrap; }
.tf-edit { display: grid; grid-template-columns: repeat(2, 380px); row-gap: 8px; column-gap: 180px; width: fit-content; margin: 0 auto; }
.tf-edit-row { display: grid; align-items: center; grid-template-columns: 42px 30px 102px 30px 102px 28px; gap: 5px; min-width: 0; padding: 7px 8px; border: 1px solid var(--tf-bd); border-radius: 6px; }
.tf-point-index { color: var(--tf-mut); font-size: 12px; text-align: center; }
.tf-field-label { color: var(--tf-mut); font-size: 12px; }
.tf-field { display: flex; align-items: center; gap: 4px; min-width: 0; }
.tf-field .tf-num { width: 68px !important; }
.tf-unit { color: var(--tf-mut); font-size: 12px; }
.tf-num { width: 60px !important; min-width: 0; height: 32px; text-align: center; }
.tf-point-remove { width: 26px; min-width: 26px !important; height: 26px; padding: 0 !important; box-sizing: border-box; justify-self: end; color: #b91c1c !important; background: #fef2f2 !important; border-color: #fecaca !important; }
.tf-editor-footer { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding-top: 12px; margin-top: 12px; border-top: 1px solid var(--tf-bd); }
.tf-hyst { display: flex; align-items: center; gap: 8px; }
.tf-hyst label { font-size: 13px; color: var(--tf-mut); }
.tf-editor-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.tf-editor-actions .tf-action-save { background: #2563eb; border-color: #2563eb; color: #fff; }
.tf-editor-actions .tf-action-add { background: #ecfdf5; border-color: #86efac; color: #15803d; }
.tf-editor-actions .tf-action-auto { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
.tf-editor-actions .tf-action-quiet { background: #f0fdf4; border-color: #bbf7d0; color: #15803d; }
.tf-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.tf-range button { padding: 3px 10px !important; font-size: 12px !important; }
.tf-legend span.tf-toggle { cursor: pointer; user-select: none; }
.tf-legend span.tf-toggle.off { opacity: .4; text-decoration: line-through; }
.tf-hist-wrap { position: relative; }
.tf-guide { position: absolute; top: 0; bottom: 0; width: 1px; background: currentColor; opacity: .35; pointer-events: none; display: none; }
.tf-tip { position: absolute; z-index: 5; pointer-events: none; display: none; background: rgba(30,32,40,.92); color: #fff; border-radius: 6px; padding: 8px 10px; font-size: 12px; line-height: 1.6; white-space: nowrap; box-shadow: 0 2px 8px rgba(0,0,0,.25); }
.tf-tip i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
.tf-sched { margin-bottom: 0; }
.tf-sched .tf-sched-note { margin-bottom: 8px; }
.tf-sched-row input[type=time] { width: 96px !important; }
.tf-temps { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; align-items: center; text-align: center; gap: 6px; margin-top: 6px; }
.tf-temps span { display: flex; flex-direction: column; align-items: center; gap: 4px; line-height: 1.25; }
.tf-temps { cursor: default; position: relative; }
.tf-ico { position: relative; display: block; width: 22px; height: 22px; color: var(--tf-mut); }
.tf-ico sup { position: absolute; right: -9px; top: -4px; font-size: 11px; font-weight: 700; font-style: normal; }
.tf-temps .tf-cpu .tf-ico { width: 26px; height: 26px; }
.tf-temps b { font-size: 21px; font-weight: 700; }
.tf-temps .tf-cpu small { font-size: 15px; }
.tf-temps .tf-cpu b { font-size: 32px; line-height: 1.05; }
.tf-sched { display: flex; flex-direction: column; }
.tf-sched > div { flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; }
.tf-sched-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; padding: 7px 8px; border: 1px solid var(--tf-bd); border-radius: 6px; margin-bottom: 8px; }
.tf-sched-row input[type=time] { height: 32px; width: 108px !important; min-width: 0; }
.tf-sched-row select { height: 32px; width: auto !important; min-width: 96px !important; padding: 0 28px 0 10px !important; }
#modal_overlay > .modal { position: fixed !important; top: 50% !important; left: 50% !important; right: auto !important; bottom: auto !important; transform: translate(-50%, -50%) !important; margin: 0 !important; max-height: 90vh; overflow: auto; width: min(560px, calc(100vw - 32px)); max-width: none; }
.tf-sched-row .tf-num { width: 64px !important; }
.tf-sched-row .tf-point-remove { margin-left: 6px; }
.tf-sched-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.tf-center { gap: 8px; }
.tf-sched-head label { white-space: nowrap; display: flex; align-items: center; gap: 6px; font-size: 13px; }
.tf-sched-foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tf-sched-foot .tf-action-save { background: #2563eb; border-color: #2563eb; color: #fff; }
.tf-sched-foot .tf-action-add { background: #ecfdf5; border-color: #86efac; color: #15803d; }
.tf-sched-note { font-size: 12px; color: var(--tf-mut); margin: 0 0 8px; }
.tf-sched-on { color: #1d4ed8; }
@media (max-width: 1200px) { .tf-dashboard { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 1200px) { .tf-edit { column-gap: 36px; } }
@media (max-width: 1000px) { .tf-charts-row { grid-template-columns: 1fr; } }
@media (max-width: 820px) { .tf-edit { grid-template-columns: 380px; } }
@media (max-width: 700px) { .tf-dashboard { grid-template-columns: 1fr; } .tf-edit { grid-template-columns: minmax(0, 1fr); width: 100%; } .tf-edit-row { grid-template-columns: 42px 30px minmax(0, 1fr) 30px minmax(0, 1fr) 26px; } .tf-field .tf-num { width: 64px !important; min-width: 0 !important; } .tf-card { padding: 14px; } }
`;

function exec(args) {
	return fs.exec_direct(BIN, args).then(function(res) {
		if (typeof res === 'string')
			return res;
		if (res && res.code)
			throw new Error(res.stderr || _('Fan control command failed'));
		return res && res.stdout ? res.stdout : '';
	});
}

function parseStatus(output) {
	const s = {};
	(output || '').trim().split(/\n/).forEach(function(line) {
		const pos = line.indexOf('=');
		if (pos > 0)
			s[line.slice(0, pos)] = line.slice(pos + 1);
	});
	return s;
}

// "45:45 52:55" -> [[45, 45], [52, 55]]
function parseCurve(str) {
	return (str || '').split(/\s+/).filter(Boolean).map(function(p) {
		const a = p.split(':');
		return [ Number(a[0]), Number(a[1]) ];
	});
}

function tempColor(c) {
	return c >= 75 ? 'var(--tf-hot)' : (c >= 58 ? 'var(--tf-warn)' : 'var(--tf-ok)');
}

const RANGES = [ [ 3600, '1h' ], [ 21600, '6h' ], [ 86400, '24h' ] ];

function storedRange() {
	const v = Number(window.localStorage.getItem('tr3600-fan.range'));
	return RANGES.some(function(r) { return r[0] === v; }) ? v : 86400;
}

function storedHidden() {
	try {
		return JSON.parse(window.localStorage.getItem('tr3600-fan.hidden') || '[]') || [];
	} catch (e) {
		return [];
	}
}

function loadStatus() {
	return exec([ 'get' ]).then(parseStatus);
}

// Rows: "epoch cpu_mC pct wifi0_mC wifi1_mC eth_mC", "-" marks a missing sensor.
function loadHistory(range) {
	return exec([ 'history', String(range), '360' ]).then(function(output) {
		const mc = function(v) {
			const n = Number(v);
			return v === undefined || v === '-' || !isFinite(n) || n < 0 ? null : n / 1000;
		};
		return (output || '').trim().split(/\n/).filter(Boolean).map(function(line) {
			const p = line.trim().split(/\s+/);
			return { time: Number(p[0]), temp: mc(p[1]), pct: isFinite(Number(p[2])) ? Number(p[2]) : null,
				wifi0: mc(p[3]), wifi1: mc(p[4]), eth: mc(p[5]) };
		});
	});
}

return view.extend({
	load: function() {
		return Promise.all([ loadStatus(), loadHistory(storedRange()) ]).then(function(results) {
			return { status: results[0], history: results[1] };
		});
	},

	render: function(initial) {
		const self = this;
		let st = initial.status;
		let history = initial.history || [];
		let busy = false;
		let dragging = false;
		let pendingPct = null;
		let editorDirty = false;
		let histRange = storedRange();
		let hidden = storedHidden();
		let histGeom = null;
		let histTick = 0;
		let curveGeom = null;
		const step = Number(st.step) || 5;
		const maxPct = Number(st.max_pct) || 100;

		const el = {
			tempSub: E('div', { class: 'tf-temps' }),
			tempNodes: {},
			pct: E('div', { class: 'tf-big' }),
			pctSub: E('div', { class: 'tf-sub' }),
			pwm: E('div', { class: 'tf-big' }),
			pwmSub: E('div', { class: 'tf-sub' }),
			seg: E('div', { class: 'tf-seg' }),
			desc: E('p', { class: 'tf-desc' }),
			chart: E('div', { class: 'tf-chart' }),
			cGuide: E('div', { class: 'tf-guide' }),
			cTip: E('div', { class: 'tf-tip' }),
			tempHistory: E('div', { class: 'tf-chart' }),
			guide: E('div', { class: 'tf-guide' }),
			tip: E('div', { class: 'tf-tip' }),
			rangeSeg: E('div', { class: 'tf-seg tf-range' }),
			histLegend: E('div', { class: 'tf-legend' }),
			schedBox: E('div'),
			warn: E('p', { class: 'tf-warn' })
		};

		const modes = [
			[ 'auto', _('Automatic'), _('Kernel thermal control with a balanced curve. Recommended for daily use.') ],
			[ 'quiet', _('Quiet'), _('Quieter curve: the fan stays slower until the CPU gets warmer.') ],
			[ 'custom', _('Custom'), _('Define the temperature and fan speed of every curve point yourself.') ],
			[ 'manual', _('Manual'), _('Hold a fixed fan speed. Overheating protection still applies.') ]
		];

		const slider = E('input', { type: 'range', min: '0', max: String(maxPct), step: String(step) });
		const sliderVal = E('b');
		const sliderBox = E('div', { class: 'tf-slider' }, [ slider, sliderVal ]);

		const tempInputs = [];
		const pctInputs = [];
		const hystInput = E('input', { type: 'number', min: '1', max: '10', step: '1', class: 'tf-num' });
		const editorMsg = E('p', { class: 'tf-warn' });
		const saveBtn = E('button', { type: 'button', class: 'tf-action-save', click: function() { saveCustom(); } }, _('Save curve'));
		const addPointBtn = E('button', { type: 'button', class: 'tf-action-add', click: function() { addPoint(); onEdit(); } }, _('Add point'));
		const editorRows = E('div', { class: 'tf-edit' });
		const editor = E('div', { class: 'tf-card tf-editor' }, [
			E('div', { class: 'tf-editor-head' }, [
				E('h3', {}, [
					_('Custom curve'),
					E('span', { class: 'tf-editor-note' }, _('Use 2-12 points in ascending temperature order.'))
				])
			]),
			editorRows,
			editorMsg,
			E('div', { class: 'tf-editor-footer' }, [
				E('div', { class: 'tf-hyst' }, [ E('label', {}, _('Hysteresis (°C)')), hystInput ]),
				E('div', { class: 'tf-editor-actions' }, [
					saveBtn,
					addPointBtn,
					E('button', { type: 'button', class: 'tf-action-auto', click: function() { loadPreset('auto_curve'); } }, _('Load Automatic preset')),
					E('button', { type: 'button', class: 'tf-action-quiet', click: function() { loadPreset('quiet_curve'); } }, _('Load Quiet preset'))
				])
			])
		]);

		function customDraft() {
			return tempInputs.map(function(t, i) { return [ Number(t.value), Number(pctInputs[i].value) ]; });
		}

		function validateDraft() {
			const pts = customDraft();
			const h = Number(hystInput.value);
			let err = '';

			if (pts.length < 2 || pts.length > 12)
				return _('Use between 2 and 12 curve points.');

			for (let i = 0; i < pts.length && !err; i++) {
				const t = pts[i][0], p = pts[i][1];
				if (!Number.isInteger(t) || t < 30 || t > 99)
					err = _('Temperatures must be whole numbers between 30 and 99 °C.');
				else if (i > 0 && t <= pts[i - 1][0])
					err = _('Temperatures must be strictly ascending.');
				else if (!Number.isInteger(p) || p < step || p > maxPct || p % step)
					err = _('Fan speed must be a multiple of %d%% between %d%% and %d%%.').format(step, step, maxPct);
				else if (i > 0 && p < pts[i - 1][1])
					err = _('Fan speed must not decrease as temperature rises.');
			}
			if (!err && (!Number.isInteger(h) || h < 1 || h > 10))
				err = _('Hysteresis must be between 1 and 10 °C.');
			return err;
		}

		function onEdit() {
			editorDirty = true;
			render();
		}

		function renumberPoints() {
			Array.prototype.forEach.call(editorRows.children, function(row, index) {
				row.firstChild.textContent = _('Point %d').format(index + 1);
			});
		}

		function addPoint(temp, pct) {
			if (tempInputs.length >= 12)
				return;
			const last = customDraft().slice(-1)[0] || [ 40, step ];

			const t = E('input', { type: 'number', min: '30', max: '99', step: '1', class: 'tf-num' });
			const p = E('input', { type: 'number', min: String(step), max: String(maxPct), step: String(step), class: 'tf-num' });
			const remove = E('button', {
				type: 'button', class: 'tf-point-remove', title: _('Remove point'),
				click: function() {
					if (tempInputs.length <= 2)
						return;
					const index = tempInputs.indexOf(t);
					tempInputs.splice(index, 1);
					pctInputs.splice(index, 1);
					editorRows.removeChild(row);
					renumberPoints();
					onEdit();
				}
			}, '-');
			const row = E('div', { class: 'tf-edit-row' }, [
				E('span', { class: 'tf-point-index' }, ''),
				E('span', { class: 'tf-field-label' }, _('Temperature')),
				E('div', { class: 'tf-field' }, [ t, E('span', { class: 'tf-unit' }, '°C') ]),
				E('span', { class: 'tf-field-label' }, _('Fan speed')),
				E('div', { class: 'tf-field' }, [ p, E('span', { class: 'tf-unit' }, '%') ]), remove
			]);

			t.value = temp == null ? Math.min(99, last[0] + 5) : temp;
			p.value = pct == null ? last[1] : pct;
			t.addEventListener('input', onEdit);
			p.addEventListener('input', onEdit);
			tempInputs.push(t);
			pctInputs.push(p);
			editorRows.appendChild(row);
			renumberPoints();
		}

		function replaceEditorPoints(curve) {
			editorRows.innerHTML = '';
			tempInputs.splice(0, tempInputs.length);
			pctInputs.splice(0, pctInputs.length);
			curve.forEach(function(point) {
				addPoint(point[0], point[1]);
			});
		}

		function buildEditor() {
			const curve = parseCurve(st.custom_curve);
			replaceEditorPoints(curve.length ? curve : parseCurve(st.auto_curve));
			hystInput.addEventListener('input', onEdit);
		}

		function fillEditor(curve, hyst) {
			curve.forEach(function(pt, i) {
				if (tempInputs[i]) {
					tempInputs[i].value = pt[0];
					pctInputs[i].value = pt[1];
				}
			});
			if (hyst)
				hystInput.value = hyst;
		}

		function syncEditor() {
			if (!editorDirty) {
				const curve = parseCurve(st.custom_curve);
				if (curve.length !== tempInputs.length)
					replaceEditorPoints(curve);
				fillEditor(curve, Number(st.custom_hyst) || 3);
			}
		}

		function loadPreset(key) {
			replaceEditorPoints(parseCurve(st[key]));
			editorDirty = true;
			render();
		}

		function saveCustom() {
			if (validateDraft())
				return;
			const args = [ 'set', 'custom', String(Number(hystInput.value)) ].concat(
				customDraft().map(function(p) { return p[0] + ':' + p[1]; }));
			apply(args);
			editorDirty = false;
		}

		function apply(args) {
			if (busy)
				return;
			busy = true;
			render();
			exec(args).then(function() {
				return self.load();
			}).then(function(data) {
				st = data.status;
				history = data.history || [];
				histTick = 0;
			}).catch(function(err) {
				ui.addNotification(null, E('p', err.message || String(err)), 'error');
			}).then(function() {
				busy = false;
				pendingPct = null;
				render();
			});
		}

		function stepPath(curve, x, y) {
			let d = 'M' + x(T_MIN) + ' ' + y(0);
			let prev = 0;
			curve.forEach(function(pt) {
				d += ' L' + x(pt[0]) + ' ' + y(prev) + ' L' + x(pt[0]) + ' ' + y(pt[1]);
				prev = pt[1];
			});
			return d + ' L' + x(T_MAX) + ' ' + y(prev);
		}

		function drawChart() {
			const W = 1040, H = 270, L = 84, R = 24, T = 14, B = 44;
			curveGeom = { W: W, L: L, R: R };
			const x = function(t) { return (L + (Math.min(T_MAX, Math.max(T_MIN, t)) - T_MIN) / (T_MAX - T_MIN) * (W - L - R)).toFixed(1); };
			const y = function(p) { return (H - B - p / 100 * (H - T - B)).toFixed(1); };
			const temp = Number(st.temp) / 1000;
			const mode = st.mode;
			let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img">';

			for (let p = 0; p <= 100; p += 25)
				s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(p) + '" y2="' + y(p) + '" stroke="currentColor" opacity=".12"/>' +
					'<text x="' + (L - 10) + '" y="' + (Number(y(p)) + 6) + '" font-size="18" text-anchor="end" fill="currentColor" opacity=".8">' + p + '%</text>';
			for (let t = 40; t <= 100; t += 10)
				s += '<text x="' + x(t) + '" y="' + (H - 12) + '" font-size="18" text-anchor="middle" fill="currentColor" opacity=".8">' + t + '°</text>';

			[
				[ 'auto', parseCurve(st.auto_curve), '#5e72e4' ],
				[ 'quiet', parseCurve(st.quiet_curve), '#2dce89' ],
				[ 'custom', validateDraft() ? [] : customDraft(), '#11cdef' ]
			].forEach(function(c) {
				if (!c[1].length)
					return;
				const active = mode === c[0];
				s += '<path d="' + stepPath(c[1], x, y) + '" fill="none" stroke="' + c[2] + '" stroke-width="' + (active ? 3 : 1.5) +
					'" opacity="' + (active ? 1 : 0.35) + '" stroke-linejoin="round"/>';
			});
			if (mode === 'manual') {
				const py = y(Number(st.manual_pct));
				s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + py + '" y2="' + py + '" stroke="#fb8c00" stroke-width="3" stroke-dasharray="6 4"/>';
			}
			if (temp > 0) {
				const lx = x(temp), ly = y(Number(st.pct));
				s += '<line x1="' + lx + '" x2="' + lx + '" y1="' + T + '" y2="' + (H - B) + '" stroke="#f5365c" stroke-width="1.5" stroke-dasharray="4 3"/>' +
					'<circle cx="' + lx + '" cy="' + ly + '" r="5" fill="#f5365c"/>';
			}
			return s + '</svg>';
		}

		const SERIES = [
			{ key: 'temp', name: _('CPU Temperature'), color: '#f97316', unit: '°C' },
			{ key: 'wifi0', name: _('Wi-Fi 1'), color: '#8b5cf6', unit: '°C' },
			{ key: 'wifi1', name: _('Wi-Fi 2'), color: '#06b6d4', unit: '°C' },
			{ key: 'eth', name: _('Ethernet PHY'), color: '#10b981', unit: '°C' },
			{ key: 'pct', name: _('Fan speed'), color: '#5e72e4', unit: '%', dash: '6 4' }
		];

		function visible(key) {
			return hidden.indexOf(key) < 0;
		}

		function fmtAgo(sec) {
			return sec % 3600 === 0 ? (sec / 3600) + 'h' : Math.round(sec / 60) + 'm';
		}

		function fmtClock(ts) {
			const d = new Date(ts * 1000);
			const p = function(n) { return (n < 10 ? '0' : '') + n; };
			return (histRange > 86400 ? (d.getMonth() + 1) + '/' + d.getDate() + ' ' : '') + p(d.getHours()) + ':' + p(d.getMinutes());
		}

		function drawTempHistory() {
			histGeom = null;
			if (!history || !history.length)
				return '<svg viewBox="0 0 1040 270" role="img"><text x="520" y="135" font-size="18" text-anchor="middle" fill="currentColor" opacity=".5">' +
					_('No data yet - waiting for temperature history') + '</text></svg>';

			const W = 1040, H = 270, L = 84, R = 70, T = 14, B = 44;
			const end = Date.now() / 1000;
			const start = end - histRange;
			const gap = Math.max(300, histRange / 360 * 4);

			let minTemp = Infinity, maxTemp = -Infinity;
			SERIES.forEach(function(sr) {
				if (sr.key === 'pct' || !visible(sr.key))
					return;
				history.forEach(function(d) {
					const v = d[sr.key];
					if (v === null)
						return;
					if (v < minTemp) minTemp = v;
					if (v > maxTemp) maxTemp = v;
				});
			});
			if (minTemp === Infinity) {
				minTemp = 40;
				maxTemp = 60;
			}

			const pad = (maxTemp - minTemp) * 0.1;
			minTemp = Math.max(30, minTemp - pad);
			maxTemp = Math.min(100, maxTemp + pad);
			if (maxTemp - minTemp < 10) {
				minTemp = Math.max(30, minTemp - 5);
				maxTemp = Math.min(100, maxTemp + 5);
			}
			// Align to the 5 degree grid so every grid line has a round label.
			minTemp = Math.floor(minTemp / 5) * 5;
			maxTemp = Math.min(100, Math.ceil(maxTemp / 5) * 5);
			if (maxTemp <= minTemp)
				maxTemp = minTemp + 5;

			const x = function(ts) { return (L + (ts - start) / histRange * (W - L - R)).toFixed(1); };
			const y = function(temp) { return (H - B - (temp - minTemp) / (maxTemp - minTemp) * (H - T - B)).toFixed(1); };
			const yf = function(p) { return (H - B - p / 100 * (H - T - B)).toFixed(1); };

			let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img">';
			const txt = '" font-size="18" fill="currentColor" opacity=".8">';

			for (let t = minTemp; t <= maxTemp; t += 5) {
				s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="currentColor" opacity=".12"/>' +
					'<text x="' + (L - 10) + '" y="' + (Number(y(t)) + 6) + '" text-anchor="end' + txt + t + '°C</text>';
			}

			if (visible('pct')) {
				for (let p = 0; p <= 100; p += 25)
					s += '<text x="' + (W - R + 8) + '" y="' + (Number(yf(p)) + 6) + '" text-anchor="start" font-size="18" fill="#5e72e4" opacity=".9">' + p + '%</text>';
			}

			for (let i = 0; i <= 6; i++) {
				const label = i === 6 ? _('Now') : fmtAgo(Math.round(histRange * (6 - i) / 6));
				s += '<text x="' + x(start + histRange * i / 6) + '" y="' + (H - 12) + '" text-anchor="middle' + txt + label + '</text>';
			}

			SERIES.forEach(function(sr) {
				if (!visible(sr.key))
					return;
				const yy = sr.key === 'pct' ? yf : y;
				let path = '', prev = null, count = 0;
				history.forEach(function(d) {
					const v = d[sr.key];
					if (v === null) {
						prev = null;
						return;
					}
					path += (prev === null || d.time - prev > gap ? 'M' : 'L') + x(d.time) + ' ' + yy(v) + ' ';
					prev = d.time;
					count++;
				});
				if (count)
					s += '<path d="' + path + '" fill="none" stroke="' + sr.color + '" stroke-width="' + (sr.key === 'temp' ? 2.5 : 2) + '" stroke-linejoin="round"' +
						(sr.dash ? ' stroke-dasharray="' + sr.dash + '"' : '') + (sr.key === 'pct' ? ' opacity=".85"' : '') + '/>';
			});

			histGeom = { W: W, L: L, R: R, start: start };
			return s + '</svg>';
		}

		function drawHistLegend() {
			el.histLegend.innerHTML = '';
			SERIES.forEach(function(sr) {
				el.histLegend.appendChild(E('span', {
					class: 'tf-toggle' + (visible(sr.key) ? '' : ' off'),
					click: function() {
						hidden = visible(sr.key) ? hidden.concat([ sr.key ]) : hidden.filter(function(k) { return k !== sr.key; });
						window.localStorage.setItem('tr3600-fan.hidden', JSON.stringify(hidden));
						drawHistLegend();
						el.tempHistory.innerHTML = drawTempHistory();
					}
				}, [ E('b', { style: 'background:' + sr.color }), sr.name ]));
			});
		}

		function drawRangeSeg() {
			el.rangeSeg.innerHTML = '';
			RANGES.forEach(function(r) {
				el.rangeSeg.appendChild(E('button', {
					type: 'button',
					class: histRange === r[0] ? 'on' : '',
					click: function() { setRange(r[0]); }
				}, r[1]));
			});
		}

		function setRange(sec) {
			if (sec === histRange)
				return;
			histRange = sec;
			window.localStorage.setItem('tr3600-fan.range', String(sec));
			drawRangeSeg();
			loadHistory(sec).then(function(h) {
				if (sec !== histRange)
					return;
				history = h;
				histTick = 0;
				el.tempHistory.innerHTML = drawTempHistory();
			}).catch(function() {});
		}

		function pctAt(curve, t) {
			let v = 0;
			curve.forEach(function(pt) { if (t >= pt[0]) v = pt[1]; });
			return v;
		}

		function hideCurveTip() {
			el.cGuide.style.display = 'none';
			el.cTip.style.display = 'none';
		}

		function onCurveHover(ev) {
			const svg = el.chart.firstChild;
			if (!curveGeom || !svg)
				return hideCurveTip();
			const rect = svg.getBoundingClientRect();
			const wrap = el.curveWrap.getBoundingClientRect();
			const g = curveGeom;
			const vx = (ev.clientX - rect.left) / rect.width * g.W;
			if (vx < g.L || vx > g.W - g.R)
				return hideCurveTip();

			const t = Math.round(T_MIN + (vx - g.L) / (g.W - g.L - g.R) * (T_MAX - T_MIN));
			const px = (g.L + (t - T_MIN) / (T_MAX - T_MIN) * (g.W - g.L - g.R)) / g.W * rect.width + (rect.left - wrap.left);
			el.cGuide.style.left = px + 'px';
			el.cGuide.style.top = (rect.top - wrap.top) + 'px';
			el.cGuide.style.bottom = 'auto';
			el.cGuide.style.height = rect.height + 'px';
			el.cGuide.style.display = 'block';

			el.cTip.innerHTML = '';
			el.cTip.appendChild(E('div', {}, [ E('b', {}, t + '\u00b0C') ]));
			[
				[ 'auto', _('Automatic'), parseCurve(st.auto_curve), '#5e72e4' ],
				[ 'quiet', _('Quiet'), parseCurve(st.quiet_curve), '#2dce89' ],
				[ 'custom', _('Custom'), validateDraft() ? [] : customDraft(), '#11cdef' ]
			].forEach(function(c) {
				if (!c[2].length)
					return;
				const row = E('div', {}, [ E('i', { style: 'background:' + c[3] }), c[1] + ': ' + pctAt(c[2], t) + '%' ]);
				if (st.mode === c[0])
					row.style.fontWeight = '700';
				el.cTip.appendChild(row);
			});
			if (st.mode === 'manual')
				el.cTip.appendChild(E('div', { style: 'font-weight:700' }, [ E('i', { style: 'background:#fb8c00' }), _('Manual') + ': ' + st.manual_pct + '%' ]));
			el.cTip.style.display = 'block';
			const tipW = el.cTip.offsetWidth;
			const left = px + 14 + tipW > wrap.width ? px - 14 - tipW : px + 14;
			el.cTip.style.left = Math.max(0, left) + 'px';
			el.cTip.style.top = Math.max(0, ev.clientY - wrap.top - el.cTip.offsetHeight / 2) + 'px';
		}

		function hideTip() {
			el.guide.style.display = 'none';
			el.tip.style.display = 'none';
		}

		function onHover(ev) {
			const svg = el.tempHistory.firstChild;
			if (!histGeom || !history.length || !svg)
				return hideTip();

			const rect = svg.getBoundingClientRect();
			const wrap = el.histWrap.getBoundingClientRect();
			const vx = (ev.clientX - rect.left) / rect.width * histGeom.W;
			const plotW = histGeom.W - histGeom.L - histGeom.R;
			if (vx < histGeom.L || vx > histGeom.W - histGeom.R)
				return hideTip();

			const ts = histGeom.start + (vx - histGeom.L) / plotW * histRange;
			let best = history[0];
			history.forEach(function(d) {
				if (Math.abs(d.time - ts) < Math.abs(best.time - ts))
					best = d;
			});
			// Ignore the empty part of the chart (no sample close by).
			if (Math.abs(best.time - ts) > Math.max(300, histRange / 360 * 4))
				return hideTip();

			const px = (histGeom.L + (best.time - histGeom.start) / histRange * plotW) / histGeom.W * rect.width + (rect.left - wrap.left);
			el.guide.style.left = px + 'px';
			el.guide.style.top = (rect.top - wrap.top) + 'px';
			el.guide.style.bottom = 'auto';
			el.guide.style.height = rect.height + 'px';
			el.guide.style.display = 'block';

			el.tip.innerHTML = '';
			el.tip.appendChild(E('div', {}, [ E('b', {}, fmtClock(best.time)) ]));
			SERIES.forEach(function(sr) {
				if (!visible(sr.key) || best[sr.key] === null)
					return;
				const v = sr.unit === '%' ? best[sr.key] : best[sr.key].toFixed(1);
				el.tip.appendChild(E('div', {}, [ E('i', { style: 'background:' + sr.color }), sr.name + ': ' + v + sr.unit ]));
			});
			el.tip.style.display = 'block';
			const tipW = el.tip.offsetWidth;
			const left = px + 14 + tipW > wrap.width ? px - 14 - tipW : px + 14;
			el.tip.style.left = Math.max(0, left) + 'px';
			el.tip.style.top = Math.max(0, ev.clientY - wrap.top - el.tip.offsetHeight / 2) + 'px';
		}


		function parseRules(str) {
			return (str || '').split(/\s+/).filter(Boolean).map(function(r) {
				const m = /^(\d\d:\d\d)-(\d\d:\d\d)=([a-z]+)(?::(\d+))?$/.exec(r);
				return m ? { s: m[1], e: m[2], mode: m[3], pct: m[4] !== undefined ? Number(m[4]) : 0 } : null;
			}).filter(Boolean);
		}

		function ruleArg(r) {
			return r.s + '-' + r.e + '=' + r.mode + (r.mode === 'manual' ? ':' + r.pct : '');
		}

		function modeName(key) {
			return (modes.filter(function(m) { return m[0] === key; })[0] || modes[0])[1];
		}

		function renderSched() {
			const on = st.schedule_enabled === '1';
			const rules = parseRules(st.schedule_rules);
			let status = (on ? _('Enabled') : _('Disabled')) + ' · ' + _('%d rule(s)').format(rules.length);
			if (st.schedule_active === '1')
				status += ' · ' + _('Schedule active: currently running in %s mode.').format(modeName(st.effective_mode));

			el.schedBox.innerHTML = '';
			el.schedBox.appendChild(E('div', { class: 'tf-mode' }, [
				E('h3', {}, _('Schedule')),
				E('div', { class: 'tf-seg' }, [
					E('button', { type: 'button', click: function() { openSchedEditor(); } }, _('Edit rules')),
					E('button', { type: 'button', class: on ? 'on' : '', click: function() {
						apply([ 'set', 'schedule', on ? '0' : '1' ].concat(rules.map(ruleArg)));
					} }, on ? _('Disable schedule') : _('Enable schedule'))
				])
			]));
			el.schedBox.appendChild(E('p', { class: 'tf-desc' }, status));
		}

		function openSchedEditor() {
			const max = Number(st.schedule_max_rules) || 4;
			const draft = parseRules(st.schedule_rules);
			const rowsBox = E('div');
			const msg = E('p', { class: 'tf-warn' });
			const add = E('button', { type: 'button', class: 'tf-action-add' }, _('Add rule'));
			const save = E('button', { type: 'button', class: 'tf-action-save' }, _('Save schedule'));

			function refresh() {
				const err = (function() {
					for (let i = 0; i < draft.length; i++) {
						const r = draft[i];
						if (!r.s || !r.e)
							return _('Please fill in every start and end time.');
						if (r.s === r.e)
							return _('Start and end time must differ.');
						if (r.mode === 'manual' && (!isFinite(r.pct) || r.pct < 0 || r.pct > maxPct || r.pct % step !== 0))
							return _('Manual fan speed must be a multiple of %d%% up to %d%%.').format(step, maxPct);
					}
					return '';
				})();
				msg.textContent = err;
				save.disabled = !!err;
				add.disabled = draft.length >= max;
			}

			function build() {
				rowsBox.innerHTML = '';
				draft.forEach(function(r, i) {
					const pctIn = E('input', { type: 'number', class: 'tf-num', min: '0', max: String(maxPct), step: String(step), value: String(r.pct),
						input: function() { r.pct = Number(this.value); refresh(); } });
					const unit = E('span', { class: 'tf-unit' }, '%');
					pctIn.style.visibility = unit.style.visibility = r.mode === 'manual' ? '' : 'hidden';
					const sel = E('select', { change: function() {
						r.mode = this.value;
						pctIn.style.visibility = unit.style.visibility = r.mode === 'manual' ? '' : 'hidden';
						refresh();
					} }, modes.map(function(m) { return E('option', { value: m[0] }, m[1]); }));
					sel.value = r.mode;

					rowsBox.appendChild(E('div', { class: 'tf-sched-row' }, [
						E('input', { type: 'time', value: r.s, input: function() { r.s = this.value; refresh(); } }),
						E('span', { class: 'tf-unit' }, '→'),
						E('input', { type: 'time', value: r.e, input: function() { r.e = this.value; refresh(); } }),
						sel, pctIn, unit,
						E('button', { type: 'button', class: 'tf-point-remove', title: _('Remove'), click: function() {
							draft.splice(i, 1);
							build();
						} }, '×')
					]));
				});
				refresh();
			}

			add.addEventListener('click', function() {
				draft.push({ s: '22:00', e: '07:00', mode: 'quiet', pct: 0 });
				build();
			});
			save.addEventListener('click', function() {
				ui.hideModal();
				apply([ 'set', 'schedule', st.schedule_enabled === '1' ? '1' : '0' ].concat(draft.map(ruleArg)));
			});

			build();
			ui.showModal(_('Schedule'), [ E('div', { class: 'tf' }, [
				E('p', { class: 'tf-sched-note' },
					_('Within a time window the rule overrides the selected mode; outside every window the selected mode applies. The first matching rule wins.')),
				rowsBox, msg,
				E('div', { class: 'tf-sched-foot' }, [ add, save,
					E('button', { type: 'button', click: function() { ui.hideModal(); } }, _('Cancel')),
					E('span', { class: 'tf-unit' }, _('Router time') + ': ' + (st.time_now || '--:--')) ])
			]) ]);
		}

		function render() {
			const avail = st.available === '1';
			const temp = Number(st.temp) / 1000;
			const pct = Number(st.pct) || 0;
			const pwm = Number(st.pwm) || 0;
			const rpm = Number(st.rpm);

			const svg = function(body) {
				return '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
			};
			const wifi = '<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>';
			const ICONS = {
				temp: svg('<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
				temp_eth: svg('<path d="M4 6h16v9h-3v3H7v-3H4z"/><path d="M8 6v4M12 6v4M16 6v4"/>'),
				temp_wifi0: svg(wifi),
				temp_wifi1: svg(wifi)
			};
			[ [ 'temp', _('CPU'), 1 ], [ 'temp_eth', _('Ethernet') ], [ 'temp_wifi0', 'Wi-Fi 1', 0, '1' ], [ 'temp_wifi1', 'Wi-Fi 2', 0, '2' ] ].forEach(function(x) {
				const v = Number(st[x[0]]) / 1000;
				if (st[x[0]] === undefined || !(v > 0))
					return;
				let n = el.tempNodes[x[0]];
				if (!n) {
					const ic = E('i', { class: 'tf-ico' });
					ic.innerHTML = ICONS[x[0]] + (x[3] ? '<sup>' + x[3] + '</sup>' : '');
					n = el.tempNodes[x[0]] = { b: E('b'), span: null };
					n.span = E('span', { class: x[2] ? 'tf-cpu' : '' }, [ ic, n.b ]);
				}
				n.b.style.color = tempColor(v);
				n.b.textContent = (x[2] ? v.toFixed(1) : v.toFixed(0)) + '\u00b0C';
				n.span.title = x[1] + ' ' + v.toFixed(1) + '\u00b0C';
				if (n.span.parentNode !== el.tempSub)
					el.tempSub.appendChild(n.span);
			});

			el.pct.innerHTML = pct + '<small>%</small>';
			el.pctSub.textContent = pct === 0 ? _('Fan stopped') : _('Target fan speed');

			el.pwm.innerHTML = pwm + '<small> / 255</small>';
			el.pwmSub.textContent = rpm > 0 ? _('PWM value') + ' · ' + rpm + ' RPM' : _('PWM value');

			el.seg.innerHTML = '';
			modes.forEach(function(m) {
				const attrs = {
					type: 'button',
					class: st.mode === m[0] ? 'on' : '',
					click: function() {
						if (st.mode === m[0])
							return;
						if (m[0] === 'manual')
							apply([ 'set', 'manual', String(st.manual_pct) ]);
						else if (m[0] === 'custom')
							apply([ 'set', 'custom', String(Number(st.custom_hyst) || 3) ].concat(
								parseCurve(st.custom_curve).map(function(p) { return p[0] + ':' + p[1]; })));
						else
							apply([ 'set', m[0] ]);
					}
				};

				// Clicks during an in-flight request are ignored by apply(); only disable when no fan exists, to avoid flicker.
				if (!avail)
					attrs.disabled = true;
				el.seg.appendChild(E('button', attrs, m[1]));
			});
			el.desc.textContent = (modes.filter(function(m) { return m[0] === st.mode; })[0] || modes[0])[2];
			renderSched();

			sliderBox.style.display = st.mode === 'manual' ? 'flex' : 'none';
			slider.disabled = !avail;
			if (!dragging) {
				const shown = pendingPct !== null ? pendingPct : st.manual_pct;
				slider.value = shown;
				sliderVal.textContent = shown + '%';
			}

			el.chart.innerHTML = drawChart();
			el.tempHistory.innerHTML = drawTempHistory();

			editor.style.display = st.mode === 'custom' ? '' : 'none';
			syncEditor();
			const err = validateDraft();
			editorMsg.textContent = err;
			saveBtn.disabled = !avail || busy || !!err;

			el.warn.textContent = avail ? '' : _('The PWM fan cooling device was not detected.');
		}

		slider.addEventListener('input', function() {
			dragging = true;
			sliderVal.textContent = slider.value + '%';
		});
		slider.addEventListener('change', function() {
			dragging = false;
			pendingPct = Number(slider.value);
			apply([ 'set', 'manual', slider.value ]);
		});

		el.curveWrap = E('div', { class: 'tf-hist-wrap' }, [ el.chart, el.cGuide, el.cTip ]);
		el.curveWrap.addEventListener('mousemove', onCurveHover);
		el.curveWrap.addEventListener('mouseleave', hideCurveTip);
		el.histWrap = E('div', { class: 'tf-hist-wrap' }, [ el.tempHistory, el.guide, el.tip ]);
		el.histWrap.addEventListener('mousemove', onHover);
		el.histWrap.addEventListener('mouseleave', hideTip);
		drawRangeSeg();
		drawHistLegend();
		buildEditor();
		render();
		poll.add(function() {
			if (busy)
				return;
			// History only changes every 30s, so reload it every 10th status poll.
			histTick++;
			const reloadHist = histTick >= 10;
			return Promise.all([ loadStatus(), reloadHist ? loadHistory(histRange) : Promise.resolve(null) ]).then(function(res) {
				st = res[0];
				if (res[1]) {
					history = res[1];
					histTick = 0;
				}
				render();
			});
		}, 3);

		return E('div', { class: 'tf' }, [
			E('style', {}, CSS),
			E('h2', {}, _('Fan Control')),
			el.warn,
			E('div', { class: 'tf-dashboard' }, [
				E('div', { class: 'tf-card tf-stat' }, [ E('h3', {}, _('Current temperature')), el.tempSub ]),
				E('div', { class: 'tf-card tf-stat tf-center' }, [ E('h3', {}, _('Fan speed')), el.pct, el.pctSub ]),
				E('div', { class: 'tf-card tf-stat tf-center' }, [ E('h3', {}, _('PWM output')), el.pwm, el.pwmSub ]),
				E('div', { class: 'tf-card tf-mode-panel' }, [
					E('div', { class: 'tf-mode' }, [ E('h3', {}, _('Mode')), el.seg ]), el.desc, sliderBox
				]),
				E('div', { class: 'tf-card tf-sched' }, [ el.schedBox ])
			]),
			editor,
			E('div', { class: 'tf-charts-row' }, [
				E('div', { class: 'tf-card tf-chart-card' }, [
					E('h3', {}, _('Fan curve')),
					el.curveWrap,
					E('div', { class: 'tf-legend' }, [
						E('span', {}, [ E('b', { style: 'background:#5e72e4' }), _('Automatic') ]),
						E('span', {}, [ E('b', { style: 'background:#2dce89' }), _('Quiet') ]),
						E('span', {}, [ E('b', { style: 'background:#11cdef' }), _('Custom') ]),
						E('span', {}, [ E('b', { style: 'background:#f5365c' }), _('Current') ])
					])
				]),
				E('div', { class: 'tf-card tf-chart-card' }, [
					E('div', { class: 'tf-head' }, [ E('h3', {}, _('Temperature history')), el.rangeSeg ]),
					el.histWrap,
					el.histLegend
				])
			])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
