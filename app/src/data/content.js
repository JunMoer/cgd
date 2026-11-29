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
    id: 'batch-renderer',
    number: '001',
    date: '2026.11.15',
    category: 'PERFORMANCE',
    image: import.meta.env.BASE_URL + 'img/ember.jpg',
    read: '06 MIN',
    title: '在 4MB 限制内实现千人同屏弹幕：微信小游戏 WebGL 极致压榨指南',
    summary: '解析从常规 DOM/Canvas 架构迁移至定制 Batch Renderer 的过程，讨论 UV 动画合图与顶点复用等优化思路。',
    intro: '当画面中的实体数量持续增加，瓶颈往往不只来自单个对象的计算成本，更来自重复提交、状态切换和资源组织方式。',
    sections: [
      { heading: '先找到真正的瓶颈', body: '不要一开始就重写渲染器。先记录帧时间、绘制调用、纹理切换和对象更新耗时，确认问题来自 CPU 提交、GPU 填充还是内存压力。' },
      { heading: '让相似对象一起工作', body: '将材质与纹理相同的对象组织为批次，尽量减少绘制状态变化。对于大量重复元素，可以考虑合图、实例化或复用顶点数据。' },
      { heading: '优化必须回到设备验证', body: '桌面浏览器的结果不能代表低端移动设备。应建立固定测试场景，在不同设备上记录平均帧时间、峰值帧时间和内存占用。' }
    ],
    takeaway: '性能优化不是追逐某一个漂亮数字，而是建立测量、定位、验证的闭环。本文为技术思路示例，具体指标以真实项目测试为准。'
  },
  {
    id: 'npc-memory',
    number: '002',
    date: '2026.10.28',
    category: 'AI WORKFLOW',
    image: import.meta.env.BASE_URL + 'img/tavern.jpg',
    read: '05 MIN',
    title: '微型游戏中给 NPC 注入灵魂：端侧轻量 Prompt 状态机实战',
    summary: '如何把角色记忆拆成结构化状态，让有限上下文也能支持有连续感的互动。',
    intro: '角色是否“记得”玩家，并不完全取决于对话模型有多大。更重要的是，哪些信息值得留下，以及它们如何影响下一次互动。',
    sections: [
      { heading: '把记忆分层', body: '可以将信息拆成短期对话上下文、长期事件摘要和关系状态。短期内容服务当前交流，长期摘要保留关键事件，关系状态记录好感、信任或立场变化。' },
      { heading: '状态先于措辞', body: '重要剧情变化应先更新明确状态，再让语言模型根据状态组织表达。这样可以减少前后矛盾，也便于调试和回放。' },
      { heading: '给模型清晰边界', body: '提示词需要明确角色身份、已知事实、当前目标和不可越过的规则。对不确定的信息，角色应允许自己表达不知道。' }
    ],
    takeaway: '有连续感的 NPC 不只是会说话的角色，而是拥有可追踪状态、稳定目标和合理记忆边界的交互系统。'
  },
  {
    id: 'ugc-growth',
    number: '003',
    date: '2026.09.12',
    category: 'GROWTH & PLG',
    image: import.meta.env.BASE_URL + 'img/chain.jpg',
    read: '04 MIN',
    title: '冷启动没有买量预算：自传播关卡 UGC 机制如何为《连锁工厂》带来新增',
    summary: '从关卡短码、分享卡片和异步回放出发，讨论创作型玩法如何降低内容传播门槛。',
    intro: '当玩家创造的内容本身就值得分享，游戏便多了一条由体验驱动的传播路径。但分享机制必须先服务于内容本身。',
    sections: [
      { heading: '让创作足够容易', body: '编辑器应尽可能减少第一次创作的步骤。提供少量易理解的组件、即时预览和明确的完成目标，比一开始开放大量复杂参数更有效。' },
      { heading: '让内容容易被复现', body: '分享码需要稳定、短小并且可校验。接收者打开内容后，应能快速理解挑战目标，并在必要时查看创作者留下的说明。' },
      { heading: '让社区反馈回到创作', body: '收藏、评论、挑战和精选机制可以帮助优质关卡被发现。评价指标不应只看分享次数，也要观察玩家是否真正进入并完成内容。' }
    ],
    takeaway: 'UGC 的增长基础是创作体验与消费体验都足够顺畅。传播机制只是连接两者的桥梁。'
  }
]
