<script setup>
import { ref } from 'vue'
import { articles } from '../../data/content.js'
import { minigames } from '../../data/minigames.js'
import { openArcade } from '../../composables/useArcade'
const isMessageOpen = ref(false)
const isLoading = ref(false)
const isSending = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const messages = ref([])
const form = ref({ name: '', content: '', website: '' })
function formatDate(value) {
  if (!value) return ''
  const date = new Date(value.replace(' ', 'T'))
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(date)
}
async function loadMessages() {
  isLoading.value = true
  try {
    const response = await fetch('/api/messages')
    const result = await response.json()
    if (!response.ok || !result.ok) throw new Error('暂时无法读取留言。')
    messages.value = result.messages
  } catch {
    errorMessage.value = '暂时无法连接留言服务，请稍后再试。'
  } finally { isLoading.value = false }
}
async function openMessage() {
  isMessageOpen.value = true
  errorMessage.value = ''
  successMessage.value = ''
  await loadMessages()
}
function closeMessage() {
  if (!isSending.value) isMessageOpen.value = false
}
async function submitMessage() {
  errorMessage.value = ''
  successMessage.value = ''
  const content = form.value.content.trim()
  if (!content) { errorMessage.value = '先写下一点想说的话吧。'; return }
  if (content.length > 500) { errorMessage.value = '留言请控制在 500 字以内。'; return }
  isSending.value = true
  try {
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.value.name.trim() || '访客', content, website: form.value.website }),
    })
    const result = await response.json()
    if (!response.ok || !result.ok) throw new Error(result.message || '提交失败，请稍后重试。')
    messages.value = [result.message, ...messages.value].slice(0, 20)
    form.value = { name: '', content: '', website: '' }
    successMessage.value = '留言已保存。谢谢你留下这段文字。'
  } catch (error) {
    errorMessage.value = error.message || '网络暂时开了小差，请稍后重试。'
  } finally { isSending.value = false }
}
</script>

<template>
<section class="screen archive-screen" id="s5">
  <div class="s5-ink" id="s5ink">
  <div class="grain"></div>
  <div class="bgword">ARCHIVE</div>
  <div class="inner archive-inner">
    <header class="archive-heading" data-rv>
      <div><p class="archive-eyebrow">JUNMOER / THE COLLECTION</p><h2>Things made<br><em>along the way.</em></h2></div>
      <p class="archive-heading__side">05 — ARCHIVE<br>PROJECTS &amp; PROCESS</p>
    </header>
    <div class="archive-intro" data-rv><span>AN OPEN-ENDED INDEX</span><p>作品、实验与文字记录的集合。这里保存想法的不同形态，也为尚未完成的部分留一个位置。</p></div>
    <div class="archive-projects">
      <article v-for="game in minigames" :key="game.id" class="archive-project" data-rv>
        <button class="archive-project__image" type="button" @click="openArcade(game.id)" :aria-label="`开始玩${game.title}`"><img :src="game.cover" :alt="game.title"><span>GAME / {{ game.no }}</span><b>↗</b></button>
        <div class="archive-project__info"><div><p>{{ game.tag }}</p><h3>{{ game.title }}</h3></div><span>PLAYABLE</span></div>
        <p class="archive-project__summary">{{ game.blurb }}</p>
      </article>
    </div>
    <div class="archive-bottom">
      <div class="archive-writing" data-rv><div class="archive-bottom__head"><span>WRITING / NOTES</span><a href="#s3">VISIT JOURNAL ↗</a></div><div v-for="article in articles" :key="article.id" class="archive-writing__row"><span>{{ article.number }}</span><p>{{ article.title }}</p><span>↗</span></div></div>
      <div class="archive-colophon" data-rv><span>COLLECTED WITH CURIOSITY.</span><b>JunMoer.</b><span>END OF THIS PAGE / NOT THE END OF THE PROCESS.</span></div>
    </div>
    <button class="archive-message-cta" type="button" data-rv @click="openMessage">
      <span class="archive-message-cta__eyebrow">HAVE A THOUGHT / SAY HELLO</span>
      <span class="archive-message-cta__main">让我们聊聊。<b>↗</b></span>
      <span class="archive-message-cta__foot">LEAVE A MESSAGE <i>YOUR WORDS ARE WELCOME HERE.</i></span>
    </button>
    <footer class="archive-footer"><span>© 2026 JUNMOER. A PERSONAL CREATIVE SPACE.</span><a href="#s0">BACK TO THE BEGINNING ↑</a></footer>
  </div>
  </div>
  <Teleport to="body">
    <div v-if="isMessageOpen" class="message-modal" role="dialog" aria-modal="true" aria-labelledby="message-title" @click.self="closeMessage" @keydown.esc="closeMessage">
      <section class="message-panel">
        <header class="message-panel__header"><div><p>JUNMOER / MESSAGE BOARD</p><h2 id="message-title">留下你的<br><em>一点想法。</em></h2></div><button class="message-close" type="button" aria-label="关闭留言面板" @click="closeMessage">×</button></header>
        <div class="message-content">
          <form class="message-form" @submit.prevent="submitMessage">
            <label>怎么称呼你？<input v-model="form.name" maxlength="24" placeholder="访客（可不填）" autocomplete="nickname"></label>
            <label>想说些什么？<textarea v-model="form.content" maxlength="500" rows="5" placeholder="写下你的想法、建议，或者只是打个招呼……" required></textarea></label>
            <input v-model="form.website" class="message-honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">
            <div class="message-form__foot"><span>{{ form.content.length }} / 500</span><button type="submit" :disabled="isSending">{{ isSending ? 'SENDING…' : 'SEND MESSAGE ↗' }}</button></div>
            <p v-if="errorMessage" class="message-feedback message-feedback--error" role="alert">{{ errorMessage }}</p><p v-if="successMessage" class="message-feedback message-feedback--success" role="status">{{ successMessage }}</p>
          </form>
          <aside class="message-wall"><div class="message-wall__head"><span>RECENT NOTES</span><span>{{ messages.length }} / 20</span></div>
            <p v-if="isLoading" class="message-empty">正在读取留言……</p><p v-else-if="!messages.length" class="message-empty">这里还很安静。<br>留下第一条留言吧。</p>
            <article v-for="message in messages" :key="message.id" class="message-entry"><div><strong>{{ message.name }}</strong><time>{{ formatDate(message.createdAt) }}</time></div><p>{{ message.content }}</p></article>
          </aside>
        </div>
        <footer class="message-panel__footer"><span>YOUR WORDS ARE STORED LOCALLY.</span><span>THANK YOU FOR STOPPING BY.</span></footer>
      </section>
    </div>
  </Teleport>
</section>
</template>
