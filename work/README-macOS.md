# Codex 侧栏增强 macOS 0.4.61

适用于 Mac 版 Codex 桌面客户端（`ChatGPT.app` 或 `Codex.app`，程序包 ID 为 `com.openai.codex`）。本次在 Apple Silicon macOS 26.5、Codex 26.1212.41730 和 Node.js 24.24.0 上验证。需要 Node.js 22 或更新版本，安装器可使用 Codex 自带的 Node.js。

## 安装与启动

1. 完整解压 macOS ZIP，双击 `安装-mac.command`，或在仓库根目录运行 `./work/安装-mac.command`。
2. 安装后在 Finder 的个人「应用程序」目录（`~/Applications`）找到使用金色 GPT 图标的 **Codex 侧栏增强.app**。也可以把它拖到 Dock。
3. 如果普通 Codex 正在运行，使用 `⌘Q` 完全退出，再打开增强入口。入口会启动原版 Codex，并连接本机调试端口加载增强。
4. 之后打开 Codex 时使用增强入口。已有可连接的调试实例时，重新安装可直接热加载更新。

非标准安装位置可以在终端设置 `CODEX_SIDEBAR_APP` 为 Codex 应用程序包的绝对路径后运行安装命令。安装器会验证应用程序包标识并寻找 Node.js。

## 功能

- 快捷会话栏，使用原生优先事项和最近会话的顺序，最多显示 20 张卡片。
- 全局 Skill 收藏移到输入框左侧原额度卡位置。展开向上显示收藏，收起占用原卡片位置，点击「＋」或拖拽可将原生引用加入输入框。
- Mac 版自 0.4.61 起移除第三方额度卡、额度接口设置及所有后台额度请求。
- 增强设置、手动隐藏恢复，以及通过 macOS `launchd` 进行后台单实例监控、断线重连和异常退出恢复。

安装文件位于 `~/Library/Application Support/CodexSidebarEnhancement`。调试连接仅使用 `127.0.0.1`。安装和启动入口无需管理员权限。

## 检查与卸载

运行 `node work/mac-launcher.cjs --check` 可以检查当前应用路径、版本、Node.js 和运行状态。加载后，后台记录在 `~/Library/Application Support/CodexSidebarEnhancement/probe.log`。

双击 `卸载-mac.command` 会停止后台、尝试清理已注入的页面、删除增强入口和脚本。既有配置及 Codex 聊天记录保留。退出 Codex 并重新打开普通 Codex 后，临时调试端口也随原实例关闭。

## 验证范围

0.4.61 已在登录状态的 Mac Codex 26.1212.41730 热加载验证。额度卡及 API 设置项已移除，后台不再读取或请求额度配置，收藏栏折叠时与旧额度卡同为 150 × 51，展开时向上延伸并成功读取现有 8 个收藏。原快捷会话栏显示 20 张卡片，并验证后台热更新恢复与 Finder 金色 GPT 图标。84 项自动化测试通过。

0.4.60 曾在独立 Mac 实例验证实际页面注入、重复后台启动、页面重载、异常退出后 Unix socket 接管和 launchd 自动重启。
