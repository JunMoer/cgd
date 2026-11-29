/* 街机层状态：任意组件都能直接叫起，避免一层层传 prop */
import { ref } from 'vue'

export const arcadeOpen = ref(false)
export const arcadeBuild = ref(null)

export function openArcade(id = null) {
  arcadeBuild.value = id
  arcadeOpen.value = true
}

export function closeArcade() {
  arcadeBuild.value = null
  arcadeOpen.value = false
}
