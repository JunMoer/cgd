<template>
<section class="screen journal-screen" id="s3">
  <div class="grain"></div>
  <div class="bgword">JOURNAL</div>
  <div class="inner journal-inner">
    <header class="journal-heading" data-rv>
      <div><p class="journal-eyebrow">JUNMOER / NOTES &amp; OBSERVATIONS</p><h2>Thoughts in <em>progress.</em></h2></div>
      <p class="journal-heading__side">03 — JOURNAL<br>IDEAS WORTH KEEPING</p>
    </header>
    <div class="demo-notice journal-notice" data-rv><b>GAME NOTES / 游戏手记</b><span>围绕四款小游戏的玩法、视觉与制作思路，整理一些值得回看的记录。</span></div>

    <div class="journal-layout">
      <article v-if="articles[0]" class="journal-feature" data-rv>
        <div class="journal-feature__image"><img :src="articles[0].image" :alt="articles[0].title"><span>FEATURED NOTE / {{ articles[0].number }}</span></div>
        <div class="journal-feature__content">
          <div class="journal-meta"><span>{{ articles[0].date }}</span><span>{{ articles[0].category }}</span><span>{{ articles[0].read }} READ</span></div>
          <h3>{{ articles[0].title }}</h3>
          <p>{{ articles[0].summary }}</p>
          <button class="journal-read" type="button" @click="selected = articles[0]">READ THE NOTE <b>↗</b></button>
        </div>
      </article>

      <div class="journal-list">
        <p class="journal-list__heading" data-rv><span>MORE GAME NOTES</span><span>002 — 003</span></p>
        <article v-for="article in articles.slice(1)" :key="article.id" class="journal-entry" data-rv>
          <div class="journal-entry__top"><span>{{ article.number }} / {{ article.date }}</span><span>{{ article.category }}</span></div>
          <h3>{{ article.title }}</h3>
          <p>{{ article.summary }}</p>
          <div class="journal-entry__bottom"><span>{{ article.read }} READ</span><button type="button" @click="selected = article">CONTINUE READING ↗</button></div>
        </article>
        <div class="journal-colophon" data-rv><span>JUNMOER PLAYROOM / 2026</span><span>PLAY. OBSERVE. REFINE.</span></div>
      </div>
    </div>
  </div>
  <DetailOverlay :item="selected" kind="article" @close="selected = null" />
</section>
</template>

<script setup>
import { ref } from 'vue'
import { articles } from '../../data/content'
import DetailOverlay from '../DetailOverlay.vue'

const selected = ref(null)
</script>
