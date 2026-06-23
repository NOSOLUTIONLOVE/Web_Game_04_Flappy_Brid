<div align="center">

# Flappy Bird Web · v2.0

> 经典 Flappy Bird 网页复刻版 —— 采用框架无关的 TypeScript 游戏引擎、React UI 层与质量优先的工具链构建，物理手感 100% 还原原版。

[![License: MIT](https://img.shields.io/badge/License-MIT-21d4fd?style=for-the-badge&logo=mit&logoColor=white)](LICENSE)
[![GitHub Repo](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/NOSOLUTIONLOVE/Web_Game_04_Flappy_Brid)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-91%20用例-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[![Language: English](https://img.shields.io/badge/README-English-21d4fd?style=for-the-badge)](README.md)
[![Language: 中文](https://img.shields.io/badge/README-中文-ff6b35?style=for-the-badge)](README.zh-CN.md)

<br />

🌐 **语言切换 / Language Switch：** [🇬🇧 English README](README.md) ｜ **🇨🇳 中文（当前）**

<br />

**[项目概述](#-项目概述) · [功能特性](#-功能特性) · [快速开始](#-快速开始) · [架构设计](#-架构设计) · [技术栈](#-技术栈) · [测试](#-测试) · [部署](#-部署) · [许可证](#-许可证)**

</div>

---

## 📖 项目概述

Flappy Bird Web 是越南开发者 Dong Nguyen 2013 年发布的病毒式爆款 Flappy Bird 的浏览器复刻版。本项目从零开始重建，专注于 **游戏手感（game feel）**、**代码质量** 与 **框架无关的引擎设计**。所有物理常量 100% 匹配原始产品规格（PRD-04 §3.2）：重力 `1200 px/s²`、跳跃冲量 `-400 px/s`、最大下落 `600 px/s`、水管速度 `200 px/s`、间距 `220 px`。

本项目是个人 Web 游戏系列的第 4 个作品，代表 **v2.0「质量优先」技术栈** —— 引擎与 React 完全解耦，由 91 个单元测试覆盖，全程使用严格模式 TypeScript 编写。

### 项目价值

- **游戏手感很难。** 在单帧 16 ms 内重现「一按一飞」的响应感，需要固定时间步长累加器循环、输入防抖与宽容碰撞盒 —— 本项目全部实现。
- **引擎 / UI 分离。** `engine/` 目录是纯 TypeScript，零 React 依赖，可独立单元测试，也可移植到任意框架。
- **生产级工具链。** Vite、TypeScript 严格模式、ESLint、Prettier、Vitest、Tailwind、shadcn/ui —— 与真实产品同一套栈。

---

## ✨ 功能特性

### 核心玩法
- **还原原版物理** —— 重力、跳跃冲量、最大下落速度均按原版规格调校
- **固定时间步长循环** —— 60 Hz 物理累加器，与帧率解耦
- **宽容碰撞盒** —— 碰撞框比视觉精灵小一圈，玩起来更公平
- **小鸟旋转** —— 角度根据速度映射（`-25°` 上升 → `90°` 下落）
- **翅膀动画** —— 3 帧循环，8 FPS
- **滚动地面** —— 无缝无限贴图滚动
- **水管系统** —— 随机间隙高度带边距约束，每 `1.7 s` 生成一对

### 内容与多样性
- **3 套主题** —— 白天（明亮）/ 黄昏（橙红）/ 夜晚（星空）
- **3 套皮肤** —— 黄鸟 / 蝙蝠 / 纸飞机
- **3 档难度** —— 简单（不加速）/ 经典（标准）/ 困难（加速更快）
- **难度递增** —— 每 10 分：水管速度 `+5%`，生成间隔 `-5%`
- **视差背景** —— 三层深度（远 / 中 / 近）

### 音频
- **5 种 Web Audio 合成音效** —— 跳跃 / 得分 / 撞击 / 死亡 / 飞行，无需音频文件
- **静音切换** 跨会话持久化

### 输入与无障碍
- **双端输入** —— 键盘 + 鼠标 + 触屏
- **触屏防抖** —— 200 ms 防双击，`touch-action: manipulation` 防滚动穿透
- **键盘快捷键** —— Space / ↑ / W / Enter / P / R / M

### 持久化
- **最高分** 保存至 `localStorage`
- **设置持久化** —— 主题、皮肤、难度、音频偏好

---

## 🎮 操作说明

| 按键 / 操作 | 动作 |
| --- | --- |
| `Space` / `↑` / `W` / `Enter` / 鼠标点击 / 触屏点击 | 跳跃 · 开始 · 重开 |
| `P` | 暂停 / 继续 |
| `R` | 重开 |
| `M` | 静音切换 |

> **移动端：** 直接点击屏幕任意位置即可跳跃。输入经 200 ms 防抖处理，避免误触双跳。

---

## 🚀 快速开始

```bash
# 克隆仓库
git clone git@github.com:NOSOLUTIONLOVE/Web_Game_04_Flappy_Brid.git
cd Web_Game_04_Flappy_Bird

# 安装依赖并启动开发服务器
cd flappybird
npm install
npm run dev
```

浏览器打开 http://127.0.0.1:5176/ 即可游玩。

### 环境要求
- **Node.js** `>= 18`
- **npm**（随 Node 附带）

---

## 📦 安装

游戏源码位于 [`flappybird/`](flappybird/) 子目录。

```bash
cd flappybird
npm install
```

无需全局包。所有工具（Vite、TypeScript、Vitest、ESLint、Prettier）均为项目本地依赖。

---

## 📖 使用说明

### 开发

```bash
npm run dev          # 启动 Vite 开发服务器（端口 5176）
npm run build        # 类型检查 + 生产构建 → dist/
npm run preview      # 预览生产构建（端口 4176）
```

### 质量门禁

```bash
npm run type-check   # TypeScript 严格模式，不输出文件
npm run lint         # ESLint 检查 .ts / .tsx
npm run lint:fix     # 自动修复 lint 问题
npm run format       # Prettier 格式化
npm run test         # 运行 91 个 Vitest 用例（单次）
npm run test:watch   # 监听模式，适合 TDD
```

---

## 🛠 架构设计

项目采用严格的 **三层分离架构**，保证游戏引擎框架无关、可独立测试。

```
┌─────────────────────────────────────────────────────────┐
│  React UI 层                                             │
│  ├─ HUD              （分数 / 最高分显示）                 │
│  ├─ MainMenu         （开始界面）                         │
│  ├─ PauseOverlay     （暂停界面）                         │
│  ├─ GameOverModal    （结束弹窗 + 重开）                   │
│  └─ SettingsPanel    （主题 / 皮肤 / 难度 / 音频）         │
└────────────────────────┬────────────────────────────────┘
                         │  订阅 store 状态
                         ▼
┌─────────────────────────────────────────────────────────┐
│  Zustand Store  （useGameStore）                          │
│  持久化：highScore · theme · skin · difficulty · audio    │
└────────────────────────┬────────────────────────────────┘
                         │  actions → engine
                         │  callbacks ← engine
                         ▼
┌─────────────────────────────────────────────────────────┐
│  Game Engine  （纯 TypeScript，零 React 依赖）            │
│  ├─ GameEngine      主循环 + 状态机                       │
│  ├─ Renderer        Canvas 2D 渲染                        │
│  ├─ Input           键盘 + 触屏输入                       │
│  ├─ Bird / Pipe / Background / Ground  （实体）           │
│  ├─ CollisionSystem / PipeSystem / ScoreSystem           │
│  ├─ AudioSystem     Web Audio 合成                        │
│  └─ themes/ skins/  视觉配置                              │
└─────────────────────────────────────────────────────────┘
```

### 设计原则

1. **引擎是纯 TS** —— 无 React import，无 JSX。可在 Node 中运行单元测试。
2. **Store 桥接 UI ↔ 引擎** —— UI 通过 actions 调用引擎方法；引擎通过 callbacks 通知 store 状态变化。
3. **UI 只订阅** —— React 组件绝不直接接触引擎，只从 store 读取数据。

---

## 🧱 技术栈

| 层级 | 选型 | 原因 |
| --- | --- | --- |
| 构建工具 | Vite 5 | 极速 HMR，原生 ESM，零配置 TS |
| 语言 | TypeScript 5（严格模式） | 端到端类型安全 |
| UI 框架 | React 18 | 组件模型 + Hooks |
| 样式 | Tailwind CSS 3 + shadcn/ui | 原子化 CSS + 无障碍基础组件 |
| 状态 | Zustand 4 + persist | 极简样板代码，localStorage 同步 |
| 动效 | Framer Motion | UI 过渡（菜单、弹窗） |
| 渲染 | Canvas 2D | 像素级精确游戏渲染 |
| 音频 | Web Audio API | 合成音效，零资源文件 |
| 表单 | React Hook Form + Zod | 类型安全的设置校验 |
| 测试 | Vitest + happy-dom | 91 个单元测试，无需 jsdom |
| 代码规范 | ESLint + Prettier | 代码风格统一 |

---

## 📂 项目结构

```
Web_Game_04_Flappy_Brid/
├── README.md                      ← 英文版 README
├── README.zh-CN.md                ← 中文版（当前文件）
├── PRD-FlappyBird.md              ← 产品需求文档
└── flappybird/                    ← 游戏源码
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/            ← React UI 层
    │   │   ├── ui/                ← shadcn/ui 基础组件
    │   │   ├── FlappyCanvas.tsx   ← Canvas 挂载点 + EngineContext
    │   │   ├── HUD.tsx            ← 顶部状态栏
    │   │   ├── MainMenu.tsx       ← 主菜单
    │   │   ├── PauseOverlay.tsx   ← 暂停遮罩
    │   │   ├── GameOverModal.tsx  ← 结束弹窗
    │   │   ├── SettingsPanel.tsx  ← 设置面板
    │   │   ├── Overlays.tsx       ← 遮罩状态路由
    │   │   └── Footer.tsx         ← 快捷键说明
    │   ├── engine/                ← 框架无关游戏引擎
    │   │   ├── GameEngine.ts      ← 主循环 + 状态机
    │   │   ├── Renderer.ts        ← Canvas 2D 渲染器
    │   │   ├── Input.ts           ← 键盘 + 触屏输入
    │   │   ├── entities/          ← Bird / Pipe / Background / Ground
    │   │   ├── systems/           ← 碰撞 / 水管 / 计分子系统
    │   │   ├── themes/            ← 3 套主题（白天 / 黄昏 / 夜晚）
    │   │   ├── skins/             ← 3 套皮肤
    │   │   └── __tests__/         ← 91 个单元测试
    │   ├── store/
    │   │   └── useGameStore.ts    ← Zustand 全局状态
    │   ├── config/
    │   │   ├── index.ts           ← CONFIG 常量 + Zod schema
    │   │   └── difficulty.ts      ← 难度预设
    │   ├── lib/
    │   │   ├── audio.ts           ← Web Audio 合成
    │   │   ├── storage.ts         ← localStorage 封装
    │   │   └── utils.ts           ← cn / mapRange / clamp
    │   ├── hooks/
    │   │   └── useTheme.ts
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── vercel.json                ← Vercel 部署配置
    ├── vite.config.ts
    ├── vitest.config.ts
    ├── tailwind.config.ts
    ├── tsconfig.json
    └── package.json
```

---

## 🎯 关键设计决策

### 物理（PRD-04 §3.2）

所有可调参数集中在单一数据源 —— [`flappybird/src/config/index.ts`](flappybird/src/config/index.ts) —— 由 Zod schema 在运行时校验。

| 参数 | 值 | 说明 |
| --- | --- | --- |
| 重力 | `1200 px/s²` | 向下加速度 |
| 跳跃冲量 | `-400 px/s` | 瞬时向上速度 |
| 最大下落速度 | `600 px/s` | 防止失控加速 |
| 水管速度 | `200 px/s` | 向左滚动 |
| 水管间距 | `220 px` | 纵向间隙 |
| 生成间隔 | `1.7 s` | 每对水管出现频率 |
| 小鸟旋转 | `-25°` → `90°` | 根据速度映射 |
| 时间步长 | `1/60 s` | 固定累加器循环 |

### 宽容碰撞盒

碰撞框（`24×24`）刻意比视觉精灵（`34×24`）小一圈，让擦边球感觉公平而非廉价。

### 难度递增

每 10 分引擎调整两个旋钮：
- 水管速度 `+5%`（上限 `320 px/s`）
- 生成间隔 `-5%`（下限 `1.0 s`）

简单模式关闭加速；困难模式加速更快。详见 [`flappybird/src/config/difficulty.ts`](flappybird/src/config/difficulty.ts)。

### 主题与皮肤切换

主题和皮肤是纯数据对象。切换时：store 状态变化 → 引擎调用 `applyTheme()` / `applySkin()` → 下一帧渲染拾取新视觉。无重挂载、无闪烁。

### 触屏输入

- 监听 `touchstart`（而非 `click`），响应低于 100 ms
- 200 ms 防抖避免多点触控导致双跳
- `touch-action: manipulation` 禁用双击缩放

---

## 🧪 测试

引擎自带 **91 个单元测试**，基于 Vitest + happy-dom 运行 —— 无需浏览器。

```bash
cd flappybird
npm run test
```

| 测试套件 | 用例数 | 覆盖范围 |
| --- | --- | --- |
| `Bird` | 25 | 物理 / 旋转映射 / 翅膀动画 / 碰撞盒 |
| `Pipe` | 16 | 移动 / 越界清理 / 间隙逻辑 |
| `CollisionSystem` | 20 | AABB / 地面 / 天花板 / 水管碰撞 |
| `PipeSystem` | 19 | 生成 / 清理 / 计分 / 难度缩放 |
| `GameEngine` | 11 | 状态机 / 视觉配置 / 生命周期 / 持久化 |

由于引擎零 React 依赖，测试在 Node 中运行快速且确定性强。

---

## 🚢 部署

项目自带生产就绪的 [`flappybird/vercel.json`](flappybird/vercel.json)，配置如下：
- 构建命令：`npm run build`
- 输出目录：`dist`
- `/assets/*` 长期缓存（`max-age=31536000, immutable`）
- 安全响应头（`X-Content-Type-Options`、`X-Frame-Options: DENY`、`Referrer-Policy`）

### 部署到 Vercel

```bash
cd flappybird
vercel --prod
```

或将 GitHub 仓库连接到 Vercel，实现推送即自动部署。

### 部署到任意静态主机

```bash
cd flappybird
npm run build      # 输出到 dist/
# 用任意静态主机托管 dist/（Netlify、GitHub Pages、Cloudflare Pages、S3 等）
```

---

## ⚡ 性能

- **稳定 60 FPS** —— 固定时间步长物理与渲染帧率解耦
- **零资源下载** —— 所有视觉由 Canvas 绘制，所有音效由 Web Audio 合成
- **极小打包体积** —— Vite 摇树优化 + 代码分割
- **瞬时输入响应** —— 跳跃在单帧内生效（`≤ 16 ms`）

---

## 🗺 路线图

- [ ] 在线排行榜
- [ ] 更多皮肤与主题
- [ ] 手柄支持
- [ ] 回放系统

---

## ❓ 常见问题

**Q：为什么引擎要与 React 分离？**
A：这样可以在无 DOM 的 Node 环境中单元测试，也可移植到其他框架（Vue、Svelte、原生）而无需重写游戏逻辑。

**Q：为什么用合成音频而非 MP3 文件？**
A：零资源体积、即时加载，且这些音效足够简单，Web Audio 振荡器表现优秀。

**Q：物理如何保持帧率无关？**
A：固定时间步长累加器以精确 60 Hz 运行模拟，与显示器刷新率无关；渲染器在物理步之间插值。

---

## 📄 相关文档

- [产品需求文档 PRD-04](PRD-FlappyBird.md) —— 原始规格与验收标准
- [内部项目 README](flappybird/README.md) —— `flappybird/` 包的中文技术说明
- **[🇬🇧 English README](README.md)** —— 英文版 README

---

## 📄 许可证

基于 **MIT License** 发布。详见 [LICENSE](LICENSE)。

---

<div align="center">

<sub>个人 Web 游戏系列作品 · 第 4 期 · v2.0 质量优先技术栈</sub>

</div>
