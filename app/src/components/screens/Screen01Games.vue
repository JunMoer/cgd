<template>
<section class="screen works-screen" id="s1">
  <div class="grain"></div>
  <div class="bgword">WORKS</div>
  <div class="inner works-inner">
    <header class="works-heading" data-rv>
      <div>
        <p class="works-eyebrow">JUNMOER / PLAYABLE BUILDS</p>
        <h2>Small games,<br><em>real interactions.</em></h2>
      </div>
      <div class="works-heading__side">
        <p class="works-heading__index">01 — 04<br>FOUR PLAYABLE GAMES</p>
        <button class="works-play" type="button" @click="openArcade()">
          OPEN ARCADE <b>▸</b> <i>ALL GAMES</i>
        </button>
      </div>
    </header>

    <div class="games-intro" data-rv>
      <span>PLAY / EXPLORE / REPEAT</span>
      <p>四款可以直接体验的浏览器小游戏。选择一款开始游戏，也可以进入街机厅查看全部作品。</p>
    </div>

    <div class="works-games-grid">
      <article v-for="game in minigames" :key="game.id" class="works-game-card" data-rv>
        <button class="works-game-card__cover" type="button" :style="{ '--game-accent': game.accent }" @click="openArcade(game.id)" :aria-label="`开始玩${game.title}`">
          <img :src="game.cover" :alt="game.title + '游戏画面'">
          <span class="works-game-card__number">{{ game.no }} / PLAYABLE</span>
          <span class="works-game-card__play">PLAY <b>↗</b></span>
        </button>
        <div class="works-game-card__meta">
          <div class="works-game-card__title">
            <h3>{{ game.title }}</h3>
            <span>{{ game.english }}</span>
          </div>
          <span class="works-game-card__tag">{{ game.tag }}</span>
        </div>
        <p class="works-game-card__blurb">{{ game.blurb }}</p>
        <div class="works-game-card__foot">
          <span>{{ game.controls }}</span>
          <button type="button" @click="openArcade(game.id)">START GAME ↗</button>
        </div>
      </article>
    </div>

    <footer class="works-games-footer" data-rv>
      <span>BUILT FOR THE BROWSER / KEYBOARD · MOUSE · TOUCH</span>
      <span>FOUR BUILDS. ONE SMALL ARCADE.</span>
    </footer>
  </div>
</section>
</template>

<script setup>
import { minigames } from '../../data/minigames'
import { openArcade } from '../../composables/useArcade'
</script>
