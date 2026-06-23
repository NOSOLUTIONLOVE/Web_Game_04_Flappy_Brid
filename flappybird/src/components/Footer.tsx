/**
 * Footer - 底部快捷键说明
 */

export function Footer() {
  return (
    <div className="text-center text-xs text-muted-foreground space-y-1 px-2">
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <span>
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">Space</kbd>
          <span className="mx-1">/</span>
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">↑</kbd>
          <span className="mx-1">/</span>
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">W</kbd>
        </span>
        <span>跳跃</span>
        <span className="opacity-50">·</span>
        <span>
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">P</kbd>
          暂停
        </span>
        <span className="opacity-50">·</span>
        <span>
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">R</kbd>
          重开
        </span>
        <span className="opacity-50">·</span>
        <span>
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">M</kbd>
          静音
        </span>
      </div>
      <div className="text-[10px] opacity-70">
        移动端直接点击画面跳跃 · 200ms 防双击
      </div>
    </div>
  );
}
