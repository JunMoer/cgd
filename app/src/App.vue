<template>


<!-- ========== 开机过场 ========== -->
<div id="boot" aria-hidden="true">
  <div class="boot__num" id="bootNum">00</div>
  <div class="boot__meta">
    <span>JUNMOER — CREATIVE PORTFOLIO</span>
    <span>LOADING CREATIVE SPACE</span>
  </div>
  <div class="boot__bar"><i id="bootBar"></i></div>
</div>

<!-- ========== 自定义光标 ========== -->
<div class="cursor" id="cursor" aria-hidden="true"><span class="cursor__label">VIEW ↗</span></div>

<!-- ========== 印厂记号层 ========== -->
<div class="pmarks" aria-hidden="true">
  <span class="pm-ruler l"></span><span class="pm-ruler r"></span>
  <span class="pm-corner tl"></span><span class="pm-corner tr"></span>
  <span class="pm-corner bl"></span><span class="pm-corner br"></span>
  <span class="pm-index"><i></i><b id="pmNum">00</b><em>/ 05</em></span>
  <div class="pm-prog"><i id="pmBar"></i></div>
</div>

<!-- ========== 00 / HOME ========== -->
  <Screen00Home />

  <!-- 01 / FEATURED GAMES -->
  <Screen01Games />

  <!-- 02 / STACK -->
  <Screen02Stack />

  <!-- 03 / DEVLOG -->
  <Screen03Devlog />

  <!-- 04 / ABOUT -->
  <Screen04About />

  <!-- 05 / SHIP LOG -->
  <Screen05ShipLog />

<nav class="dots" aria-label="分屏导航">
  <a href="#s0" class="on" title="00 HOME"></a>
  <a href="#s1" title="01 GAMES"></a>
  <a href="#s2" title="02 STACK"></a>
  <a href="#s3" title="03 DEVLOG"></a>
  <a href="#s4" title="04 ABOUT"></a>
  <a href="#s5" title="05 SHIP LOG"></a>
</nav>



</template>

<script setup>
import {
  Screen00Home,
  Screen01Games,
  Screen02Stack,
  Screen03Devlog,
  Screen04About,
  Screen05ShipLog,
} from './components/screens'
import { useSiteRuntime } from './composables/useSiteRuntime'

useSiteRuntime()
</script>
