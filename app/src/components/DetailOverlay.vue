<template>
  <Teleport to="body">
  <Transition name="detail">
    <div v-if="item" class="detail-overlay" role="presentation" @click.self="emit('close')" @wheel.stop @touchmove.stop>
      <article class="detail-panel" role="dialog" aria-modal="true" :aria-label="item.title">
        <header class="detail-toolbar">
          <span class="detail-kicker">JUNMOER / {{ kind === 'project' ? 'PROJECT FILE' : 'DEVLOG ARTICLE' }}</span>
          <button class="detail-close" type="button" @click="emit('close')" aria-label="关闭详情">CLOSE <b>×</b></button>
        </header>
        <div class="detail-content">
          <div class="detail-cover" v-if="item.image">
            <img :src="item.image" :alt="item.title">
            <span class="detail-cover-tag">{{ item.category }}</span>
          </div>
          <div class="detail-meta">
            <span v-if="item.number">NO. {{ item.number }}</span>
            <span v-if="item.date">{{ item.date }}</span>
            <span v-if="item.status">{{ item.status }}</span>
            <span class="detail-demo">DEMO CONTENT</span>
          </div>
          <h2 class="detail-title">{{ item.title }}</h2>
          <p class="detail-english" v-if="item.english">{{ item.english }}</p>
          <p class="detail-intro">{{ item.summary || item.intro }}</p>

          <div v-if="kind === 'project'" class="detail-facts">
            <div><small>PLATFORM</small><b>{{ item.platform }}</b></div>
            <div><small>ROLE / FOCUS</small><b>{{ item.role }}</b></div>
          </div>

          <section v-for="section in item.details || item.sections" :key="section.heading" class="detail-section">
            <h3><span>///</span> {{ section.heading }}</h3>
            <p>{{ section.body }}</p>
          </section>

          <p class="detail-takeaway" v-if="item.takeaway">{{ item.takeaway }}</p>
          <div class="detail-tags" v-if="item.tags?.length">
            <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
          </div>
          <footer class="detail-footer">
            <span>END OF FILE</span>
            <button type="button" @click="emit('close')">BACK TO INDEX ↑</button>
          </footer>
        </div>
      </article>
    </div>
  </Transition>
  </Teleport>
</template>

<script setup>
import { onBeforeUnmount, onMounted, watch } from 'vue'

const props = defineProps({
  item: { type: Object, default: null },
  kind: { type: String, default: 'project' }
})
const emit = defineEmits(['close'])

function onKeydown(event) {
  if (event.key === 'Escape' && props.item) emit('close')
}

watch(() => props.item, (item) => {
  document.body.classList.toggle('detail-open', !!item)
}, { immediate: true })

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.classList.remove('detail-open')
})
</script>
