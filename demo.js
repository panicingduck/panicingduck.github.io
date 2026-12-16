// Three short, assisted demos based on the opening Classic Pack boards.
// Every move stays on this page. The demo never touches the game's save data.
(() => {
  'use strict';
  const stages = [
    ['First Light', [[1,0,5,10,15,20,21,22,23],[2,3,8,13,12],[4,9,14],[7,6,11,16,17],[18,19,24]], [1]],
    ['Side Street', [[6,7,8,13],[9,4,3,2,1,0,5],[18,19,14],[24,23,22,17,16],[21,20,15,10,11,12]], [0,1]],
    ['Roundabout', [[18,17,16,11,10,5],[12,13,14,19,24,23],[8,7,6,1,0],[2,3,4,9],[15,20,21,22]], [0,1,2]]
  ];
  const colors = ['#ff3876','#51a4ff','#95ed2b','#bf72ff','#00dfef'];
  const names = ['pink','blue','green','purple','cyan'];
  const get = id => document.getElementById(id);
  const grid = get('grid'), art = get('art'), hint = get('instruction');
  const retry = get('retry'), advance = get('advance');
  const x = i => i % 5 * 100 + 50, y = i => Math.floor(i / 5) * 100 + 50;
  const line = path => path.map(cell => x(cell)+','+y(cell)).join(' ');
  let level = 0, paths, missing, active, pointer;
  function draw() {
    pointer = active = null;
    const [name, routes, blanks] = stages[level];
    paths = routes;
    missing = new Set(blanks);
    retry.hidden = false;
    advance.hidden = true;
    get('demo-title').textContent = name;
    document.querySelectorAll('.steps i').forEach((dot,i) => dot.classList.toggle('lit', i <= level));
    grid.querySelectorAll('button').forEach(button=>button.remove());
    art.innerHTML = Array.from({length:25},(_,i) =>
      '<rect x="'+(x(i)-48)+'" y="'+(y(i)-48)+'" rx="7" width="96" height="96" fill="#273e69"/>').join('');
    for (const [i,route] of paths.entries()) {
      const color = colors[i], open = missing.has(i);
      art.insertAdjacentHTML('beforeend','<polyline id="path-'+i+'" stroke="'+color+'" points="'+(open?'':line(route))+'"/>');
      for (const cell of [route[0],route.at(-1)]) {
        const left = x(cell)-35, top = y(cell)-35;
        art.insertAdjacentHTML('beforeend','<g fill="'+color+'"><rect x="'+left+'" y="'+(top+4)+'" width="70" height="70" rx="12" filter="brightness(.75)"/><rect x="'+left+'" y="'+top+'" width="70" height="67" rx="12"/></g>');
        if (!open) continue;
        const button = document.createElement('button');
        button.className = 'source';
        button.dataset.cell = cell;
        button.dataset.index = i;
        button.style.left = x(cell)/5 + '%';
        button.style.top = y(cell)/5 + '%';
        button.setAttribute('aria-label', 'Connect '+names[i]+' from row '+(Math.floor(cell/5)+1)+', column '+(cell%5+1));
        button.addEventListener('click', e => {
          // Keyboard, assistive input, or two endpoint taps are alternatives to dragging.
          if (!e.detail) tap(i,cell);
        });
        grid.appendChild(button);
      }
    }
    tell();
  }
  function tell() {
    if (!missing.size) {
      hint.textContent = 'Perfect clear!';
      advance.textContent = level === stages.length-1 ? 'Play again' : 'Next puzzle';
      advance.hidden = false;
    } else {
      hint.textContent = active ? 'Reach the other '+names[active.i]+' tile' :
        missing.size === 1 ? 'Drag or tap the '+names[[...missing][0]]+' tiles' : 'Connect the last '+missing.size+' pairs';
    }
  }
  function tap(i,cell) {
    if (active?.i === i && active.route.at(-1) === cell) {
      complete();
      return;
    }
    if (active) get('path-'+active.i).setAttribute('points','');
    const route = paths[i][0] === cell ? paths[i] : paths[i].slice().reverse();
    active = { i, route, end:0 };
    grid.querySelectorAll('.source').forEach(b => b.classList.toggle('selected', Number(b.dataset.cell) === cell));
    tell();
  }
  function complete() {
    const {i, route} = active;
    const path = get('path-'+i);
    path.setAttribute('points',line(route));
    const removal = [...grid.querySelectorAll('.source')].filter(b=>Number(b.dataset.index)===i);
    const keyboard = removal.includes(document.activeElement);
    removal.forEach(b => b.remove());
    missing.delete(i);
    active = null;
    tell();
    if (keyboard) (grid.querySelector('.source') || advance).focus({preventScroll:true});
  }
  function drag(e) {
    if (!active || pointer !== e.pointerId) return;
    const bounds = grid.getBoundingClientRect();
    const u = 5*(e.clientX-bounds.left)/bounds.width, v = 5*(e.clientY-bounds.top)/bounds.height;
    if (u < 0 || v < 0 || u >= 5 || v >= 5) return;
    const step = active.route.indexOf(Math.floor(u) + Math.floor(v)*5);
    if (step < 0 || step === active.end) return;
    if (step === active.route.length-1) return complete();
    active.end = step;
    get('path-'+active.i).setAttribute('points',line(active.route.slice(0,step+1)));
  }
  grid.addEventListener('pointerdown', e => {
    if (pointer !== null || e.button!==0) return;
    const chosen = e.target.closest('.source');
    if (!chosen && !active) return;
    e.preventDefault();
    pointer = e.pointerId;
    grid.setPointerCapture(pointer);
    if (chosen) tap(Number(chosen.dataset.index),Number(chosen.dataset.cell));
    else drag(e);
  });
  grid.addEventListener('pointermove',drag);
  grid.addEventListener('pointerup',e => {
    if (pointer === e.pointerId) { drag(e); pointer = null; }
  });
  grid.addEventListener('lostpointercapture',e=>{ if(pointer===e.pointerId) pointer = null; });
  retry.addEventListener('click',draw);
  advance.addEventListener('click', () => {
    level = (level + 1) % stages.length;
    draw();
    grid.querySelector('.source').focus({preventScroll:true});
  });
  draw();

})();
