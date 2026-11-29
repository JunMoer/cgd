<template>
<section class="screen works-screen" id="s1">
  <div class="grain"></div>
  <div class="bgword">WORKS</div>
  <div class="inner works-inner">
    <header class="works-heading" data-rv>
      <div>
        <p class="works-eyebrow">JUNMOER / SELECTED PROJECTS</p>
        <h2>Ideas into <em>experiences.</em></h2>
      </div>
      <p class="works-heading__index">01 — 04<br>CONCEPT ARCHIVE</p>
    </header>

    <div class="demo-notice works-notice" data-rv><b>DEMO / 示例展示</b><span>以下项目内容用于展示作品集版式与交互，项目介绍及相关数据不代表真实上线成果。</span></div>

    <div class="works-layout">
      <article class="works-feature" data-rv>
        <button class="works-image works-image--large" type="button" @click="selected = projects[0]" :aria-label="`查看${projects[0].title}项目详情`">
          <img :src="projects[0].image" :alt="projects[0].title">
          <span class="works-image__number">01 / FEATURED</span>
          <span class="works-image__open">↗</span>
        </button>
        <div class="works-feature__info">
          <div><p class="works-category">{{ projects[0].category }}</p><h3>{{ projects[0].title }} <span>/ {{ projects[0].english }}</span></h3></div>
          <button class="works-text-link" type="button" @click="selected = projects[0]">EXPLORE PROJECT <b>↗</b></button>
        </div>
        <p class="works-summary">{{ projects[0].summary }}</p>
      </article>

      <div class="works-side">
        <article class="works-secondary" data-rv>
          <button class="works-image works-image--secondary" type="button" @click="selected = projects[1]" :aria-label="`查看${projects[1].title}项目详情`">
            <img :src="projects[1].image" :alt="projects[1].title">
            <span class="works-image__number">02 / INTERACTION</span>
            <span class="works-image__open">↗</span>
          </button>
          <div class="works-secondary__info"><div><p class="works-category">{{ projects[1].category }}</p><h3>{{ projects[1].title }}</h3></div><button class="works-arrow" type="button" @click="selected = projects[1]" :aria-label="`查看${projects[1].title}详情`">↗</button></div>
          <p class="works-summary">{{ projects[1].summary }}</p>
        </article>

        <div class="works-list" aria-label="更多概念项目">
          <article v-for="(project, index) in projects.slice(2)" :key="project.id" class="works-list__item" data-rv>
            <span class="works-list__number">0{{ index + 3 }}</span>
            <div class="works-list__copy"><p class="works-category">{{ project.category }}</p><h3>{{ project.title }} <span>/ {{ project.english }}</span></h3></div>
            <button class="works-arrow" type="button" @click="selected = project" :aria-label="`查看${project.title}详情`">↗</button>
          </article>
        </div>
      </div>
    </div>
  </div>
  <DetailOverlay :item="selected" kind="project" @close="selected = null" />
</section>
</template>

<script setup>
import { ref } from 'vue'
import { projects } from '../../data/content'
import DetailOverlay from '../DetailOverlay.vue'

const selected = ref(null)
</script>
