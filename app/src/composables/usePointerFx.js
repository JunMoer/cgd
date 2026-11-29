/* 指针动效：方块光标跟随 + 背景巨字轻微视差 */
export function usePointerFx({ reduced, compact }) {
  const pointer = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
  const rootEl = document.documentElement

  let cursorEl = null
  let cursorOn = false
  let cxp = pointer.x
  let cyp = pointer.y
  let cursorRaf = false
  let cursorRafId = 0
  let tiltRaf = false
  let tiltRafId = 0

  function applyTilt() {
    if (compact() || reduced) return
    const nx = Math.max(-1, Math.min(1, (pointer.x / (window.innerWidth || 1)) * 2 - 1))
    const ny = Math.max(-1, Math.min(1, (pointer.y / (window.innerHeight || 1)) * 2 - 1))
    rootEl.style.setProperty('--tilt-ry', (nx * 5).toFixed(2) + 'deg')
    rootEl.style.setProperty('--tilt-rx', (ny * 3.6).toFixed(2) + 'deg')
    rootEl.style.setProperty('--tilt-px', (nx * 20).toFixed(1) + 'px')
    rootEl.style.setProperty('--tilt-py', (ny * 11).toFixed(1) + 'px')
  }

  function cursorLoop() {
    if (!cursorEl) return
    cxp += (pointer.x - cxp) * 0.24
    cyp += (pointer.y - cyp) * 0.24
    cursorEl.style.setProperty('--cx', cxp.toFixed(1) + 'px')
    cursorEl.style.setProperty('--cy', cyp.toFixed(1) + 'px')
    if (Math.abs(pointer.x - cxp) > 0.4 || Math.abs(pointer.y - cyp) > 0.4) {
      cursorRafId = requestAnimationFrame(cursorLoop)
    } else {
      cursorRaf = false
      cursorRafId = 0
    }
  }

  function onPointerMove(e) {
    pointer.x = e.clientX
    pointer.y = e.clientY

    if (cursorOn && !reduced && !compact()) {
      const hit = e.target && e.target.closest
        ? e.target.closest('a,button,.game,.post,.career__item,.log__row,.dots a,summary')
        : null
      cursorEl.classList.toggle('is-hot', !!hit)
      if (!cursorRaf) {
        cursorRaf = true
        cursorRafId = requestAnimationFrame(cursorLoop)
      }
    }

    if (tiltRaf) return
    tiltRaf = true
    tiltRafId = requestAnimationFrame(() => {
      tiltRaf = false
      applyTilt()
    })
  }

  function init() {
    cursorEl = document.getElementById('cursor')
    cursorOn = !!cursorEl
      && window.matchMedia
      && window.matchMedia('(hover:hover) and (pointer:fine)').matches

    if (cursorOn && !reduced && !compact()) {
      document.body.classList.add('has-cursor')
      cursorEl.style.setProperty('--cx', pointer.x + 'px')
      cursorEl.style.setProperty('--cy', pointer.y + 'px')
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
  }

  function destroy() {
    window.removeEventListener('pointermove', onPointerMove)
    if (cursorRafId) cancelAnimationFrame(cursorRafId)
    if (tiltRafId) cancelAnimationFrame(tiltRafId)
    document.body.classList.remove('has-cursor')
    rootEl.style.removeProperty('--tilt-ry')
    rootEl.style.removeProperty('--tilt-rx')
    rootEl.style.removeProperty('--tilt-px')
    rootEl.style.removeProperty('--tilt-py')
  }

  return { pointer, init, destroy }
}
