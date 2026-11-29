
(function(){
  var screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));
  var curtainEl = document.getElementById('curtain');
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dots a'));
  var activeIdx = -1;
  var scheduled = false;
  var locked = false;
  var acc = 0;
  var holdReveal = false;   /* 黑幕期间先按住入场，等幕布退掉再演 */
  var inkEl = document.getElementById('s5ink');
  var mx = window.innerWidth / 2, my = window.innerHeight / 2;
  var tiltRaf = false;
  var rootEl = document.documentElement;
  var bootEl = document.getElementById('boot');
  var bootNum = document.getElementById('bootNum');
  var bootBar = document.getElementById('bootBar');
  var cursorEl = document.getElementById('cursor');
  var pmNum = document.getElementById('pmNum');
  var pmBar = document.getElementById('pmBar');
  var paperBuilt = false;

  /* 背景巨字：整块面板绕 X/Y 轴倾（不改字形），再跟着指针小幅平移 */
  function applyTilt(){
    if(compact() || REDUCED) return;
    var nx = Math.max(-1, Math.min(1, mx / (window.innerWidth || 1) * 2 - 1));
    var ny = Math.max(-1, Math.min(1, my / (window.innerHeight || 1) * 2 - 1));
    rootEl.style.setProperty('--tilt-ry', (nx * 5).toFixed(2) + 'deg');
    rootEl.style.setProperty('--tilt-rx', (ny * 3.6).toFixed(2) + 'deg');
    rootEl.style.setProperty('--tilt-px', (nx * 20).toFixed(1) + 'px');
    rootEl.style.setProperty('--tilt-py', (ny * 11).toFixed(1) + 'px');
  }

  /* 方块光标：带一点阻尼跟随，落在可交互元素上时放大成 lime + 出标签 */
  var cursorOn = cursorEl && window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var cxp = mx, cyp = my, cursorRaf = false;
  function cursorLoop(){
    cxp += (mx - cxp) * 0.24;
    cyp += (my - cyp) * 0.24;
    cursorEl.style.setProperty('--cx', cxp.toFixed(1) + 'px');
    cursorEl.style.setProperty('--cy', cyp.toFixed(1) + 'px');
    if(Math.abs(mx - cxp) > 0.4 || Math.abs(my - cyp) > 0.4){
      requestAnimationFrame(cursorLoop);
    } else {
      cursorRaf = false;
    }
  }

  window.addEventListener('pointermove', function(e){
    mx = e.clientX;
    my = e.clientY;
    if(cursorOn && !REDUCED && !compact()){
      var hit = e.target && e.target.closest ? e.target.closest('a,button,.game,.post,.career__item,.log__row,.dots a,summary') : null;
      cursorEl.classList.toggle('is-hot', !!hit);
      if(!cursorRaf){ cursorRaf = true; requestAnimationFrame(cursorLoop); }
    }
    if(tiltRaf) return;
    tiltRaf = true;
    requestAnimationFrame(function(){ tiltRaf = false; applyTilt(); });
  }, {passive:true});
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function vh(){ return window.innerHeight || 1; }
  function compact(){ return window.innerWidth <= 900; }
  function curIdx(){ return Math.round(window.pageYOffset / vh()); }

  function reveal(s){
    if(s.dataset.rev) return;
    s.dataset.rev = '1';
    var step = s.id === 's5' ? 34 : 70;   /* 末屏条目多，错峰压紧，整体更快到位 */
    var items = s.querySelectorAll('[data-rv]');
    for(var j = 0; j < items.length; j++){
      items[j].style.transitionDelay = (j * step) + 'ms';
      items[j].classList.add('in');
    }
    if(!REDUCED){
      var vals = s.querySelectorAll('.stat__value');
      for(var k = 0; k < vals.length; k++) countUp(vals[k]);
    }
  }

  /* 数字滚上去，比直接静止显示多一口气 */
  function countUp(el){
    if(el.dataset.counted) return;
    if(!el.dataset.raw) el.dataset.raw = el.textContent;
    el.dataset.counted = '1';
    var m = el.dataset.raw.match(/^(\D*)(\d+(?:\.\d+)?)([\s\S]*)$/);
    if(!m) return;
    var pre = m[1], post = m[3], target = parseFloat(m[2]);
    var dec = (m[2].split('.')[1] || '').length;
    var pad = m[2].charAt(0) === '0' ? m[2].split('.')[0].length : 0;
    var t0 = null, dur = 900;
    function frame(ts){
      if(t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      var v = target * (1 - Math.pow(1 - k, 3));
      var str = v.toFixed(dec);
      if(pad){ var ps = str.split('.'); ps[0] = ('0000' + ps[0]).slice(-pad); str = ps.join('.'); }
      el.textContent = k < 1 ? pre + str + post : pre + m[2] + post;
      if(k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* 屏彻底看不见后复位，下次翻回来再演一遍 */
  function reset(s){
    delete s.dataset.rev;
    var items = s.querySelectorAll('[data-rv]');
    for(var j = 0; j < items.length; j++){
      items[j].classList.remove('in');
      items[j].style.transitionDelay = '';
    }
    var vals = s.querySelectorAll('.stat__value');
    for(var k = 0; k < vals.length; k++){
      if(vals[k].dataset.raw) vals[k].textContent = vals[k].dataset.raw;
      delete vals[k].dataset.counted;
    }
  }

  /* 变亮的屏延迟 160ms 再开始淡入，让旧屏先退干净，避免两屏同时半透明 */
  function setOpacity(s, o){
    var prev = s.dataset.o ? parseFloat(s.dataset.o) : 1;
    if(o > prev + 0.02) s.style.transitionDelay = '160ms';
    else if(o < prev - 0.02) s.style.transitionDelay = '0ms';
    s.dataset.o = o;
    s.style.opacity = o;
  }

  /* 白纸层克隆一份同款内容（黑字版），让"翻下来先是白的"是一张真的白页 */
  function buildPaper(){
    if(paperBuilt || !inkEl) return;
    paperBuilt = true;
    var paperLayer = document.querySelector('.s5-paper');
    var srcInner = inkEl.querySelector('.inner');
    if(!paperLayer || !srcInner) return;
    var cp = srcInner.cloneNode(true);
    cp.removeAttribute('id');
    paperLayer.appendChild(cp);
  }

  function update(){
    scheduled = false;

    /* 快到 05 才克隆白纸层，首屏少解析一份 DOM；减弱动效时不克隆 */
    if(!paperBuilt && !compact() && !REDUCED && window.pageYOffset / vh() >= 3.35) buildPaper();

    /* 印厂记号层：页码与底部进度 */
    var total = screens.length - 1;
    if(total > 0){
      var prog = window.pageYOffset / (vh() * total);
      prog = Math.max(0, Math.min(1, prog));
      if(pmBar) pmBar.style.width = (prog * 100).toFixed(2) + '%';
      if(pmNum){
        var idx = Math.min(total, Math.max(0, Math.round(window.pageYOffset / vh())));
        pmNum.textContent = (idx < 10 ? '0' : '') + idx;
      }
    }

    if(compact()){
      screens.forEach(function(s){
        s.style.opacity = '';
        s.style.visibility = '';
        s.style.pointerEvents = '';
        s.style.transitionDelay = '';
        s.style.transform = '';
        reveal(s);
      });
      if(curtainEl) curtainEl.style.opacity = '';
      return;
    }

    var jumping = screens[0].classList.contains('jump');   /* 跳页淡出期间不让旧屏瞬间消失 */
    var p = window.pageYOffset / vh();
    var idx = Math.max(0, Math.min(screens.length - 1, Math.round(p)));

    var LAST = screens.length - 1;
    var ct = p - (LAST - 1);   /* 04 → 05 这一段：0 = 白稿，1 = 黑稿 */

    screens.forEach(function(s, i){
      var x = p - i, o;
      if(i === LAST){
        /* 黑幕全黑之后才把黑稿亮起，幕布退掉时页面已经就位；同时用负位移抵消 sticky 的自然上滑 */
        o = ct >= 0.45 ? 1 : 0;
        s.style.transform = p < LAST ? 'translateY(' + (p - LAST) * 100 + '%)' : '';
      } else if(i === LAST - 1){
        o = 1;   /* 白稿不再自己淡出，交给黑幕压暗，避免「页面变淡 + 黑罩」双重发灰 */
        s.style.transform = '';
        /* 它永远不会淡到 0，所以必须靠位置判断离开，否则第二次进来就不演了 */
        if(x < -0.55 && !jumping) reset(s);
      } else {
        o = x <= 0 ? 1 + x / 0.5 : 1 - x / 0.5;
        o = o < 0 ? 0 : (o > 1 ? 1 : o);
        s.style.transform = '';
      }
      setOpacity(s, o);
      s.style.visibility = (jumping || o >= 0.02) ? 'visible' : 'hidden';
      s.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      if(Math.abs(x) < 0.6 && !holdReveal) reveal(s);
      else if(o <= 0.001 && !jumping) reset(s);
      if(i === LAST - 1 && p >= LAST && !jumping) reset(s);
    });

    if(idx !== activeIdx){
      activeIdx = idx;
      dots.forEach(function(dot, k){ dot.classList.toggle('on', k === idx); });
    }
  }

  function inkRadius(){
    var w = window.innerWidth, h = window.innerHeight;
    var dx = Math.max(mx, w - mx), dy = Math.max(my, h - my);
    return Math.ceil(Math.sqrt(dx * dx + dy * dy)) + 80;
  }

  /* 05 的墨迹转场：白纸 → 从实时鼠标位置圆形扩散成黑页；回程把圆收回去 */
  function inkTo(target){
    locked = true;
    acc = 0;
    var next = screens[target];

    function settle(){
      next.style.transition = 'none';
      next.dataset.o = '1';
      next.style.opacity = '1';
      void next.offsetHeight;
      update();
      next.style.transition = '';
    }

    /* 减弱动效时直接切页，但仍然把圆形裁切拉满/清零，别把黑页裁没了 */
    if(REDUCED){
      inkEl.style.transition = 'none';
      inkEl.style.clipPath = target === 5
        ? 'circle(' + inkRadius() + 'px at ' + mx + 'px ' + my + 'px)'
        : 'circle(0px at 50% 50%)';
      window.scrollTo(0, target * vh());
      settle();
      holdReveal = false;
      update();
      locked = false;
      return;
    }

    if(target === 5){
      holdReveal = true;
      inkEl.style.transition = 'none';
      inkEl.style.clipPath = 'circle(0px at ' + mx + 'px ' + my + 'px)';
      window.scrollTo(0, target * vh());
      settle();                                  /* 先把白纸立住，让人看到"这页本来是白的" */
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          inkEl.style.transition = '';
          inkEl.style.clipPath = 'circle(' + inkRadius() + 'px at ' + mx + 'px ' + my + 'px)';
          setTimeout(function(){
            holdReveal = false;
            update();                            /* 墨刚铺开就放行，图文跟着墨一起到位 */
          }, 100);
          setTimeout(function(){ locked = false; }, 640);
        });
      });
    } else {
      holdReveal = true;
      inkEl.style.transition = '';
      inkEl.style.clipPath = 'circle(0px at ' + mx + 'px ' + my + 'px)';
      setTimeout(function(){
        window.scrollTo(0, target * vh());
        settle();
        holdReveal = false;
        update();
        setTimeout(function(){ locked = false; }, 140);
      }, 700);
    }
  }

  /* 整屏跳转：位移是瞬时的（屏本身被 sticky 钉住，看不出移动），过渡交给透明度 */
  function goTo(target){
    if(locked) return;
    target = Math.max(0, Math.min(screens.length - 1, target));
    var from = window.pageYOffset;
    if(Math.abs(from - target * vh()) < 4) return;
    var fromIdx = Math.round(from / vh());
    /* 04 ↔ 05 走墨迹扩散，其余仍是淡入淡出 */
    if(inkEl && !compact() && ((fromIdx === 4 && target === 5) || (fromIdx === 5 && target === 4))){
      inkTo(target);
      return;
    }
    locked = true;
    screens.forEach(function(s){ s.classList.add('jump'); });
    window.scrollTo(0, target * vh());
    acc = 0;
    setTimeout(function(){ locked = false; }, 380);
    setTimeout(function(){
      screens.forEach(function(s){ s.classList.remove('jump'); });
      update();                       /* 过渡结束，重新按最终透明度收掉不该显示的屏 */
    }, 460);
  }

  /* 滚轮：累积到一个阈值就翻一屏，翻完锁 380ms */
  window.addEventListener('wheel', function(e){
    if(compact()) return;
    if(Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    if(locked) return;
    acc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
    if(Math.abs(acc) < 20) return;
    goTo(curIdx() + (acc > 0 ? 1 : -1));
  }, {passive:false});

  /* 键盘：方向键 / PageUp / PageDown / 空格 / Home / End */
  window.addEventListener('keydown', function(e){
    if(compact()) return;
    var t = e.target;
    if(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    var k = e.key;
    if(k === 'ArrowDown' || k === 'PageDown'){
      e.preventDefault(); goTo(curIdx() + 1);
    } else if(k === 'ArrowUp' || k === 'PageUp'){
      e.preventDefault(); goTo(curIdx() - 1);
    } else if(k === 'Home'){
      e.preventDefault(); goTo(0);
    } else if(k === 'End'){
      e.preventDefault(); goTo(screens.length - 1);
    } else if(k === ' '){
      if(t && t.closest && t.closest('a,button')) return;
      e.preventDefault(); goTo(curIdx() + 1);
    }
  });

  /* 右侧方块导航 */
  dots.forEach(function(dot, i){
    dot.addEventListener('click', function(e){ e.preventDefault(); goTo(i); });
  });

  window.addEventListener('scroll', function(){
    if(scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }, {passive:true});

  window.addEventListener('resize', function(){
    if(scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  });

  /* 白纸层懒克隆在上面 buildPaper()，初始化时不再复制整屏 */
  var bootActive = !!bootEl && !REDUCED;
  if(bootActive){ locked = true; holdReveal = true; }

  if(cursorOn && !REDUCED && !compact()){
    document.body.classList.add('has-cursor');
    cursorEl.style.setProperty('--cx', mx + 'px');
    cursorEl.style.setProperty('--cy', my + 'px');
  }

  update();
  if(inkEl && curIdx() === screens.length - 1 && !compact()){
    inkEl.style.transition = 'none';
    inkEl.style.clipPath = 'circle(' + inkRadius() + 'px at ' + mx + 'px ' + my + 'px)';
  }

  /* 开机过场：0.6s 计数 → 整块上推 → 首屏才入场 */
  function bootRun(done){
    var t0 = null, DUR = 780;
    function frame(ts){
      if(t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / DUR);
      var v = Math.round(k * 100);
      bootNum.textContent = (v < 10 ? '0' : '') + v;
      bootBar.style.width = v + '%';
      if(k < 1){ requestAnimationFrame(frame); return; }
      setTimeout(function(){
        bootEl.classList.add('done');
        setTimeout(function(){
          bootEl.style.display = 'none';
          done();
        }, 560);
      }, 150);
    }
    requestAnimationFrame(frame);
  }

  if(bootActive){
    bootRun(function(){ locked = false; holdReveal = false; update(); });
  }
})();
