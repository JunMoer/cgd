/* 开机过场：0–100 计数 → 整块上推 → 交给页面控制器 */
export function useBootSequence({ reduced }) {
  let bootEl = null
  let bootNum = null
  let bootBar = null
  let active = false
  let rafId = 0
  const timers = new Set()

  function clearTimers() {
    for (const id of timers) clearTimeout(id)
    timers.clear()
  }

  function init() {
    bootEl = document.getElementById('boot')
    bootNum = document.getElementById('bootNum')
    bootBar = document.getElementById('bootBar')
    active = !!bootEl && !reduced
    return active
  }

  function run(done) {
    if (!active || !bootNum || !bootBar) {
      done()
      return
    }

    let t0 = null
    const DUR = 780

    function frame(ts) {
      if (t0 === null) t0 = ts
      const k = Math.min(1, (ts - t0) / DUR)
      const v = Math.round(k * 100)
      bootNum.textContent = (v < 10 ? '0' : '') + v
      bootBar.style.width = v + '%'
      if (k < 1) {
        rafId = requestAnimationFrame(frame)
        return
      }
      const id = setTimeout(() => {
        timers.delete(id)
        bootEl.classList.add('done')
        const id2 = setTimeout(() => {
          timers.delete(id2)
          bootEl.style.display = 'none'
          done()
        }, 560)
        timers.add(id2)
      }, 150)
      timers.add(id)
    }

    rafId = requestAnimationFrame(frame)
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId)
    clearTimers()
  }

  return { init, run, destroy }
}
