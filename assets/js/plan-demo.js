/*! R3QBOT concept demo engine (sample data only, NOT the R3QBOT application).
   Markup: [data-plan-demo] containing svg .room rects, [data-out=*] outputs, [data-act=scale|approve|reject] buttons. */
(function () {
  document.querySelectorAll('[data-plan-demo]').forEach(function (root) {
    var rooms = Array.prototype.slice.call(root.querySelectorAll('.room'));
    var state = {}; rooms.forEach(function (r) { state[r.dataset.id] = 'draft'; });
    var scaleOk = root.hasAttribute('data-scale-confirmed'), current = null;
    function out(k, v) { root.querySelectorAll('[data-out="' + k + '"]').forEach(function (e) { e.textContent = v; }); }
    function log(msg) { var l = root.querySelector('[data-out-log]'); if (!l) return; var li = document.createElement('li'); li.textContent = msg; l.prepend(li); }
    function qty(r) { return (parseFloat(r.dataset.w) * parseFloat(r.dataset.d)).toFixed(2); }
    function render() {
      root.classList.toggle('scale-ok', scaleOk);
      var r = current, s = r ? state[r.dataset.id] : null;
      out('name', r ? r.dataset.name : 'Select a room');
      out('qty', r ? (scaleOk ? qty(r) + ' m²' : 'Scale not confirmed') : '—');
      out('calc', r && scaleOk ? parseFloat(r.dataset.w).toFixed(3) + ' × ' + parseFloat(r.dataset.d).toFixed(3) + ' m' : '');
      out('class', r ? r.dataset.class : ''); out('origin', r ? r.dataset.origin : ''); out('conf', r ? r.dataset.conf : '');
      out('status', !r ? '' : !scaleOk ? 'Blocked: confirm scale' : s === 'ok' ? 'Approved' : s === 'rej' ? 'Rejected, redraw' : 'In review');
      root.setAttribute('data-status', !r ? 'none' : !scaleOk ? 'blocked' : s);
      var a = root.querySelector('[data-act=approve]'), j = root.querySelector('[data-act=reject]');
      if (a) a.disabled = !r || !scaleOk || s === 'ok'; if (j) j.disabled = !r || !scaleOk || s === 'rej';
      rooms.forEach(function (x) { x.setAttribute('aria-pressed', String(x === r)); x.classList.toggle('appr', state[x.dataset.id] === 'ok'); });
      var ok = rooms.filter(function (x) { return state[x.dataset.id] === 'ok'; });
      out('progress', ok.length + ' of ' + rooms.length + ' rooms approved' + (ok.length ? ', ' + ok.reduce(function (t, x) { return t + parseFloat(qty(x)); }, 0).toFixed(2) + ' m² total' : ''));
      var sb = root.querySelector('[data-act=scale]'); if (sb) { sb.disabled = scaleOk; sb.textContent = scaleOk ? 'Scale confirmed, 1:100' : 'Confirm scale against 5 000'; }
    }
    function select(r) { current = r; render(); }
    rooms.forEach(function (r) {
      r.addEventListener('click', function () { select(r); });
      r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(r); } });
    });
    root.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.act;
        if (k === 'scale') { scaleOk = true; log('Scale confirmed 1:100 against printed 5 000 dimension'); }
        else if (current) { state[current.dataset.id] = k === 'approve' ? 'ok' : 'rej'; log(current.dataset.name + (k === 'approve' ? ' ' + qty(current) + ' m² approved by QS' : ' rejected, returned for manual edit')); }
        render();
      });
    });
    select(rooms[1]);
  });
})();
