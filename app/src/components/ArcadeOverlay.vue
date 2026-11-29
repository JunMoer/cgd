<template>
  <Teleport to="body">
    <Transition name="arcade">
      <div v-if="arcadeOpen" class="arcade" role="presentation" @click.self="closeArcade" @wheel.stop>
        <div class="arcade__cab" role="dialog" aria-modal="true" :aria-label="build ? build.title : '游戏体验区'">
          <header class="arcade__bar">
            <div class="arcade__brand">
              <span class="arcade__dot" aria-hidden="true"></span>
              <b>JUNMOER PLAYROOM</b>
              <span class="arcade__sub">{{ build ? 'PLAYING / ' + build.english : 'FOUR BROWSER GAMES' }}</span>
            </div>
            <div class="arcade__tools">
              <span class="arcade__hint">ESC {{ build ? '返回列表' : '关闭' }}</span>
              <button class="arcade__x" type="button" @click="closeArcade">CLOSE <b>×</b></button>
            </div>
          </header>

          <div v-if="!build" class="arcade__body">
            <div class="arcade__intro">
              <p class="arcade__eyebrow">PLAYABLE / 可直接玩</p>
              <h2>四款小游戏，<em>现在就能开始。</em></h2>
              <p class="arcade__note">
                从经典街机玩法到数字益智挑战，四款独立小游戏都可以在浏览器中直接体验。选择卡片开始游戏，也可以在新窗口中打开。
              </p>
            </div>

            <div class="arcade__grid">
              <button
                v-for="game in minigames"
                :key="game.id"
                class="arcade-card"
                type="button"
                :style="{ '--ac': game.accent }"
                @click="build = game"
              >
                <span class="arcade-card__thumb">
                  <img :src="game.cover" :alt="game.title + ' 游戏画面'" loading="lazy">
                  <i class="arcade-card__play">PLAY ▸</i>
                </span>
                <span class="arcade-card__meta">
                  <span class="arcade-card__no">{{ game.no }}</span>
                  <span class="arcade-card__names">
                    <b>{{ game.title }}</b>
                    <em>{{ game.english }}</em>
                  </span>
                  <span class="arcade-card__tag">{{ game.tag }}</span>
                </span>
                <span class="arcade-card__blurb">{{ game.blurb }}</span>
              </button>
            </div>
          </div>

          <div v-else class="arcade__play">
            <div class="arcade__playbar">
              <button class="arcade__back" type="button" @click="build = null">◂ ALL GAMES</button>
              <b class="arcade__title">{{ build.no }} · {{ build.title }} <em>{{ build.english }}</em></b>
              <span class="arcade__keys">{{ build.controls }}</span>
              <a class="arcade__pop" :href="build.file" target="_blank" rel="noopener">单独打开 ↗</a>
            </div>
            <iframe
              :key="build.id"
              class="arcade__frame"
              :src="build.file"
              :title="build.title + ' / ' + build.english"
              allow="autoplay; fullscreen"
            ></iframe>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { minigames } from '../data/minigames'
import { arcadeBuild, arcadeOpen, closeArcade } from '../composables/useArcade'

const build = computed({
  get: () => arcadeBuild.value,
  set: (value) => { arcadeBuild.value = value }
})

const HASH = /^#arcade(?:\/([a-z0-9-]+))?/i
let prevHash = ''

/* 打开时把地址栏换成 #arcade/<id>：可直接分享、刷新也停在同一个游戏上 */
watch([arcadeOpen, arcadeBuild], ([open, current]) => {
  if (open) {
    if (!document.body.classList.contains('arcade-open')) {
      prevHash = HASH.test(location.hash) ? '' : location.hash
    }
    document.body.classList.add('arcade-open')
    const target = '#arcade' + (current ? '/' + current.id : '')
    if (location.hash !== target) history.replaceState(null, '', target)
  } else {
    document.body.classList.remove('arcade-open')
    if (HASH.test(location.hash)) {
      history.replaceState(null, '', location.pathname + location.search + prevHash)
    }
  }
}, { immediate: true })

function onKeydown(event) {
  if (!arcadeOpen.value || event.key !== 'Escape') return
  if (arcadeBuild.value) arcadeBuild.value = null
  else closeArcade()
}

/* 游戏页里的「◀ 返回」会 postMessage 回来，等价于点工具栏的返回 */
function onMessage(event) {
  if (event.data && event.data.t === 'arcade-back') arcadeBuild.value = null
}

onMounted(() => {
  const matched = location.hash.match(HASH)
  if (matched) {
    const id = matched[1]
    const hit = minigames.find((game) => game.id === id)
    if (hit) arcadeBuild.value = hit
    arcadeOpen.value = true
  }
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('message', onMessage)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('message', onMessage)
  document.body.classList.remove('arcade-open')
})
</script>
