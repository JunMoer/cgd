# new-chat

六屏 Neo-Brutalist 个人游戏开发者站点：静态成品、Vue + Vite 开发版、预览与 Figma 交付。

## 目录

- `index.html` —— 静态站入口，单文件 HTML（内联 CSS / JS）
- `app/` —— Vue 3 + Vite 开发版，六屏已拆成独立组件
- `img/` —— 静态站图片素材（Vue 版已复制到 `app/public/img/`）
- `previews/` —— 各阶段整站/单屏预览截图
- `references/` —— 设计参考图（背景板、导航态）
- `figma/` —— Figma 交付：布局规格、2 倍基准图、六屏导出、长页导出
- `tools/figma/` —— 提取与写入 Figma 的脚本（活跃脚本 + `archive/` 一次性探测）
- `archive/` —— 旧版单文件站点与原始多副本文件备份

## 静态站

直接用浏览器打开 `index.html`。页面为六屏滚动：00 HOME / 01 GAMES / 02 STACK / 03 DEVLOG / 04 ABOUT / 05 SHIP_LOG。

## Vue + Vite

最简单的启动方式：双击根目录的 **`start-dev.bat`**，它会自动安装缺失依赖、启动 Vite 并打开浏览器。

也可以在终端里启动：

```bash
npm run dev      # 根目录，等价于 npm start
npm start
npm run build    # 构建到 app/dist
npm run preview  # 预览构建产物
```

或者进入 `app`：

```bash
cd app
npm run dev
```

如果终端提示 `npm 不是内部或外部命令`，先关闭终端再重新打开；不想重开就直接运行根目录的 **`dev.cmd`**，它会在当前窗口临时补上 Node 路径。

Node 已安装在 `C:\Users\程国栋\AppData\Local\Programs\nodejs`，并已加入用户 PATH。

启动后打开 **http://127.0.0.1:5173/**。如果 5173 已被占用，Vite 会自动换到下一个端口，以终端输出的地址为准。

首次在新环境里运行：

```bash
npm --prefix app install
```

`app/src/App.vue` 是页面外壳（开机过场、光标、印厂记号、圆点导航、幕布），六屏分别在 `app/src/components/screens/` 下的 `Screen00Home.vue` … `Screen05ShipLog.vue`。`app/src/assets/site.css` 承接原站样式，`app/src/composables/` 承接原站滚动、开机、光标、墨迹转场等交互。

## Figma

`figma/long-page-v4.png` 是最终长页预览；`figma/board-*.png` 是六屏单屏预览；`figma/spec.json` 与 `figma/spec5.json` 是重建所用的布局规格。

当前 Figma 文件里，长页是 `Page 1` 顶部的 `Desktop - 1440px (Neo-Brutalist 完整长页面) // V2`，尺寸 1440 × 5960，六屏之间 80px 间距。

## 说明

按“不要图片”的要求，Figma 里的封面位使用各游戏主色块占位，并加了 1px 描边；没有嵌入整页截图或位图。文字、卡片、描边、硬阴影均为可编辑图层。
