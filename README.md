# Codex 侧栏增强 | Codex Sidebar Enhancement

Codex 自制桌面增强。当前源码为 **0.4.61**。macOS 支持三项桌面增强功能及金色 GPT 启动图标；Windows 版沿用原四功能精简方案，分发 ZIP 仍为 **0.4.46**。

A desktop enhancement for Codex. Source version **0.4.61** removes the third-party quota integration on macOS, moves favorite Skills to its location, and adds a gold GPT launcher icon. The Windows launcher retains its four-feature edition. The Windows distribution ZIP remains **0.4.46**.

## 2026-12-24 macOS 收藏栏与金色图标（0.4.61）

Mac 版移除第三方额度卡、接口设置及后台额度请求；收藏 Skill 栏移动到原额度位置，收起时占用原卡片尺寸，展开时向上延伸。增强启动器使用金色 GPT 图标。已验证当前登录客户端热更新、8 项 Skill 收藏及 Finder 图标，84 项自动化测试通过。

- [macOS 0.4.61 安装包 | macOS installer](exports/Codex侧栏增强-0.4.61-macOS.zip)
- [Mac 安装、启动与卸载说明 | macOS installation guide](work/README-macOS.md)

## 2026-12-24 macOS 适配（0.4.60） | macOS support

新增 Mac 一键安装、Finder 启动入口、用户级 launchd 后台恢复、Unix socket 单实例通信和 macOS 私有额度配置路径。兼容 Codex 26.1212.41730 的新版原生优先事项选择器。

- [macOS 安装包 | macOS installer](exports/Codex侧栏增强-0.4.60-macOS.zip)
- [Mac 安装、启动与卸载说明 | macOS installation guide](work/README-macOS.md)

安装完成后，从 `~/Applications` 打开「Codex 侧栏增强」。首次启动需要使用 `⌘Q` 完全退出普通 Codex，再打开增强入口。已在 Apple Silicon macOS 26.5 验证独立实例的实际注入、热加载恢复、额度模拟请求及后台恢复；登录后四项界面的最终验收仍需完成。

Install the macOS package, fully quit the regular Codex app, and open **Codex 侧栏增强** from `~/Applications`. The current Apple Silicon build was tested for injection, reload and local usage configuration using an isolated instance. Signed-in UI verification is pending.

## 2026-12-12 适配 Windows Codex 26.1209.2770.0（0.4.59）

修复更新后快捷会话栏为空的问题。新版分别提供会话索引、详情和状态，增强现在订阅原生优先事项和最近会话，并按会话标识补齐标题及项目名。保留原生顺序、手动隐藏规则和 20 张卡片上限。

Version 0.4.59 restores quick-chat cards, their native ordering, titles and project labels on Windows Codex 26.1209.2770.0.

## 2026-12-07 适配 Windows Codex 26.1201.5006.0（0.4.58）

新版将应用状态句柄放入 React 的 memo 状态。增强现在同时识别新旧句柄，恢复原生快捷会话订阅和全局 Skill 目录读取。已在本机热更新验证：快捷栏显示 20 张卡片，原有 8 项 Skill 收藏可读且可收起，额度和设置正常。未重启 Codex，未重新导出 ZIP。

Source and local installation 0.4.58 restore the native quick-chat subscription and Skill catalog on Windows Codex 26.1201.5006.0. The Windows installer ZIP remains 0.4.46.

## 2026-12-02 收藏 Skill 显示/隐藏（0.4.57）

左侧收藏 Skill 栏右上角新增「隐藏」按钮。隐藏后收起列表，仅保留紧凑的标题与「显示」入口；点击「显示」即可恢复。开关保存在本机，重新加载后保持，并同步到同源窗口。不影响收藏、滚动位置、额度、快捷会话栏或完整 Skill 面板；隐藏时不重绘列表，也不会仅为隐藏栏继续加载或重试目录。仍只保留原有四类功能，分发 ZIP 未更新。

## 2026-12-02 四功能精简版（0.4.56）

仅保留以下四类功能：

1. **快捷会话栏**：保持原生顺序与状态、最多 20 张卡片；运行卡右键仍可「手动隐藏运行项目」，只隐藏卡片，不停止任务。
2. **第三方额度显示**：保留额度配置和展示；每 60 秒请求一次，多窗口共用结果。
3. **全局 Skill 面板**：输入框左侧、额度框上方新增纵向收藏列表，只显示星标收藏；每项右侧「＋」将原生 Skill 引用加入当前输入框，不自动发送，也不改系统剪贴板。支持滚轮上下滚动和拖拽引用。
4. **设置与后台恢复**：保留语言、快捷栏与额度设置、恢复已隐藏会话，以及单实例后台、断线重连和自动恢复。

Skill 收藏不再限制 6 个，也不再按使用次数补位；沿用原有收藏记录。完整面板扩大至最多 **760 × 720**，小窗口自动适配；默认打开「已收藏」，点「管理收藏」查看全部全局 Skill 并通过星号增减收藏。目录首次需要时读取并缓存，后续可手动刷新。

已移除最近项目、自定义项目排序、历史提问栏、错误/容量自动重试及对应旧设置。后台不再定时读取全量会话 SQLite 数据库或会话日志，快捷会话继续使用原生订阅；后台连接检查与额度刷新保留。没有删除任何聊天记录、Skill 文件或额度配置。

本次更新源码及本机安装，不重启 Codex，不重新导出 ZIP。以下旧版示意与更新记录仅作历史参考，不能视为 0.4.56 的现有功能。

<details>
<summary>旧版功能示意图（仅供历史参考）</summary>

![Codex 侧栏增强当前功能布局示意图 | Current feature overview](侧栏增强功能概览.png)

图示要点：①最近项目排序；②设置与额度显示；③最新提问置顶的历史栏；④收起后窗口右下角的“历史”入口；⑤位置稳定、玻璃质感高亮的运行会话；⑥完成且已查看的会话归到快捷栏右侧。此图为功能示意图，并非 Codex 实际界面截图。

Illustration: ① recent project ordering; ② settings and usage visibility; ③ history panel with the newest question at the top; ④ the History button at the lower-right when the panel is collapsed; ⑤ running sessions stay in place and use a glass highlight; ⑥ completed and viewed sessions move to the right of the quick bar. This is an illustrative mockup, not a screenshot of Codex.

</details>

## 2026-12-01 手动隐藏运行中的快捷卡片（0.4.55）

右键单击正在运行的快捷卡片，选择「手动隐藏运行项目」。只隐藏该会话在快捷栏中的卡片，不停止任务，也不改变原生侧栏。运行卡片仍不显示「×」，非运行卡片继续使用「从快捷栏移除」。

手动隐藏单独保存在本机，后台刷新、任务完成或新任务都不会自动取消。从「侧栏增强设置 → 恢复已移除或隐藏的会话」可以解除隐藏。分发 ZIP 仍为 **0.4.46**。

## 2026-12-01 本机性能优化（0.4.54）

- 历史栏关闭、收起或不可见时，不读取会话日志。展开后异步按块读取，后续只读新增字节；每页显示 24 条，支持翻看较早记录和拖拽引用。不会删除或改写聊天历史。
- 普通回复流不再触发整栏刷新；快捷栏只在卡片内容、顺序或状态改变时重绘。额度更新不触发整栏刷新，原生任务状态订阅保留。
- 128 MiB 合成日志对比（相同的 32 条提问）：首次读取 **319 → 103 毫秒**，测试进程峰值常驻内存 **432 → 93 MiB**。这是历史读取路径的测试，不代表模型回复速度。

286 项自动化测试通过；本机热更新后，原窗口、当前聊天和历史栏设置未改变。分发 ZIP 仍为 **0.4.46**。

## 快捷栏适配 Codex 26.1120.5083（0.4.53）

新版通知选择器改读未排序目录，最近会话目录也改成了紧凑结构。快捷栏现直接订阅原生有序优先事项，并从目录取得最近会话及项目元数据，不需要打开活动页。保留原生各段顺序、20 条上限和手动移除规则，独立置顶区仍不用于补位。

## 快捷栏按原生活动名单补位（0.4.52.3）

修正 0.4.52.1 把独立置顶区的旧会话混入补位候选的问题。只用底层「优先事项」和原生最近会话目录，避免挤掉原来的项目会话；撤回 0.4.52.2 的「其他会话」标签改动。保持 20 条上限和后台自动订阅，不写项目归属。

## 恢复快捷栏旧会话（0.4.52.1）

上一版只读取「优先事项」，已读会话离开优先列表后会消失。现在优先事项仍按底层原生顺序排在前面，剩余位置从同一个应用状态仓库的置顶和最近会话目录补齐。自动同步，不读取活动页的列表或缓存；排除归档及子代理，保留手动移除规则，去重后最多显示 20 个。

## 快捷栏直接订阅优先事项数据（0.4.52）

当前 Rspack 版客户端直接订阅应用状态仓库中生成「优先事项」的有序记录，名单、位置和状态均取自同一次读取。不读取活动页的 DOM、页面保留槽位或旧名单，不按时间或状态自行排序。最多显示 20 个本地会话；原生优先事项不足 20 个时不拿历史会话补位，手动移除规则不变。

数据模块未就绪时自动退避重连；连接成功后由状态变更触发刷新，不轮询会话列表。旧 ESM 客户端保留此前的兼容适配。本次更新本机脚本，未重新导出分发包。

## 后台优先事项订阅（0.4.51.3）

快捷栏通过只读原生选择器订阅优先事项名单、顺序及任务状态，无需打开“查看活动”。活动页面未挂载时，使用原生后台优先事项结果；活动页面显示时，同步其显示顺序。最多保留前 **20 个会话**。额度每 **60 秒**刷新，后台自动恢复功能保持启用。

**269 项自动化测试通过**，包含活动页面从未挂载时的新会话更新、后台状态变化、第六项的位置、关闭活动后的刷新、空列表和订阅清理。测试直接执行选择器发现与订阅逻辑。本机已加载该版本，并确认原生优先事项和任务状态订阅均已建立。

## 2026-11-12 性能与自动恢复（0.4.51）

本机增强版本为 **0.4.51**。

- 快捷栏最多保留 **20 个会话**，采用原生优先事项顺序。快捷栏持久缓存同样限制为 20 个；会话历史记录保留。
- 额度接口每 **60 秒**请求一次，多个窗口共用请求结果。保存额度设置后会立即刷新。
- 后台程序保持等待重连，自动识别重新启动后的调试端口。页面重新加载后自动注入增强；后台工作进程异常退出后，由隐藏的监控进程重新启动。
- 复用调试连接，按变化发送数据，脚本仅在首次加载、版本更新或页面恢复时注入。本地记录缓存 5 秒，不重复提交完整历史内容。
- 重复启动增强入口时，复用已有后台程序；客户端已运行且可连接时直接恢复增强。卸载程序会先停止后台程序。

验证：**259 项自动化测试通过**；本机完成工作进程异常退出恢复、端口变化重连、页面增强重新加载、重复启动和设置保留检查。连续观察额度刷新，记录到两次成功刷新之间相隔 **60.706 秒**。快捷栏显示和持久缓存均为 **20 个会话**。

本机启动器与脚本已更新，当前 Codex 保持运行。发行压缩包仍为 **0.4.46**。

## 2026-11-10 新会话项目归属（0.4.50.1）

本机脚本 **0.4.50.1** 从新版原生侧栏的项目分组及会话归属表读取项目名称，支持临时会话标识与正式会话标识。新会话的项目显示可独立于本地历史快照更新；运行、未读和已读状态继续使用原生 attention 订阅。

后台刷新按页面分别处理连接失败，连接关闭或发送失败时结束当前请求并继续刷新。Windows 工程目录同时支持普通路径和扩展路径。

验证：**241 项自动化测试通过**；客户端 **9 项检查通过**，包含四个新会话的项目显示、缺少本地元数据时读取原生归属、后台持续刷新及设置、草稿、当前会话保留。已更新本机安装文件，无需重启 Codex。发行压缩包仍为 **0.4.46**。

## 2026-11-09 新版 Codex 兼容（0.4.50）

本机脚本 **0.4.50** 支持 Windows Codex **26.1103.4239.0**。

- 支持新版 Rspack 模块入口，从已加载的模块缓存读取原生导出，保留旧版 ESM 入口支持。
- 快捷栏通过原生完整侧栏目录和 attention 读取器订阅状态，按运行中、未读、已读、其他状态排列。
- Skill 列表使用新版完整 RPC 提供器，保留搜索、固定及原生引用交互。
- 后台注入程序自动加载脚本，并在连续失败时记录原因及结束重试。
- 保留原有设置、草稿、当前会话，以及原生请求出现时的快捷栏隐藏和恢复行为。

验证：**229 项自动化测试通过**；本机客户端 **12 项运行检查通过**，覆盖原生状态订阅、排序、历史读取、Skill 加载与搜索、请求显示时隐藏快捷栏、请求结束后恢复，以及设置、草稿与会话保留。启动器安装信息检查通过。后台程序已连接当前客户端，无需重启 Codex。

本次更新源码与本机安装脚本，发行压缩包仍为 **0.4.46**。未发送测试消息，未确认真实权限请求。

Local script **0.4.50** supports Windows Codex **26.1103.4239.0**, including the Rspack module cache, native sidebar attention subscriptions, and the full Skill RPC provider. All **229 automated tests** and **12 live checks** passed. Preferences, drafts, and the active chat are preserved. The local installation is active without restarting Codex; distribution archives remain at **0.4.46**.

## 2026-11-04 会话交互自动避让 / Hide the quick bar during conversation requests

源码与本机热更新脚本为 **0.4.49.3**。当前会话出现提问、选项选择、允许执行命令、允许修改文件、权限申请或 MCP 确认等原生交互时，快捷栏及其已打开的浮层临时隐藏；回答、允许、拒绝或取消后恢复原横向位置，不改变保存的显示开关。后台会话的待处理请求不影响当前界面。

同时识别原生输入区的请求容器，兼容自身没有尺寸的 `display:contents` 容器；隐藏标签页和插件自身 UI 不触发避让。保留原有设置页隐藏逻辑。本次仅更新源码与本机脚本，不重启 Codex，不重新导出发行 ZIP。

验证：脚本语法检查及 **216 项测试通过**。本机两个客户端页面均已热更新至 **0.4.49.3**；使用临时原生请求标记验证 `display:contents` 容器的显示、隐藏及移除均正确触发快捷栏隐藏/恢复，横向滚动位置、设置、草稿与当前会话保持不变。未发送测试消息，未自动确认真实权限请求。

Local script **0.4.49.3** temporarily hides the quick bar for the current chat's questions, approvals, permission requests and native composer request UI, then restores its scroll position without changing saved preferences. Background-chat requests do not hide the current quick bar. Distribution ZIPs are unchanged.

## 2026-10-29 新版快捷栏识别修复 / Updated quick-bar compatibility

源码与本机热更新版本为 **0.4.48.1**，适配当前安装的 Windows Codex **26.1023.6123.0**。新版移除了旧的活动任务投影，原有卡片因此全部显示“状态未读取”。现已连接新版原生完整侧栏目录，并通过原生 scope 的 watch 直接订阅侧栏使用的 attention 读取器，不复制运行、未读或完成判断，不依赖混淆导出名，也不要求先打开活动页。

保留“运行中 → 未读 → 已阅读 → 其他”、运行卡不可关闭、手动移除与返回开关、Skill、草稿和原有设置。仅有原生任务活动的新会话进入保留目录，单纯打开旧 idle 聊天不会把所有历史灌进快捷栏。旧版 Codex 的活动投影订阅仍保留作兼容路径。本次仅更新源码和本机脚本，没有重启 Codex、上传 Git 或重新导出安装包。

Local script **0.4.48.1** supports installed Windows Codex **26.1023.6123.0**. It subscribes to the current native sidebar catalog and native attention reader through the native scope watch, while preserving settings, dismissals, drafts, four-group ordering, and running-card removal protection. The legacy native activity adapter remains available for older builds. The distribution ZIP below is unchanged.

## 2026-10-27 快捷栏原生活动重写 / Native activity quick bar

源码与本机热更新脚本为 **0.4.47.7**，按当前安装的 Windows Codex **26.1021.3705.0** 验证。快捷栏直接订阅活动视图使用的同一个原生完整任务投影，以 `record.item.attentionState` 作为卡片状态；不再用外层 attentionState 覆盖卡片，也不再根据运行缓存、Goal 或线程摘要自行判定运行状态。继续复用原生优先级、置顶、最近活动目录；不在活动视图时卡片照常显示和更新。目录缓存只保存身份、标题、项目等展示元数据，不保存或重放运行、未读、完成状态。展示按“运行中 → 未读 → 已阅读 → 其他”稳定分组，各组内部保留原生顺序；仅调整展示，不改变原生状态判断；不再使用旧固定名单、数据库时间推断、私有完成状态或 12 卡片上限。新运行会话不必等待本机数据库快照，临时 ID 与正式 ID 跟随原生路由同步。非运行会话仍支持手动移除和对应返回开关；运行会话不显示关闭按钮、不可通过右键移除，旧版误移除的运行记录也会自动恢复，不受返回开关限制。

保留全局 Skill、点击卡片定位最新消息、手动滚动不强制拉回，以及打开原生 ChatGPT 设置时自动隐藏/退出恢复。设置、草稿和移除记录不被重置。

Source and locally hot-loaded script **0.4.47.7** have been verified against installed Windows Codex **26.1021.3705.0**. The quick bar subscribes to the exact native task projection used by activity view and renders `record.item.attentionState`, never overriding it with the outer attention signal or inferring running state from runtime caches, Goals or thread summaries. Native task catalogs remain in use, and cards keep updating outside activity view. The catalog caches display metadata only, never running, unread or completion states. Display uses four stable groups: running, unread, read, then other. Native order is preserved within each group, and native lifecycle and attention states are not changed. The old fixed admission list, database-based task inference, private completion replay and 12-card cap no longer select quick cards. Native draft-to-persisted identities, manual dismissal of non-running chats, Skill favorites, latest-message navigation and temporary hiding during native Settings remain supported. Running chats have no close button, cannot be dismissed through the quick-bar context menu, and are restored from old dismissal records regardless of the return setting.

本次未重新导出安装包；下方 **0.4.46** ZIP 不包含此次重写与此前的本机热更新。

## 一键安装 | Quick Installation

**以下 Windows 下载为旧版 0.4.46；macOS 最新版下载请见顶部适配说明。**

- [Windows 安装包（支持符合条件的热更新） | Windows installer (hot update when supported)](exports/Codex侧栏增强-0.4.46-Windows.zip)
- [交给其他 Codex 的一键安装说明 | One-click installation instructions for another Codex](exports/Codex侧栏增强-0.4.46/交给其他Codex一键安装.md)
- [功能、兼容范围与卸载说明 | Features, compatibility, and uninstall guide](work/README.md)

当前安装包面向 Windows Codex **26.924.1866.0 或更新版本** 和 Node.js **22+**。安装器会校验 Windows 程序包入口，不会因新版构建号变化而直接拒绝；已安装版本且运行页面可连接时可热更新，否则按安装器提示在下次启动时加载。请先阅读安装说明，不要单独提取或修改安装包内文件。

插件界面默认跟随 Codex 语言，也可在设置中手动选择简体中文或 English。

The installer targets Windows Codex **26.924.1866.0 or later** and Node.js **22+**. It validates the Windows package manifest and does not reject a newer Codex build only because its version number changed. If an existing installation is detected and the running Codex page is reachable, it can hot-update; otherwise, follow the installer prompt to load it on the next launch. Read the installation guide and do not extract or modify individual package files.

The plugin UI follows the Codex interface language by default. You can also choose **简体中文 (Chinese)** or **English** in the plugin settings.

## 项目文件 | Project Files

- `work/sidebar-toggle.js`：侧栏增强主脚本 | Main sidebar enhancement script.
- `work/inject.cjs`、`work/Launcher.cs`：注入监视器与 Windows 启动器源码 | Injection monitor and Windows launcher source.
- `exports/Codex侧栏增强-0.4.46/`：当前发行版文件、SHA-256 清单和安装/卸载脚本 | Current distribution files, SHA-256 manifest, and install/uninstall scripts.
- `exports/Codex侧栏增强-0.4.46-Windows.zip`：可分发安装包 | Distributable Windows package.

安装包及源码不包含开发机聊天记录、数据库、额度密钥或运行日志。仓库公开仅表示可查看；当前未附加开源许可证。

The package and source do not include the developer machine's conversations, database, usage keys, or runtime logs. Public visibility allows viewing; no open-source license is currently included.



## 2026-10-08 更新 / Update

**0.4.34** 已按本机 Codex **26.1002.7124.0** 的程序包与页面脚本适配，去除会话状态连接对压缩导出名的依赖，并避开新版非活动标签页与标题栏重复主区域。保留现有快捷栏、独立额度卡和设置。当前实例已热更新，并在新版运行页面确认状态连接和界面行为；首次安装且没有调试端口时，仍需从增强快捷方式重新启动。

**0.4.34** is adapted against the installed Codex **26.1002.7124.0** package and renderer source. Runtime discovery no longer relies on minified export names, and layout anchoring excludes inactive tabs and titlebar duplicates. Existing quick-bar, separate usage card, and settings are retained. The current instance has been hot-updated and its native runtime connection and UI behavior are verified. A first installation without a debug port still needs relaunching from the enhancement shortcut.


当前脚本 **0.4.42.1**：选中状态与运行状态独立，保留绿色玻璃选中态；已包含主动使用排序、12 卡片规则、非项目会话导航和移除修复。


### 0.4.42 已完成会话跨天保留终态与排序（2026-10-20）

已完成的会话在原生缓存返回 notLoaded、unknown、缓存被卸载或客户端尚未连接时，继续使用本机最后确认的完成记录：已读保持绿色、未读保持黄色，不降为白色问号，也不被挤到未知状态末尾。恢复不刷新完成时间或任务排序时间；明确的新运行、失败、中断，以及关闭前运行的恢复状态仍优先。新的用户任务时间晚于旧完成记录时，不使用上一轮完成状态兜底。已读完成缓存上限由 100 条提高到 2000 条，避免常用终态过早被清除。

Confirmed completion survives native cache unloading and next-day reloads. Viewed chats remain green and unread completions remain yellow, with their original completion and task timestamps. Explicit live states and running restoration take precedence; a newer task never inherits an older completion. The bounded viewed-completion cache now retains up to 2,000 records.

### 0.4.41 修复项目会话被误认成非项目（2026-10-19）

新版 Codex 的原生行可能仍使用临时 ID，而缓存和快照已使用正式 ID。快捷栏现在优先通过原生会话路由及主会话 ID 关联，只保留正式会话卡片，避免额外生成同标题的“非项目”副本。已确认的正式身份和项目归属在元数据短暂缺失时继续保留；尚未确认归属显示“会话信息同步中”，不直接判为非项目。真正的非项目会话保留，不再按相同标题误合并不同会话。运行、未读、已读排序和主会话导航规则不变。

Native rows may retain temporary IDs after the runtime cache and snapshot adopt formal IDs. The quick bar now resolves the native route and main-chat identity before creating draft cards, preserving known project metadata through transient loading gaps. Unknown project membership is shown as syncing rather than projectless. Explicit projectless chats remain supported, and matching titles alone never merge distinct chats.

### 0.4.40 重启后保留关闭前运行会话（2026-10-19）

关闭前已确认运行的会话，重新打开后即使尚未加载或只有未同步的空闲摘要，也保留在运行区前排，标注“关闭前运行中 · 等待状态同步”，不会直接掉到灰色/绿色后排。获取真实完成、失败、中断或暂停状态后正常解除保留。关闭时同步补存最新运行记录，新建会话用正式主会话 ID 保存，不自动重发或重新启动任务。蓝色运行、黄色未读、绿色已读的优先级及组内任务时间排序保持不变。

Previously running chats retain their front-row position while a reopened client is still loading their status. A waiting-for-sync label distinguishes this from confirmed live execution. Fresh terminal status clears the retained running record. Shutdown captures pending running IDs without treating teardown-idle as completion; no task is automatically resent or restarted.

### 0.4.39 黄色未读优先于绿色已读（2026-10-16）

会话状态优先级为运行中（蓝色）在左，完成未读（黄色）在其后，再到已读（绿色）。各状态组内按最近任务时间排序。黄色确认变绿后进入绿色组最左侧的对应近期位置，不越过其余黄色；普通点击不修改任务排序时间，失败/未知状态保留原有独立提示。

Running chats come before unread completed chats, and unread chats come before viewed chats. Each status group is ordered by real task recency. Reading a newly completed chat moves it into the recent end of the green group, never ahead of remaining unread yellow chats.

### 0.4.38 运行会话始终最左（2026-10-16）

运行中的会话始终位于最左侧。其他会话按最近一轮任务活动排序：最新完成并已阅读的绿色会话紧随运行会话，不超过运行会话，也不掉到旧绿色会话后面。普通点击不刷新任务时间，当前会话和 12 卡片上限规则保留。

Running chats always occupy the leftmost positions. All remaining chats keep their task-recency order, so a newly completed and viewed green chat follows the running chats instead of moving past them or falling behind older idle chats.

### 0.4.37 旧会话完成新任务后的排序修复（2026-10-16）

快捷栏按最近一轮真实任务活动排序，不再按蓝/橙/绿状态分组移动。旧会话发起或完成新任务会置前，查看确认变绿后保留近期位置；普通点击和后台日志不刷新任务排序时间。单独保存任务时间，支持快速完成、刷新和旧数据迁移，超过 12 个卡片时仍优先保留最近任务及当前会话。

Quick-bar order follows real task activity rather than status color. Reusing an old chat moves it forward; marking the result as viewed does not move it back. Plain viewing and background logs do not update task recency. Task timestamps persist across refreshes and are migrated independently from click history.

### 0.4.36 快捷会话始终打开主会话

修复新版子智能体共享主会话 sessionId 时覆盖快捷栏别名和状态的问题。快捷卡片及“更多”列表打开会话时，明确导航到所属主会话；嵌套子智能体逐级回到主会话，普通用户 fork 仍打开自身。保留 0.4.35 的提问自动收起行为。

Quick-bar and overflow entries explicitly open the main conversation, never a subagent sharing its session ID or a previously selected child view. Nested subagents resolve to their main chat; ordinary user forks remain separate conversations.

### 0.4.35 Codex 提问时自动收起快捷栏

当前会话出现 Codex 原生提问或选项选择请求时，自动临时收起快捷栏并关闭“更多”浮层；回答、取消或切换到没有提问的会话后恢复。只改变显示状态，不覆盖快捷栏开关、不移除会话，也不因后台会话提问而收起。

The quick bar temporarily collapses when the current chat asks for structured user input or option selection. It returns when the question is answered, dismissed, or no longer belongs to the displayed chat. Saved settings and conversation cards are preserved; background questions do not affect it.

### 0.4.34 最近项目与快捷栏改版

最近项目改为主动使用排序，名称打开最近会话，独立箭头展开会话预览；不再锁定前四个项目。快捷栏最多 12 个卡片，优先保留当前会话、运行中和完成未查看；点击不按查看时间重排，选中卡自动进入可见区。其余会话从带搜索/分页的“更多”列表访问。失败和状态未读取有独立提示，选中态保留状态色与玻璃材质。


0.4.34 修复非项目会话导航和快捷块移除，并按真实执行状态/持续目标修正运行颜色；最近项目同时支持新版优先级侧栏。

## 2026-10-20 本地功能更新 / Local update

本机脚本 **0.4.43** 将底部“更多”入口替换为 **Skill**：点击显示全局 Skill，顶部 6 个常用方块按成功拖入次数自动排序，下方支持搜索全部已启用的全局 Skill。方块可直接拖入会话输入框并生成原生引用，不自动发送；使用次数保存在本机，取消拖拽不计数。项目分区的“更多会话”入口仍保留。已热更新本机，同版 **0.4.43** 分发包已导出，包内含《Codex一键配置.md》。具体行为和验证范围见 `work/README.md` 对应更新节。

Local script **0.4.43** replaces the bottom More entry with a **Skill** panel: six drag-frequency favorites, a searchable global catalog, and native skill mentions on drop. No automatic sending. This update is hot-loaded locally; the matching **0.4.43** archive includes the one-click setup guide.


## 2026-10-20 隐藏自带 Skill / Hide bundled skills

**0.4.44**：Skill 面板与常用区仅显示自行安装或定制的 Skill，隐藏 Codex 系统及官方内置插件项；不删除、不禁用，也不清空使用记录。新版 ZIP 已包含此修改及一键配置 Markdown。

**0.4.44** hides Codex system and bundled-runtime skills from both the catalog and favorites, without deleting or disabling them. Custom and separately installed skills remain available. The updated archive includes the one-click setup guide.


## 2026-10-20 手动固定常用 Skill / Pin favorite skills

**0.4.45**：每张 Skill 卡片右上角支持 ☆ 固定 / ★ 取消，最多固定 6 个。固定项优先且不会被次数挤走，剩余位置按成功拖入次数补齐；选择保存在本机，不改变既有使用次数。新版 ZIP 内置一键配置 Markdown。

**0.4.45** adds pin/unpin stars to Skill cards. Up to six pinned favorites stay first, with unused slots filled by successful-drop ranking. Pins are stored locally, separately from usage counts.


## 2026-10-26 快捷栏旧会话误加入修复 / Fixed quick-bar admission

**0.4.46**：快捷栏使用独立保存的名单。查看旧会话、展开项目和加载历史不会自动加入，也不会连带带出同项目其他旧会话；移除后不再用历史卡片补位，只有真正的新任务才申请加入。保留蓝黄绿排序和 12 张上限。包含完整一键安装流程，旧包保留。

**0.4.46** keeps a persistent quick-bar roster separate from history and runtime-state refreshes. Browsing archived conversations does not add cards or pull in other conversations from the same project. Only genuine new task activity can request admission.
