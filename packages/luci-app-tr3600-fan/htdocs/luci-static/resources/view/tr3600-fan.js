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
.tf-dashboard { display: grid; gap: 12px; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-bottom: 12px; }
.tf-card { background: var(--tf-bg); border: 1px solid var(--tf-bd); border-radius: 8px; padding: 16px 18px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
.tf-card h3 { margin: 0 !important; padding: 0 !important; border: 0 !important; font-size: 13px; font-weight: 600; line-height: 1.4; color: var(--tf-mut); }
.tf-stat { min-height: 88px; display: flex; flex-direction: column; justify-content: space-between; }
.tf-big { font-size: 30px; font-weight: 700; line-height: 1.05; }
.tf-big small { font-size: 16px; font-weight: 500; margin-left: 2px; color: var(--tf-mut); }
.tf-sub { font-size: 12px; color: var(--tf-mut); }
.tf-bar { height: 6px; border-radius: 3px; background: var(--tf-bd); margin-top: 6px; overflow: hidden; }
.tf-bar > i { display: block; height: 100%; border-radius: 4px; background: var(--tf-pri); transition: width .4s; }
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

return view.extend({
	load: function() {
		return Promise.all([
			exec([ 'get' ]).then(parseStatus),
			exec([ 'history' ]).then(function(output) {
				return (output || '').trim().split(/\n/).filter(Boolean).map(function(line) {
					const parts = line.trim().split(/\s+/);
					return {
						time: Number(parts[0]),
						temp: Number(parts[1]),
						pct: Number(parts[2])
					};
				});
			})
		]).then(function(results) {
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

		const step = Number(st.step) || 5;
		const maxPct = Number(st.max_pct) || 100;

		const el = {
			temp: E('div', { class: 'tf-big' }),
			tempSub: E('div', { class: 'tf-sub' }),
			pct: E('div', { class: 'tf-big' }),
			pctSub: E('div', { class: 'tf-sub' }),
			bar: E('i'),
			pwm: E('div', { class: 'tf-big' }),
			pwmSub: E('div', { class: 'tf-sub' }),
			seg: E('div', { class: 'tf-seg' }),
			desc: E('p', { class: 'tf-desc' }),
			chart: E('div', { class: 'tf-chart' }),
			tempHistory: E('div', { class: 'tf-chart' }),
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

		function drawTempHistory() {
			if (!history || !history.length)
				return '<svg viewBox="0 0 1040 270" role="img"><text x="520" y="135" font-size="18" text-anchor="middle" fill="currentColor" opacity=".5">' +
					_('No data yet - waiting for temperature history') + '</text></svg>';

			const W = 1040, H = 270, L = 84, R = 36, T = 14, B = 44;
			const now = Date.now() / 1000;
			const start = now - 86400;  // 24 hours ago

			// Find temp range
			let minTemp = Infinity, maxTemp = -Infinity;
			history.forEach(function(d) {
				const t = d.temp / 1000;
				if (t < minTemp) minTemp = t;
				if (t > maxTemp) maxTemp = t;
			});

			// Add padding to range
			const range = maxTemp - minTemp;
			minTemp = Math.max(30, minTemp - range * 0.1);
			maxTemp = Math.min(100, maxTemp + range * 0.1);
			if (maxTemp - minTemp < 10) {
				minTemp = Math.max(30, minTemp - 5);
				maxTemp = Math.min(100, maxTemp + 5);
			}
			// Align to the 5 degree grid so every grid line has a round label.
			minTemp = Math.floor(minTemp / 5) * 5;
			maxTemp = Math.min(100, Math.ceil(maxTemp / 5) * 5);

			const x = function(ts) { return (L + (ts - start) / 86400 * (W - L - R)).toFixed(1); };
			const y = function(temp) { return (H - B - (temp - minTemp) / (maxTemp - minTemp) * (H - T - B)).toFixed(1); };

			let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img">';

			// Grid and labels - temperature
			for (let t = minTemp; t <= maxTemp; t += 5) {
				s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="currentColor" opacity=".12"/>' +
					'<text x="' + (L - 10) + '" y="' + (Number(y(t)) + 6) + '" font-size="18" text-anchor="end" fill="currentColor" opacity=".8">' + t + '°C</text>';
			}

			// Grid and labels - time (every 4 hours)
			for (let h = 0; h <= 24; h += 4) {
				const ts = start + h * 3600;
				const timeLabel = h === 0 ? '24h' : h === 24 ? _('Now') : (24 - h) + 'h';
				s += '<text x="' + x(ts) + '" y="' + (H - 12) + '" font-size="18" text-anchor="middle" fill="currentColor" opacity=".8">' + timeLabel + '</text>';
			}

			// Draw temperature line
			let path = '';
			history.forEach(function(d, i) {
				const px = x(d.time);
				const py = y(d.temp / 1000);
				path += (i === 0 ? 'M' : ' L') + px + ' ' + py;
			});

			if (path) {
				s += '<path d="' + path + '" fill="none" stroke="#f97316" stroke-width="2" stroke-linejoin="round"/>';

				// Draw dots on data points (sample every 20 to avoid clutter)
				history.forEach(function(d, i) {
					if (i % 20 === 0 || i === history.length - 1) {
						s += '<circle cx="' + x(d.time) + '" cy="' + y(d.temp / 1000) + '" r="2.5" fill="#f97316"/>';
					}
				});
			}

			return s + '</svg>';
		}

		function render() {
			const avail = st.available === '1';
			const temp = Number(st.temp) / 1000;
			const pct = Number(st.pct) || 0;
			const pwm = Number(st.pwm) || 0;
			const rpm = Number(st.rpm);

			el.temp.style.color = tempColor(temp);
			el.temp.innerHTML = temp > 0 ? temp.toFixed(1) + '<small>°C</small>' : '--';
			el.tempSub.textContent = _('CPU temperature');

			el.pct.innerHTML = pct + '<small>%</small>';
			el.pctSub.textContent = pct === 0 ? _('Fan stopped') : _('Target fan speed');
			el.bar.style.width = pct + '%';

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

		buildEditor();
		render();
		poll.add(function() {
			if (busy)
				return;
			return self.load().then(function(data) {
				st = data.status;
				history = data.history || [];
				render();
			});
		}, 3);

		return E('div', { class: 'tf' }, [
			E('style', {}, CSS),
			E('h2', {}, _('Fan Control')),
			el.warn,
			E('div', { class: 'tf-dashboard' }, [
				E('div', { class: 'tf-card tf-stat' }, [ E('h3', {}, _('Temperature')), el.temp, el.tempSub ]),
				E('div', { class: 'tf-card tf-stat' }, [ E('h3', {}, _('Fan speed')), el.pct, el.pctSub, E('div', { class: 'tf-bar' }, el.bar) ]),
				E('div', { class: 'tf-card tf-stat' }, [ E('h3', {}, _('PWM output')), el.pwm, el.pwmSub ]),
				E('div', { class: 'tf-card tf-mode-panel' }, [
					E('div', { class: 'tf-mode' }, [ E('h3', {}, _('Mode')), el.seg ]), el.desc, sliderBox
				])
			]),
			editor,
			E('div', { class: 'tf-charts-row' }, [
				E('div', { class: 'tf-card tf-chart-card' }, [
					E('h3', {}, _('Fan curve')),
					el.chart,
					E('div', { class: 'tf-legend' }, [
						E('span', {}, [ E('b', { style: 'background:#5e72e4' }), _('Automatic') ]),
						E('span', {}, [ E('b', { style: 'background:#2dce89' }), _('Quiet') ]),
						E('span', {}, [ E('b', { style: 'background:#11cdef' }), _('Custom') ]),
						E('span', {}, [ E('b', { style: 'background:#f5365c' }), _('Current') ])
					])
				]),
				E('div', { class: 'tf-card tf-chart-card' }, [
					E('h3', {}, _('Temperature history (24h)')),
					el.tempHistory,
					E('div', { class: 'tf-legend' }, [
						E('span', {}, [ E('b', { style: 'background:#f97316' }), _('CPU Temperature') ])
					])
				])
			])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
