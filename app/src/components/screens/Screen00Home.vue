<template>
<section class="screen home-screen" id="s0">
  <div class="grain"></div>
  <div class="home-watermark" aria-hidden="true">JM—</div>
  <header class="marquee home-marquee" aria-label="创作方向">
    <div class="marquee__track">
      <span>JUNMOER — INDEPENDENT CREATION — DESIGN / CODE / INTERACTION — IDEAS INTO EXPERIENCES —&nbsp;</span>
      <span>JUNMOER — INDEPENDENT CREATION — DESIGN / CODE / INTERACTION — IDEAS INTO EXPERIENCES —&nbsp;</span>
    </div>
  </header>

  <div class="inner home-inner">
    <nav class="navbar home-navbar" data-rv aria-label="主导航">
      <a class="brand" href="#s0" aria-label="JunMoer 首页">
        <span class="brand__mark">J</span>
        <span class="brand__name">JunMoer<span>.</span></span>
      </a>
      <div class="navlinks">
        <a class="navlink" href="#s1">WORKS <i>01</i></a>
        <a class="navlink" href="#s2">EXPERIMENTS <i>02</i></a>
        <a class="navlink" href="#s3">JOURNAL <i>03</i></a>
        <a class="navlink" href="#s4">ABOUT <i>04</i></a>
        <a class="navlink" href="#s5">ARCHIVE <i>05</i></a>
      </div>
      <a class="home-contact" href="#s4">LET'S TALK <span>↗</span></a>
    </nav>

    <main class="home-main">
      <div class="home-copy">
        <div class="home-kicker" data-rv>
          <span class="home-kicker__dot"></span>
          INDEPENDENT CREATOR <span class="home-kicker__sep">/</span> DIGITAL EXPLORER
        </div>
        <h1 class="home-title" data-rv>
          <span>A SPACE TO</span>
          <span>MAKE <em>IDEAS</em></span>
          <span>REAL<span class="home-title__mark">↗</span></span>
        </h1>
        <p class="home-intro" data-rv>一个关于创意、设计与技术的个人空间。<br>在这里记录灵感，实验想法，并把它们变成真实的作品。</p>
        <div class="home-actions" data-rv>
          <a class="home-primary" href="#s1">EXPLORE SELECTED WORKS <span>↗</span></a>
          <button class="home-arcade" type="button" @click="openArcade()">PLAY FOUR GAMES <span>▸</span></button>
          <a class="home-secondary" href="#s4">MORE ABOUT ME <span>↓</span></a>
        </div>
        <div class="home-index" data-rv>
          <span>BASED IN THE DIGITAL WORLD</span>
          <span>CREATING WITH CURIOSITY — SINCE ALWAYS</span>
        </div>
      </div>

      <div class="home-visual" data-rv aria-label="精选创作视觉预览">
        <div class="home-visual__top">
          <span>SELECTED VISUALS</span>
          <span>FOUR PLAYABLE BUILDS</span>
        </div>
        <a class="home-art home-art--main" href="#s1" aria-label="查看四款小游戏">
          <img src="/img/games/breakout.png" alt="打砖块游戏画面" />
          <span class="home-art__number">01 / BRICK BREAK</span>
          <span class="home-art__caption">FOUR GAMES<br>TO PLAY</span>
          <span class="home-art__arrow">↗</span>
        </a>
        <a class="home-art home-art--side" href="#s1" aria-label="查看贪吃蛇游戏">
          <img src="/img/games/snake.png" alt="贪吃蛇游戏画面" />
          <span class="home-art__number">02 / PIXEL SNAKE</span>
        </a>
        <div class="home-visual__note">
          <span class="home-visual__note-mark">✳</span>
          <span>PLAY<br>TEST<br>REPEAT.</span>
        </div>
        <div class="home-visual__foot">
          <span>FOUR BROWSER GAMES / READY TO PLAY</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </div>
    </main>

    <footer class="home-footer" data-rv>
      <div class="home-footer__label"><span>01—05</span><b>WHAT I DO</b></div>
      <div class="home-disciplines">
        <a href="#s1">DESIGN <span>↗</span></a>
        <a href="#s1">DEVELOPMENT <span>↗</span></a>
        <a href="#s2">EXPERIMENTS <span>↗</span></a>
        <a href="#s3">STORIES <span>↗</span></a>
      </div>
      <div class="home-footer__edition">PERSONAL PORTFOLIO<br>© JUNMOER 2026</div>
    </footer>
  </div>
  <div class="scroll-hint home-scroll-hint">SCROLL TO DISCOVER <span>↓</span></div>
</section>
</template>

<script setup>
import { openArcade } from '../../composables/useArcade'
</script>
