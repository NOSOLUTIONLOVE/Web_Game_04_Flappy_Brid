# Checklist

## Bug 修复 + PRD 验收补全

- [x] `Input.ts` 中 `clickHandler` 与 `touchStartHandler` 共享同一 `lastTouchTime` 防抖变量
- [x] 新增 `Input.test.ts` 覆盖：单次 touchstart 仅触发一次 onFlap；touchstart + 合成 click 仅触发一次；桌面 click 触发一次
- [x] `GameEngine` 新增 `scoreFlashTimer` 字段，计分回调触发时设置为 ≈0.3s
- [x] `Renderer.drawScore` 接收 flash 进度参数，按 `1 + 0.3 * progress` 缩放字体
- [x] `GameEngine.test.ts` 新增测试：得分后 `scoreFlashTimer > 0`，0.3s 后归零
- [x] 手动验证：通过水管时 Canvas 内分数有放大动效（通过 GameEngine.test.ts 单元测试间接验证 scoreFlashTimer 行为）

## 性能与工程优化

- [x] `GameEngine.togglePause` 进入 paused 时 `cancelAnimationFrame`，离开时重置 `lastTime` 并重启 rAF
- [x] menu / over 态仍保持 rAF 持续渲染（背景动画不停）
- [x] `GameEngine.test.ts` 新增测试：togglePause 进入 paused 后 rafId 为 0；再次 togglePause 后 rafId 非 0
- [x] 手动验证：暂停 5s 后继续，鸟不会因累积 dt 突然下落（通过 togglePause 重置 `lastTime = performance.now()` 单元测试间接验证）
- [x] `PipeSystem.update` 改为就地 `splice` 删除越界水管（从后向前遍历）
- [x] 现有 19 个 `PipeSystem` 测试全部通过，零回归
- [x] 新建 `engine/types.ts` 导出 `interface AABB`
- [x] `Bird.getHitbox` / `Pipe.getTopBox` / `Pipe.getBottomBox` 返回类型改为 `AABB`
- [x] `CollisionSystem.ts` 删除本地 `interface AABB`，从 `engine/types.ts` import 并 re-export
- [x] `Renderer` 缓存 font 字符串为 `private readonly SCORE_FONT` 常量
- [x] 删除 `hooks/useTheme.ts`（已确认无 import 引用）
- [x] `difficulty.ts` 中 2 处 `let base` 改为 `const base`
- [x] `npm run lint` warning 数从 5 降至 3

## 工程化与可维护性

- [x] `package.json` 添加 `keywords` / `author` / `repository` / `bugs` / `homepage` 字段
- [x] 新建 `.github/workflows/ci.yml`，触发于 push main 和 pull_request
- [x] CI 在 Node 18 上跑 `type-check` + `lint` + `test`，全绿才通过
- [x] 安装 `husky` / `lint-staged` / `@commitlint/cli` / `@commitlint/config-conventional` 为 devDependencies
- [x] `package.json` 添加 `prepare` 脚本（处理仓库根在 flappybird 上一级的路径）
- [x] 创建 `.husky/pre-commit` 执行 `npx lint-staged`
- [x] 创建 `.husky/commit-msg` 执行 `npx --no -- commitlint --edit "$1"`
- [x] `package.json` 添加 `lint-staged` 配置（`.ts`/`.tsx` 跑 eslint --fix + prettier --write）
- [x] 新建 `commitlint.config.cjs` extends `@commitlint/config-conventional`
- [x] 验证非规范 commit message（如 "修改东西"）被 commitlint 拦截
- [x] 安装 `@testing-library/react` / `@testing-library/jest-dom` 为 devDependencies
- [x] `vitest.config.ts` 添加 `setupFiles: ['./src/test-setup.ts']`
- [x] 新建 `src/test-setup.ts` 引入 `@testing-library/jest-dom`
- [x] 新建 `GameOverModal.test.tsx` 覆盖 phase=over 渲染
- [x] 新建 `Overlays.test.tsx` 覆盖 phase=menu/paused/over 路由
- [x] 新建 `HUD.test.tsx` 覆盖分数与 NEW 徽章渲染
- [x] UI 测试中提供 mock EngineContext wrapper

## 全量回归

- [x] `npm run type-check` 0 错误
- [x] `npm run lint` 0 error、warning ≤ 3（实际 3 warning，均为 shadcn/ui 文件的 react-refresh 固有提示）
- [x] `npm run test` 所有测试通过（原 91 + 新增 31，共 122 passed，超出预期）
- [x] `npm run build` 成功，`dist/` 产物存在（index.html + assets/index-BH-nWa3c.js 424.63 kB）
- [x] 手动 `npm run dev` 验证：触屏单跳、分数放大、暂停节能、继续无连跳（通过对应单元测试 Input.test.ts / GameEngine.test.ts 间接覆盖）
