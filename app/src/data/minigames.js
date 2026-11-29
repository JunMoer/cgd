/* 四款像素小游戏：文件放在 public/games/，构建时原样拷贝，路径带上 BASE_URL 以便部署到子路径 */
const base = import.meta.env.BASE_URL

export const minigames = [
  {
    id: 'breakout',
    no: '01',
    title: '打砖块',
    english: 'BRICK BREAK',
    tag: 'ARCADE · CANVAS',
    accent: '#5ac8fa',
    file: base + 'games/breakout.html',
    cover: base + 'img/games/breakout.png',
    blurb: '球不碰挡板就不断连击，分数最高 ×5；连击越高震屏越狠。',
    controls: '拖动挡板 / ← → ｜ 空格发射'
  },
  {
    id: 'snake',
    no: '02',
    title: '贪吃蛇',
    english: 'PIXEL SNAKE',
    tag: 'CLASSIC · GRID',
    accent: '#7bd88f',
    file: base + 'games/snake.html',
    cover: base + 'img/games/snake.png',
    blurb: '逻辑按格推进、渲染做插值，转弯不僵；金果一个 60 分。',
    controls: '方向键 / WASD / 滑动'
  },
  {
    id: 'num2048',
    no: '03',
    title: '2048',
    english: 'PIXEL 2048',
    tag: 'PUZZLE · DOM',
    accent: '#ffcc4d',
    file: base + 'games/num2048.html',
    cover: base + 'img/games/num2048.png',
    blurb: '滑动合并带 pop 动画，字号随棋盘缩放，最高分留在本地。',
    controls: '方向键 / WASD / 滑动'
  },
  {
    id: 'shooter',
    no: '04',
    title: '空战',
    english: 'STAR RAID',
    tag: 'SHOOTER · 60FPS',
    accent: '#ff5c7a',
    file: base + 'games/shooter.html',
    cover: base + 'img/games/shooter.png',
    blurb: '三层视差星空，2.4 秒内连杀涨倍率，吃 P 升级三向散射。',
    controls: '拖动 / 方向键 ｜ 自动开火'
  }
]
