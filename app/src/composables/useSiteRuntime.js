import { onBeforeUnmount, onMounted } from 'vue'
import { useBootSequence } from './useBootSequence'
import { usePointerFx } from './usePointerFx'
import { useScreenDeck } from './useScreenDeck'

/* 页面运行时：把指针、开机过场、六屏控制器装到 App.vue 的 DOM 上 */
export function useSiteRuntime() {
  const reduced = !!window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const compact = () => window.innerWidth <= 900
  const vh = () => window.innerHeight || 1
  const curIdx = () => Math.round(window.pageYOffset / vh())

  let pointerFx = null
  let deck = null
  let boot = null

  onMounted(() => {
    pointerFx = usePointerFx({ reduced, compact })
    deck = useScreenDeck({
      reduced,
      compact,
      vh,
    })
    boot = useBootSequence({ reduced })

    pointerFx.init()
    const bootActive = boot.init()
    deck.init({ bootActive })

    if (bootActive) {
      boot.run(() => deck.finishBoot())
    } else {
      deck.finishBoot()
    }
  })

  onBeforeUnmount(() => {
    if (boot) boot.destroy()
    if (deck) deck.destroy()
    if (pointerFx) pointerFx.destroy()
  })
}
