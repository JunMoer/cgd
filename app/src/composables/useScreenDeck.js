/* 六屏控制器：统一处理翻页输入、组件入场与全局进度。 */
export function useScreenDeck({ reduced, compact, vh }) {
  let screens = []
  let dots = []
  let dotHandlers = []
  let pmNum = null
  let pmBar = null

  let activeIdx = -1
  let scheduled = false
  let rafId = 0
  let locked = false
  let holdReveal = false

  const timers = new Set()

  function addTimer(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
    return id
  }

  function clearTimers() {
    for (const id of timers) clearTimeout(id)
    timers.clear()
  }

  function reveal(s) {
    if (s.dataset.rev) return
    s.dataset.rev = '1'
    const step = 70
    const items = s.querySelectorAll('[data-rv]')
    for (let j = 0; j < items.length; j++) {
      items[j].style.transitionDelay = (j * step) + 'ms'
      items[j].classList.add('in')
    }
    if (!reduced) {
      const vals = s.querySelectorAll('.stat__value')
      for (let k = 0; k < vals.length; k++) countUp(vals[k])
    }
  }

  function countUp(el) {
    if (el.dataset.counted) return
    if (!el.dataset.raw) el.dataset.raw = el.textContent
    el.dataset.counted = '1'
    const m = el.dataset.raw.match(/^(\D*)(\d+(?:\.\d+)?)([\s\S]*)$/)
    if (!m) return
    const pre = m[1], post = m[3], target = parseFloat(m[2])
    const dec = (m[2].split('.')[1] || '').length
    const pad = m[2].charAt(0) === '0' ? m[2].split('.')[0].length : 0
    let t0 = null
    const dur = 900

    function frame(ts) {
      if (t0 === null) t0 = ts
      const k = Math.min(1, (ts - t0) / dur)
      const v = target * (1 - Math.pow(1 - k, 3))
      let str = v.toFixed(dec)
      if (pad) {
        const ps = str.split('.')
        ps[0] = ('0000' + ps[0]).slice(-pad)
        str = ps.join('.')
      }
      el.textContent = k < 1 ? pre + str + post : pre + m[2] + post
      if (k < 1) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  function reset(s) {
    if (!s || !s.dataset.rev) return
    delete s.dataset.rev
    const items = s.querySelectorAll('[data-rv]')
    for (let j = 0; j < items.length; j++) {
      items[j].classList.remove('in')
      items[j].style.transitionDelay = ''
    }
    const vals = s.querySelectorAll('.stat__value')
    for (let k = 0; k < vals.length; k++) {
      if (vals[k].dataset.raw) vals[k].textContent = vals[k].dataset.raw
      delete vals[k].dataset.counted
    }
  }

  function setOpacity(s, opacity) {
    s.style.opacity = String(opacity)
  }

  function update() {
    scheduled = false
    if (!screens.length) return

    const total = screens.length - 1
    if (total > 0) {
      let prog = window.pageYOffset / (vh() * total)
      prog = Math.max(0, Math.min(1, prog))
      if (pmBar) pmBar.style.width = (prog * 100).toFixed(2) + '%'
      if (pmNum) {
        const idx = Math.min(total, Math.max(0, Math.round(window.pageYOffset / vh())))
        pmNum.textContent = (idx < 10 ? '0' : '') + idx
      }
    }

    if (compact()) {
      screens.forEach((s) => {
        s.style.opacity = ''
        s.style.visibility = ''
        s.style.pointerEvents = ''
        s.style.transitionDelay = ''
        s.style.transform = ''
        s.style.clipPath = ''
        reveal(s)
      })
      return
    }

    const jumping = screens[0].classList.contains('jump')
    const p = window.pageYOffset / vh()
    const idx = Math.max(0, Math.min(screens.length - 1, Math.round(p)))

    const LAST = screens.length - 1

    screens.forEach((s, i) => {
      const x = p - i
      let o

      if (i === LAST - 1) {
        o = 1
        s.style.transform = ''
        if (x < -0.55 && !jumping) reset(s)
      } else {
        /* 旧屏保持不透明，新屏从顶部向下揭幕；避免底部内容先出现时，中间形成大块空白带。 */
        o = 1
        s.style.transform = ''
        if (x < 0) {
          const revealPct = Math.max(0, Math.min(100, -x * 100))
          s.style.clipPath = 'inset(0 0 ' + revealPct.toFixed(3) + '% 0)'
        } else {
          s.style.clipPath = ''
        }
      }

      setOpacity(s, o)
      s.style.visibility = (jumping || o >= 0.02) ? 'visible' : 'hidden'
      s.style.pointerEvents = (i === idx && o > 0.5) ? 'auto' : 'none'
      if (Math.abs(x) < 0.6 && !holdReveal) reveal(s)
      if (i === LAST - 1 && p >= LAST && !jumping) reset(s)
      /* 完全离开最后一屏后重置入场状态，下一次进入时重播组件位移动效。 */
      if (i === LAST && p <= LAST - 0.98 && !holdReveal && !jumping) reset(s)
    })

    if (idx !== activeIdx) {
      const prevIdx = activeIdx
      activeIdx = idx
      /* 00–03 在整屏切换完成后重置；返回时由 reveal() 重新触发组件位移动效。 */
      if (prevIdx >= 0 && prevIdx <= 3 && Math.abs(p - idx) < 0.02 && !compact() && !reduced) {
        reset(screens[prevIdx])
      }
      dots.forEach((dot, k) => dot.classList.toggle('on', k === idx))
    }
  }

  function scheduleUpdate() {
    if (scheduled) return
    scheduled = true
    rafId = requestAnimationFrame(update)
  }

  function goTo(target) {
    if (locked) return
    target = Math.max(0, Math.min(screens.length - 1, target))
    const from = window.pageYOffset
    if (Math.abs(from - target * vh()) < 4) return

    /* 桌面端导航使用浏览器原生平滑滚动；滚轮与键盘交还给浏览器处理。 */
    window.scrollTo({
      top: target * vh(),
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  function onAnchorClick(e) {
    if (compact() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.target && e.target.closest ? e.target.closest('a[href^="#s"]') : null
    if (a) {
      const id = a.getAttribute('href').slice(1)
      const target = screens.findIndex((s) => s.id === id)
      if (target < 0) return
      e.preventDefault()
      goTo(target)
      return
    }

    /* ARCHIVE 的留白区域作为整站切换入口：点击空白回到首页，链接/按钮等控件保持原行为。 */
    const last = screens[screens.length - 1]
    if (!last || Math.round(window.pageYOffset / vh()) !== screens.length - 1) return
    if (e.target.closest('a,button,input,textarea,select,[role="button"],.detail-overlay')) return
    if (e.target === last || e.target.closest('.archive-inner, .archive-bottom, .archive-projects, .archive-heading, .archive-intro, .archive-footer')) {
      goTo(0)
    }
  }

  function init({ bootActive = false } = {}) {
    screens = Array.from(document.querySelectorAll('.screen'))
    dots = Array.from(document.querySelectorAll('.dots a'))
    pmNum = document.getElementById('pmNum')
    pmBar = document.getElementById('pmBar')

    screens.forEach((s) => { s.style.clipPath = '' })

    locked = bootActive
    holdReveal = bootActive

    dotHandlers = dots.map((dot, i) => {
      const handler = (e) => {
        e.preventDefault()
        goTo(i)
      }
      dot.addEventListener('click', handler)
      return [dot, handler]
    })

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    document.addEventListener('click', onAnchorClick)

    update()

  }

  function finishBoot() {
    locked = false
    holdReveal = false
    update()
  }

  function destroy() {
    window.removeEventListener('scroll', scheduleUpdate)
    window.removeEventListener('resize', scheduleUpdate)
    document.removeEventListener('click', onAnchorClick)
    dotHandlers.forEach(([dot, handler]) => dot.removeEventListener('click', handler))
    if (rafId) cancelAnimationFrame(rafId)
    clearTimers()
    screens.forEach((s) => {
      s.classList.remove('jump')
      s.style.clipPath = ''
    })
    scheduled = false
    rafId = 0
  }

  return { init, finishBoot, destroy, goTo }
}
