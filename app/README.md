# Vue 3 + Vite 开发版

把根目录 `index.html` 的六屏页面接进 Vue，保留原有 DOM、CSS 和滚动 / 开机 / 光标交互。

## 结构

- `src/App.vue` —— 页面外壳：开机过场、自定义光标、印厂记号、圆点导航、幕布，以及六屏组件挂载
- `src/components/screens/` —— 六个独立屏幕组件：
  - `Screen00Home.vue`
  - `Screen01Games.vue`
  - `Screen02Stack.vue`
  - `Screen03Devlog.vue`
  - `Screen04About.vue`
  - `Screen05ShipLog.vue`
- `src/composables/` —— 从原 `site.js` 拆出的运行时：
  - `useSiteRuntime.js` —— 在 `onMounted` 里组装下面三个，并在卸载时统一清理
  - `usePointerFx.js` —— 方块光标跟随 + 背景巨字视差
  - `useBootSequence.js` —— 开机 0–100 计数与幕布上推
  - `useScreenDeck.js` —— 滚轮 / 键盘 / 圆点翻页、组件位移入场、05 墨迹转场、印厂页码
- `src/assets/site.css` —— 原站样式（全局）
- `src/archive/site.monolith.js` —— 原单体脚本，仅作回滚参考，不再导入
- `public/img/` —— 从根目录 `img/` 复制的站点素材，页面以 `/img/...` 引用
- `index.html` —— Vue 应用入口

## 命令

```bash
npm install
npm run server   # 启动 Node.js + SQLite 留言 API（端口 3001）
npm run dev      # 启动前端（端口 5173，/api 自动代理到 3001）
npm run build
npm run preview
```

留言数据保存在 `server/data/messages.sqlite`。ABOUT 页面中的留言面板提供提交、读取最近留言和数据流示意；正式部署时需要同时部署 Node API 与前端，并为数据库目录配置持久化存储。当前 API 使用 Node 22 的内置 `node:sqlite`。

父目录也提供了一键脚本 `start-dev.bat`，会自动安装依赖并打开浏览器。

## 说明

`useSiteRuntime()` 在 `App.vue` 的 `<script setup>` 中调用一次。所有事件监听、rAF 和定时器都在 `onBeforeUnmount` 中清理，HMR 重新挂载时不会重复绑定。

普通屏组件入场不使用透明度淡入淡出，只保留位移与轻微缩放；屏幕切换通过整页裁切覆盖完成。05 的墨迹转场保持独立。

00–03 在整屏切换完成后重置组件入场状态，返回时由 `reveal()` 重新触发位移动效；重复重置会被跳过。详情面板打开时，页面翻屏快捷键与滚轮接管会暂停，避免和面板交互冲突。导航锚点统一走 `goTo()`，保证滚轮、圆点、键盘和链接的行为一致。

下一步可以让每个屏幕组件自己管理局部动画状态，把 `useScreenDeck` 再收窄成只负责翻页与全局进度。
