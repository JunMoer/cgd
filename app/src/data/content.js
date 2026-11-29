export const projects = [
  {
    id: 'ember',
    title: '幻境余烬',
    english: 'EMBER REALM',
    category: 'ACTION ROGUELIKE · WECHAT',
    image: import.meta.env.BASE_URL + 'img/ember.jpg',
    color: 'var(--lime)',
    summary: '极致压榨微端性能的俯视角割草 Roguelike。以对象池与批处理渲染为核心，探索轻量平台上的动作反馈。',
    platform: '微信小游戏 / WebGL',
    role: '玩法原型、性能优化、渲染方案',
    status: '概念展示',
    details: [
      { heading: '项目概念', body: '一款强调即时反馈与密集战斗节奏的俯视角动作 Roguelike。玩家在不断变化的敌群中移动、闪避并组合能力，逐步形成自己的战斗流派。' },
      { heading: '技术方向', body: '示例方案围绕实体对象复用、纹理合图和批量绘制展开，重点讨论大量单位同屏时的性能管理。具体性能数据仍需以真实设备测试为准。' },
      { heading: '设计关注点', body: '优先保证移动、命中、受击和技能释放的反馈清晰，再逐步扩展敌人种类、成长路线与关卡节奏。' }
    ],
    tags: ['ROGUELIKE', 'WEBGL', 'OBJECT POOL', 'BATCH RENDER']
  },
  {
    id: 'timegap',
    title: '时隙之门',
    english: 'TIME GAP',
    category: 'NARRATIVE PUZZLE · HTML5',
    image: import.meta.env.BASE_URL + 'img/timegap.jpg',
    color: 'var(--cyan)',
    summary: '围绕时间回溯机制展开的单点叙事解谜。通过场景状态变化，让玩家重新理解同一段事件。',
    platform: 'HTML5 / Web',
    role: '玩法设计、交互原型、叙事结构',
    status: '概念展示',
    details: [
      { heading: '项目概念', body: '玩家在一个紧凑场景中观察线索、触发事件，并通过时间回溯重新排列因果关系。每次回到过去，场景都会留下可被利用的信息。' },
      { heading: '核心机制', body: '将时间线拆分为可读的状态节点，玩家通过切换节点验证推断。谜题设计强调可观察、可推理和可复盘。' },
      { heading: '体验目标', body: '减少复杂操作，把注意力留给线索之间的联系；利用音效、色彩和物件状态提示时间变化。' }
    ],
    tags: ['PUZZLE', 'TIME LOOP', 'HTML5', 'NARRATIVE']
  },
  {
    id: 'tavern',
    title: '无序酒馆',
    english: 'WHISPERING TAVERN',
    category: 'AI DRIVEN NPC · EXPERIMENT',
    image: import.meta.env.BASE_URL + 'img/tavern.jpg',
    color: 'var(--pink)',
    summary: '以 NPC 记忆与情感偏好为切入点的互动叙事实验，探索轻量状态管理如何塑造角色连续性。',
    platform: 'Web / AI Prototype',
    role: '交互设计、Prompt 结构、状态管理',
    status: '概念展示',
    details: [
      { heading: '项目概念', body: '一间每位访客都有故事的酒馆。玩家通过交谈、选择和行动影响角色关系，角色也会根据过往互动调整回应。' },
      { heading: '技术方向', body: '将角色记忆拆成事件摘要、关系状态和当前目标等结构化信息，再结合提示词生成对话，降低上下文冗余。' },
      { heading: '实验边界', body: '本项目用于展示交互思路。生成内容需要经过规则约束与安全校验，关键剧情节点由明确状态控制。' }
    ],
    tags: ['AI NPC', 'STATE MACHINE', 'DIALOGUE', 'PROTOTYPE']
  },
  {
    id: 'chain',
    title: '连锁工厂',
    english: 'CHAIN REACTIONS',
    category: 'PHYSICS SANDBOX · WECHAT',
    image: import.meta.env.BASE_URL + 'img/chain.jpg',
    color: 'var(--orange)',
    summary: '以物理机关和连锁反应为核心的沙盒玩法。玩家组合简单组件，创造意料之外的解题路径。',
    platform: '微信小游戏 / Web',
    role: '玩法原型、物理交互、关卡工具',
    status: '概念展示',
    details: [
      { heading: '项目概念', body: '玩家在有限空间中摆放机关、调整方向与触发顺序，让一个简单动作引发连续反应，最终完成目标。' },
      { heading: '编辑体验', body: '关卡编辑器需要兼顾低门槛与表达空间：组件规则保持直观，同时允许玩家通过组合产生复杂结果。' },
      { heading: '分享机制', body: '关卡可被整理为可分享的数据描述，方便复现、讨论和二次创作。后续可逐步加入关卡验证与社区精选。' }
    ],
    tags: ['PHYSICS', 'SANDBOX', 'UGC', 'LEVEL EDITOR']
  }
]

export const articles = [
  {
    id: 'arcade-controls',
    number: '001',
    date: '2026.11.29',
    category: 'GAMEPLAY / INPUT',
    image: import.meta.env.BASE_URL + 'img/games/breakout.png',
    read: '04 MIN',
    title: '四种玩法，四种操作节奏',
    summary: '从打砖块的挡板控制，到贪吃蛇、2048 的方向输入，再到空战的拖动操作，看看四款小游戏如何回应玩家的每一次操作。',
    intro: '同样是浏览器里的小游戏，操作方式却不必相同。挡板需要跟随球的落点，蛇需要提前规划转向，数字方块需要判断合并路线，空战则更强调持续移动与及时反应。',
    sections: [
      { heading: '跟随与预判：打砖块', body: '玩家可以拖动挡板，也可以使用左右方向键；空格键负责发射。操作的重点不只是追着球移动，还要观察球的运动方向，提前调整挡板位置。' },
      { heading: '方向决策：贪吃蛇与 2048', body: '两款游戏都支持方向键、WASD 和滑动输入，但目标不同：贪吃蛇要规划路线、避免撞到自身；2048 则要安排数字方块的移动顺序，为后续合并留出空间。' },
      { heading: '持续移动：空战', body: '空战支持拖动和方向键控制，飞行器会自动开火。玩家可以把注意力放在移动、躲避和调整位置上，不必额外分心控制射击。' }
    ],
    takeaway: '操作设计不是让四款游戏变得一样，而是让每一种玩法都拥有符合自身节奏的控制方式。'
  },
  {
    id: 'pixel-game-visuals',
    number: '002',
    date: '2026.11.29',
    category: 'VISUAL / PIXEL ART',
    image: import.meta.env.BASE_URL + 'img/games/snake.png',
    read: '03 MIN',
    title: '像素之外：四款小游戏的反馈细节',
    summary: '连击震屏、平滑转弯、合并动画与视差星空，细看四款小游戏怎样用画面变化传递状态。',
    intro: '游戏画面不只是把角色和场景摆出来。球是否击中、蛇是否转向、数字是否合并、飞行器是否升级，都需要及时而清楚的视觉回应。',
    sections: [
      { heading: '打砖块：让连击看得见', body: '打砖块加入连续击球的得分变化：连击分数最高可达到 ×5，连击越高，画面震动反馈也越明显。分数与画面反馈一起，让连续命中更容易被感知。' },
      { heading: '贪吃蛇与 2048：让状态变化更顺畅', body: '贪吃蛇按格子推进，并通过插值渲染让转弯过程不显得生硬；2048 在方块合并时加入 pop 动画，同时根据棋盘尺寸调整数字字号。' },
      { heading: '空战：用空间层次表现速度', body: '空战使用三层视差星空营造空间感。连续击杀会在 2.4 秒内累积倍率，拾取 P 道具后可以升级为三向散射，让战斗状态有更明确的画面提示。' }
    ],
    takeaway: '有效的视觉反馈不只是好看，它应该让玩家一眼读懂刚刚发生了什么，以及接下来可以做什么。'
  },
  {
    id: 'small-games-iteration',
    number: '003',
    date: '2026.11.29',
    category: 'PROCESS / ITERATION',
    image: import.meta.env.BASE_URL + 'img/games/num2048.png',
    read: '04 MIN',
    title: '四款小游戏，各自成立的核心机制',
    summary: '从反弹连击、网格寻路、数字合并到自动射击，拆开看看四款小游戏各自最重要的玩法循环。',
    intro: '四款小游戏都从熟悉的规则出发，但真正让体验成立的，是每款游戏围绕核心动作建立起来的反馈与目标。',
    sections: [
      { heading: '打砖块：反弹与连击', body: '用挡板改变球的运动路线，在击碎砖块的过程中争取连续命中。连击倍率最高 ×5，让玩家在控制落点之外，也有追求连续得分的目标。' },
      { heading: '贪吃蛇与 2048：规划下一步', body: '贪吃蛇的关键是路线规划，金果每个提供 60 分；2048 的关键是安排棋盘空间，通过滑动合并相同数字，并把最高分保存在本地。' },
      { heading: '空战：移动、连杀与升级', body: '飞行器自动开火，玩家专注于移动和位置选择。连续击杀在 2.4 秒内提升倍率，拾取 P 道具可以升级三向散射，让得分与火力成长形成循环。' }
    ],
    takeaway: '熟悉的规则也能做出不同体验。找到每款游戏最值得强调的那个动作，再围绕它安排目标、反馈和节奏。'
  }
]
