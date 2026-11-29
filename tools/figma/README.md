# tools/figma

把 `index.html` 的六屏布局提取成规格，再通过 Figma 桥接插件写入画布。

## 活跃脚本

| 脚本 | 作用 | 前置条件 |
| --- | --- | --- |
| `_spec.js` | 逐屏滚轮翻页，提取全站布局到 `figma/spec.json` | Chrome 调试端口 `9333` |
| `_spec5.js` | 只提取 `#s5` 的真实内容到 `figma/spec5.json`，避免隐藏屏图层混入 | Chrome 调试端口 `9333` |
| `_bridge_build_long.js` | 按 `figma/spec.json` 重建 1440 × 5960 长页（六屏 + 80px 间距） | Figma 桥接插件在线，`ws://127.0.0.1:3055`，频道 `doubao-canvas` |
| `_bridge_build_05.js` | 用 `figma/spec5.json` 单独重建 05 屏到长页父级 | 同上；父级 ID 写在脚本内 |
| `_bridge_build.js` | 单屏重建（旧流程，保留备查） | 同上 |
| `_del_nodes.js` | 按 nodeId 批量删除画布节点 | 同上 |
| `_export_long.js` | 导出长页预览并聚焦 05 | 同上 |

## 使用顺序

1. 启动 Chrome：`--remote-debugging-port=9333`，打开 `index.html`。
2. `node _spec.js` 或 `node _spec5.js` 生成规格。
3. Figma 里运行桥接插件并连接 `doubao-canvas`。
4. `node _bridge_build_long.js` 重建长页；只修最后一屏时用 `_bridge_build_05.js`。
5. `node _export_long.js` 导出 `figma/long-page-v4.png`。

## 备注

- 长页父级 ID、六屏子级 ID 会随文件变化，脚本里的 ID 需要按当前 Figma 文件替换。
- `archive/` 是一次性探测、中文缺字测试、旧 SVG / 图片写入方案的脚本，不再参与当前流程。
- 封面统一用主色块 + 1px 描边占位，没有嵌入位图。
