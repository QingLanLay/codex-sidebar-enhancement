# Codex 侧栏增强 0.4.46 · 当前测试版 / Codex Sidebar Enhancement 0.4.46 Preview

## 安装
1. 目标电脑安装 Windows Codex **26.924.1866.0 或更新版本** 和 **Node.js 22+**（https://nodejs.org/）。安装器会校验 Windows 程序包入口，不会因新版构建号变化而直接拒绝；若新版内部界面变化，仍可能需要更新插件脚本。
2. 解压整个压缩包，双击“安装.cmd”，或让 Codex 按《交给其他Codex一键安装.md》执行。安装器会校验包内文件，无需管理员权限。
3. 已安装增强且当前页面可连接时，升级会热更新并确认新版本，不必退出 Codex；首次安装或没有可连接页面时，安装器会提示从新建的 Codex 快捷方式启动。日常启动使用无控制台 EXE，不弹 PowerShell。

安装目录：%LOCALAPPDATA%\CodexSidebarEnhancement。桌面和用户开始菜单的同名快捷方式会备份后替换，卸载时恢复。原先固定到任务栏的官方图标需要重新固定新入口；商店、协议链接及其他官方入口不自动加载增强。未设置开机启动，不修改官方安装文件。

Codex 更新后内部接口可能变化，需要新版增强；安装器会检查适配版本。若更新导致启动路径失效，请重新获取适配包。

插件界面默认跟随 Codex 语言，也可在设置中的“界面语言 / Interface language”选择“跟随 Codex / Follow Codex”“简体中文 / Chinese (Simplified)”或“English”。选择会立即生效并保存在本机。

### 热更新

侧栏脚本通过原子替换写入，已运行的注入监视器会在约 2 秒内重新读取新脚本；安装器等待当前页面报告新版本后，才输出 `mode=hot-update`。如 `inject.cjs` 变化，安装器只重启后台 Node 监视器，不重启 Codex。文件替换前的版本保存在安装目录 `backups` 子目录。首次安装如果 Codex 没有调试端口，则只能配置快捷方式并在下一次启动时加载。

## 功能
- 快捷栏独立保存名单：查看旧会话、展开项目和加载历史不会自动加入或带出同项目其他旧会话；移除后不再用历史会话补位，仅真实新任务可申请加入。
- 底部固定 Skill 入口，顶部 6 个常用方块支持手动星标固定，固定优先、空位按成功拖入次数补齐；搜索全部全局 Skill，拖入会话输入框生成原生引用，不自动发送。
- 已完成会话跨天或缓存未加载时保留最后确认的黄/绿终态及原任务时间，不变白色问号、不掉到末尾；真实新状态优先，已读完成记录最多保留 2000 条。
- 修复原生临时会话 ID 与正式 ID 不一致造成的项目/非项目重复卡片；项目元数据暂缺时保留已知归属或显示同步中，不按同标题误合并独立会话。
- 关闭前运行中的会话在重启初期保留运行区位置，并提示等待状态同步；确认完成或中断后正常解除，不自动重复发送任务。
- 快捷会话及更多列表始终打开所属主会话，不跳进子智能体；普通用户 fork 保持独立。
- Codex 在当前会话发起原生提问/选项选择时，快捷栏自动临时收起；回答或取消后恢复，不改变保存的开关，不受后台会话提问影响。
- 原生分区内项目按最近主动使用排序，后台输出不会刷新使用时间。
- 最近项目显示最近主动使用的 5 个工程；打开项目/会话、新建或发送提问时记录使用时间，后台回复与日志不会改变顺序。项目名称进入最近使用的会话，独立箭头展开最多 5 条会话预览。固定工程继续使用原版置顶。
- 输入框下方快捷栏最多保留 12 个用户会话卡片，按状态优先级排列：运行中（蓝色）→ 完成未读（黄色）→ 已读（绿色）；各组内部按最近任务时间排序。最新已读会话位于绿色组最左侧，不越过运行中或未读会话。普通点击和后台日志不改变任务排序时间，当前会话优先保留，更多列表、错误/未知提示与玻璃选中态继续保留。
- 右侧使用固定高度的方块卡片列出当前会话的全部历史提问，按最新提问在上、最早提问在下排列，并显示每条提问后的 Codex 回复摘要；每张卡显示会话名、最近用户输入和 Codex 回复摘要，超长路径、连续英文和 Markdown 会在卡片边界内换行裁切。右栏展开时，Codex 原生“输出内容”浮层移入右栏显示；右栏收缩后恢复原生浮层位置和展开方式。右栏左边缘可拖拽调整宽度并自动保存；收缩按钮位于右侧右下角的小栏正中间；收起后只在窗口右下角保留“历史”按钮用于重新展开。单击卡片会像原版左侧一样打开对应会话，拖到输入框会将卡片中的双方文本生成 Codex 原生“粘贴的文本”附件，不占用输入框正文。
- 原版右键菜单追加“新建项目会话”“从快捷栏移除”。新建的项目会话会立即显示在快捷栏；可选择被移除的会话再次活动后是否回到快捷栏，也可一键恢复全部已移除会话。
- 失败会话自动识别模型容量、503 Service Unavailable、auth_unavailable、no auth available、server_error 等错误，在当前会话内后台调用原生“重试/继续”动作；即使界面不显示按钮，也会调用 Codex 内部恢复动作；默认自动启动，无需手动切换会话。
- 额度与“设置”嵌在右侧会话栏底部；单击额度卡片可隐藏或显示额度，按住 Shift 单击可切换额度项。项目排序、快捷栏、右侧输入历史面板、移除后回归和额度接口均在一个面板中配置，状态自动记忆。关闭右侧栏后，窗口右下角仍保留小型“设置”入口。
- 插件界面支持简体中文和英文；默认跟随 Codex 界面语言，也可在设置中手动切换。

## 卸载
完全退出 Codex，运行安装目录里的“卸载.cmd”。保留官方 Codex、聊天数据和本机界面偏好。

设置面板中的开关在选项右侧以方框对勾显示，修改后即时生效并保存在本机；额度接口地址和密钥通过“保存额度设置”单独保存。

## 说明
DIY 桌面增强，不是官方插件市场扩展。包含 EXE 源码，运行需要 Windows .NET Framework 4.x（Windows 10/11 通常自带）和 Node.js。首次启动可能刷新一次主界面。排障日志在安装目录 probe.log。

当前为分发测试版。安装包不包含开发电脑账号、聊天、数据库、日志、运行配置、额度地址、密钥或个人偏好，只会在目标电脑本地读取会话状态与预览。

## English

### Install

1. The package targets Windows Codex **26.924.1866.0 or later** and Node.js **22 or later**. The installer validates the Windows package manifest and does not reject a newer Codex build only because its version number changed; UI changes in a future build may still require a script update.
2. Extract the complete ZIP and run `安装.cmd`, or follow the one-click guide in `交给其他Codex一键安装.md`. Administrator privileges are not required.
3. When an existing installation and its running Codex page are reachable, updates are applied live without restarting Codex. For a first install or an unavailable debug page, follow the installer prompt to launch Codex from the created shortcut.

The plugin UI follows the Codex interface language by default. In Settings, choose **Follow Codex**, **Chinese (Simplified)**, or **English**; the choice takes effect immediately and is saved locally.

### Features

- Preserve confirmed completion colors and task order across next-day reloads and unloaded native caches. Live states take priority; retain up to 2,000 viewed completion records without refreshing their timestamps.

- Resolve temporary native row IDs to their formal main-chat identity before adding quick cards. Missing project metadata is not treated as projectless; distinct chats with matching titles stay separate.

- Retain previously running chats at the front while a reopened client synchronizes status; clear the retained state on confirmed completion or interruption, without resending tasks.

- Quick-bar and overflow entries open the main chat instead of a subagent. Ordinary user forks stay separate.

- Temporarily collapse the quick bar when Codex asks for structured input in the current chat; restore it after the question is answered or dismissed, without changing saved settings or reacting to background chats.

- Sort projects by recent conversation activity and keep the five recent-project slots stable.
- The quick bar keeps up to 12 chats, prioritizing running chats, then unread completed chats, then viewed chats. Each group is ordered by real task recency. Newly read chats stay at the recent end of the green group, never ahead of yellow unread chats. Plain clicks do not alter task order; active-chat retention, overflow, and glass selection remain unchanged.
- The right history panel shows all questions from the current conversation, newest first, with Codex reply previews. Cards can jump to a turn or be dragged into the composer as a native pasted-text attachment.
- Collapse the history panel to restore the normal composer layout; only a compact **History** button remains at the lower-right corner. When expanded, the panel can be resized and remembers its width.
- Add project-conversation creation and quick-bar removal to the native context menu. Removed sessions can be restored manually or when they become active again.
- Configure project sorting, the quick bar, history panel, usage display, capacity-error retry, and interface language from the Settings panel. Checkbox controls are shown at the right of each toggle.

### Hot updates, uninstall, and privacy

The installer applies atomic file replacement and confirms the new script version before reporting `mode=hot-update`. It does not close Codex. To uninstall, fully exit Codex and run `卸载.cmd` from the installation directory; official Codex files and conversation data are preserved.

This is a community desktop enhancement, not an official Codex extension. No developer-machine account, conversations, database, usage key, runtime logs, or personal preferences are included in the package. No open-source license is currently included.


## 0.4.34 新版兼容 / Upgrade compatibility

- 2026-10-08 按本机 Windows Codex **26.1002.7124.0** 的程序包与页面脚本完成适配；安装仍按程序包结构校验，不锁定单一构建号。
- 会话运行状态连接不再依赖随更新改变的压缩导出名；直接发现已有 React 上下文中的本机客户端，不写入客户端状态。
- 历史侧栏和快捷栏选择当前可见的主面板、输入框；排除标题栏的重复 main 区域与隐藏、inert 的非活动标签页。
- 保留已有 12 个快捷块、状态排序、防闪烁、独立额度卡及本机设置。安装前自动备份被替换的插件文件。
- 0.4.34 已在当前新版 Codex 页面热更新；本机客户端状态连接、最近项目、12 卡片上限、当前选中可见及更多列表均已进行页面验证。安装不会自动关闭或重启 Codex。

Adapted against the installed Windows Codex **26.1002.7124.0** package and renderer source on October 8, 2026. Runtime discovery no longer relies on minified export names. Panels follow the visible composer/main tab, excluding hidden tabs and duplicate titlebar areas. Existing customization and local settings are preserved. The current upgraded Codex page has been hot-updated and its native runtime connection and UI behavior are verified. Installation does not stop or restart Codex.


### 2026-10-08 选中态保留（脚本 0.4.34.2）

当前选中状态与运行/完成状态分离：绿色已查看或空闲会话被选中时，显示绿色玻璃渐变、模糊、亮边与内高光；切换离开后清除选中材质。蓝色运行会话保留蓝色玻璃态，橙色未查看会话保留其状态色。当前版本同时包含主动使用项目排序和稳定 12 卡片规则。已通过当前 Codex 页面内隔离克隆节点的选中/取消选中样式测试。


## 0.4.34 主动使用与快捷栏规则

- 本机主动使用记录只存项目/会话 ID、时间和历史提问 ID，不存提问内容或密钥。首次从现有历史时间建立基线，之后由进入会话、点击项目、新建与新增用户提问更新。旧固定槽位不再作为最近项目来源。
- 删除/改名的项目由完整项目目录同步；项目展开项从 ID 和元数据渲染，不克隆原版 React DOM。
- 12 个卡片是可见集合上限，未入栏的会话仍留在更多列表；列表支持搜索、50 条分页和原版会话右键动作。
- 当前会话优先保留；组内位置不因点击或后台更新时间跳动，运行/完成/查看等状态变化才跨组调整。
- 新版运行状态从本机客户端缓存和原生状态/回合事件订阅获取；notLoaded 不作为 idle 或已完成。
- 设置、配额、历史栏、绿色选中玻璃态和原版导航均保留。安装仅重启后台注入监视器，不退出 Codex。


## 0.4.34 功能回归修复

- 非项目与未加载会话均可经当前页面的原生 React Router 导航；已加载会话优先调用原版行的导航动作，不依赖外层 DOM click 或不处理导航的主进程消息。
- 每个快捷块右上角新增 × 移除按钮；右键无法获取原版菜单时仍提供打开/移除。这里只隐藏快捷块，不删除会话记录。
- 运行状态同时检查执行中的回合、持续目标和原版行的运行指示。持续目标 active 时不会因单次回合临时 idle 被染成绿色；notLoaded 不当作完成。
- 使用真实 sessionId 关联临时客户端 ID，非项目的新会话也参与映射。
- 最近项目兼容经典项目侧栏和新版优先级侧栏，不再依赖一定存在置顶分区。


### 2026-10-08 当前页面验证（脚本 0.4.34.2）

15 项模型/状态回归通过；当前 Codex 页面中 14 项最近项目、节点复用、搜索分页和玻璃态检查通过。另在真实会话上验证了已加载/未加载的非项目会话打开、选中、快捷块移除、通过搜索找回，以及炮弹人持续目标的蓝色运行状态；测试后恢复原来选中的会话，仅恢复测试中移除的一项，不修改其他手动移除记录。没有删除或归档会话，没有关闭 Codex。


## 0.4.35 提问避让（脚本 0.4.35.1）

当前会话出现 Codex 原生提问或选项选择请求时，自动临时收起快捷栏并关闭“更多”浮层；回答、取消或切换到没有提问的会话后恢复。只改变显示状态，不覆盖快捷栏开关、不移除会话，也不因后台会话提问而收起。

The quick bar temporarily collapses when the current chat asks for structured user input or option selection. It returns when the question is answered, dismissed, or no longer belongs to the displayed chat. Saved settings and conversation cards are preserved; background questions do not affect it.


### 0.4.35 本机验证（2026-10-08）

- 22 项状态/排序回归测试通过，覆盖当前会话与后台会话隔离、原生客户端 ID 别名、回答/取消后的恢复及无会话状态。
- 当前 Codex 页面内使用原生提问标记的隔离模拟卡片完成 14 项交互检查：自动收起、零高度占位、关闭更多浮层、再次提问、恢复显示、手动关闭保留、卡片节点与移除记录保留。未发送真实提问或回答，未切换会话；真实提问端到端交互留待自然触发验证。
- 安装器已确认脚本 0.4.35.1 在当前页面热更新，未关闭或重启 Codex。新发行包中文 PowerShell 脚本使用 UTF-8 BOM，兼容 Windows 内置 PowerShell。


## 0.4.36 主会话导航（脚本 0.4.36.3）

修复新版子智能体共享主会话 sessionId 时覆盖快捷栏别名和状态的问题。快捷卡片及“更多”列表打开会话时，明确导航到所属主会话；嵌套子智能体逐级回到主会话，普通用户 fork 仍打开自身。保留 0.4.35 的提问自动收起行为。

Quick-bar and overflow entries explicitly open the main conversation, never a subagent sharing its session ID or a previously selected child view. Nested subagents resolve to their main chat; ordinary user forks remain separate conversations.

34 项状态、排序、提问避让及主会话点击处理回归通过。

当前 Codex 页面已完成 9 项主会话点击目标检查：使用真实共享 sessionId 的主会话快捷卡，临时拦截路由并确认实际点击目标为主会话，未携带旧子智能体导航状态。未切换真实会话，检查后还原项目使用时间和移除记录。安装器确认脚本 0.4.36.3 已热更新，无需重启 Codex。


## 0.4.37 任务活动排序（脚本 0.4.37.1）

快捷栏按最近一轮真实任务活动排序，不再按蓝/橙/绿状态分组移动。旧会话发起或完成新任务会置前，查看确认变绿后保留近期位置；普通点击和后台日志不刷新任务排序时间。单独保存任务时间，支持快速完成、刷新和旧数据迁移，超过 12 个卡片时仍优先保留最近任务及当前会话。

Quick-bar order follows real task activity rather than status color. Reusing an old chat moves it forward; marking the result as viewed does not move it back. Plain viewing and background logs do not update task recency. Task timestamps persist across refreshes and are migrated independently from click history.

43 项回归通过，包括旧会话新任务从运行到完成/确认、快速任务未捕获运行状态、12 卡片溢出、普通点击不重排、任务时间迁移与持久化。

当前 Windows Codex 26.1007.9446.0 页面热更新脚本 0.4.37.1 成功。8 项页面检查通过：任务时间降序、绿色卡不被旧状态压后、视觉位置匹配、重复刷新稳定、12 卡片与当前会话保留、任务时间持久化、未切换会话或修改开关/移除记录。蓝→橙→绿及快速完成生命周期由隔离状态回归覆盖，未为测试向真实会话发送新任务。


## 0.4.38 运行会话优先（脚本 0.4.38.1）

运行中的会话始终位于最左侧。其他会话按最近一轮任务活动排序：最新完成并已阅读的绿色会话紧随运行会话，不超过运行会话，也不掉到旧绿色会话后面。普通点击不刷新任务时间，当前会话和 12 卡片上限规则保留。

Running chats always occupy the leftmost positions. All remaining chats keep their task-recency order, so a newly completed and viewed green chat follows the running chats instead of moving past them or falling behind older idle chats.

46 项回归通过，覆盖正在运行会话固定左侧、旧会话完成/确认后的非运行区位置、超过 12 个运行会话时的当前会话保留。

当前页面 9 项检查通过：运行会话连续位于最左侧，非运行区按任务时间降序，最新已读绿色卡紧跟运行会话，卡片视觉位置与模型一致且刷新稳定。当前会话、手动开关及移除记录未变；脚本 0.4.38.1 已热更新，无需重启。


## 0.4.39 黄色未读优先（脚本 0.4.39.1）

会话状态优先级为运行中（蓝色）在左，完成未读（黄色）在其后，再到已读（绿色）。各状态组内按最近任务时间排序。黄色确认变绿后进入绿色组最左侧的对应近期位置，不越过其余黄色；普通点击不修改任务排序时间，失败/未知状态保留原有独立提示。

Running chats come before unread completed chats, and unread chats come before viewed chats. Each status group is ordered by real task recency. Reading a newly completed chat moves it into the recent end of the green group, never ahead of remaining unread yellow chats.

49 项回归通过，包括旧黄色优先于新绿色、黄色确认后的绿色组位置，以及 12 卡片容量不足时的未读优先。

脚本 0.4.39.1 已热更新。49 项状态回归包含黄色优先于更晚绿色、黄色确认转绿后的位置和卡片容量优先级；当前页面 9 项排序、视觉位置、刷新稳定性和记录保留检查通过。没有为测试发送真实任务或切换会话。


## 0.4.40 重启状态恢复（脚本 0.4.40.2）

关闭前已确认运行的会话，重新打开后即使尚未加载或只有未同步的空闲摘要，也保留在运行区前排，标注“关闭前运行中 · 等待状态同步”，不会直接掉到灰色/绿色后排。获取真实完成、失败、中断或暂停状态后正常解除保留。关闭时同步补存最新运行记录，新建会话用正式主会话 ID 保存，不自动重发或重新启动任务。蓝色运行、黄色未读、绿色已读的优先级及组内任务时间排序保持不变。

Previously running chats retain their front-row position while a reopened client is still loading their status. A waiting-for-sync label distinguishes this from confirmed live execution. Fresh terminal status clears the retained running record. Shutdown captures pending running IDs without treating teardown-idle as completion; no task is automatically resent or restarted.

63 项回归通过，其中 14 项覆盖新上下文的冷启动、未加载/连接中、过期 idle、真实终止、关闭时竞态、新建会话正式 ID，以及原任务排序时间的保留。本轮不强制关闭当前 Codex，真实退出/重开端到端验收留待自然重启。

当前 Windows Codex 26.1013.4894.0 页面已热更新脚本 0.4.40.2。10 项页面检查通过，实际找回 1 个关闭后尚未加载、原本不在运行区前排的会话，待同步提示、原任务排序时间、蓝黄绿优先级、12 卡片上限和手动移除记录均保持。63 项回归含 14 项启动/关闭/恢复场景；未强制退出应用或向真实会话重复发送任务，真正关闭再打开的整机端到端结果仍待自然重启确认。

## 2026-10-20 本地功能更新：全局 Skill 面板（脚本 0.4.43）

底部快捷栏的“更多 + 会话数量”入口已替换为固定的 **Skill** 按钮，不再依赖溢出会话数量。点击打开全局 Skill 面板，顶部为 3 列 × 2 行的常用方块，下方为可搜索、可滚动的全部 Skill 卡片。项目分区自身的“更多会话”入口仍保留，不影响浏览项目历史会话。

- 目录直接读取当前 Codex 原生 `skills/list`，仅保留已启用的自定义用户、管理员及非内置插件 Skill，过滤 Codex 系统/官方内置、项目级和停用项；支持手动刷新，不扫描旧插件缓存冒充当前目录。
- 显示原生中文名称、简短说明和调用名称。顶部固定展示最多 6 个常用项；暂无记录时先显示默认项，之后按成功拖入次数降序、同次数按最近使用排序。
- 常用区和全部目录的卡片都能拖入会话输入框，生成原生 Skill 引用。保留已有输入，不自动发送，不执行 Skill，不把整个 SKILL.md 文件作为附件。
- 仅成功插入原生引用才计数；开始拖拽、取消、拖到其他区域、失败插入均不计数。计数使用 `diy-skill-drag-usage-v1` 持久保存到本机，并同步到其他窗口；插件升级更换目录时保留同一 Skill 的使用记录。
- 适配现有语言切换、面板关闭、窗口尺寸变化及脚本热更新清理，不重启 Codex、不改变现有快捷栏/侧栏开关。

验证：106 项回归通过，其中新增 13 项覆盖目录、排名、持久身份、计数和入口/清理约束；当前页面 17 项验证通过，包含隔离原生输入框中的拖放、原生 `skillMention` 节点、取消不计数、成功只计一次、常用重排、搜索和草稿保护。没有发送真实消息、切换真实会话或关闭重开应用；未做操作系统鼠标跨窗口拖拽验收。测试产生的 Skill 次数已还原。

本次已热更新本机脚本；随后已将同版脚本导出为 **0.4.43** 安装包，内置《Codex一键配置.md》与完整一键安装器。

The bottom “More” entry is now a fixed **Skill** button. A global panel shows six automatically ranked favorites above a searchable catalog. Cards insert native skill mentions when dropped into a composer; only successful insertions count, and messages are never sent automatically. The matching 0.4.43 distribution archive includes a one-click setup guide and the full installer.


## 0.4.43 安装包导出（2026-10-20）

安装包内置《Codex一键配置.md》，同时支持从 ZIP 所在目录或已解压目录执行一键安装。保留兼容名称《交给其他Codex一键安装.md》。按发布白名单打包插件源码、重新编译的无控制台启动器、安装/卸载脚本和校验清单，不包含个人 Skill、使用统计、聊天记录、额度配置或密钥。


## 0.4.44 隐藏 Codex 自带 Skill（2026-10-20）

全局面板和顶部常用区不再显示 Codex 系统 Skill，以及官方内置的 openai-bundled / openai-primary-runtime 插件 Skill（例如 Browser、Documents 等）。按原生来源信息和内置路径过滤，不根据显示名称猜测；同名自定义 Skill、第三方插件、另行安装的插件继续保留。仅隐藏，不禁用或删除任何 Skill，不清空已有拖拽统计。

113 项回归通过，新增 7 项覆盖系统、官方内置插件、路径兜底、大小写、同名自定义、第三方保留、常用区及不修改原生目录。当前页面已热更新到 0.4.44，保留 15 个自定义 Skill，常用区同步排除自带项；原有使用记录、输入草稿和当前会话未变。0.4.43 安装包保留，新导出 0.4.44 ZIP，仍内置《Codex一键配置.md》。


## 0.4.45 手动固定常用 Skill（2026-10-20）

全部 Skill 与顶部常用卡片右上角新增星标：点击 ☆ 固定，点击 ★ 取消固定。最多固定 6 个，按固定顺序优先显示，不被拖拽次数变化挤走；不足 6 个时，其余位置继续按成功拖入次数补齐。固定满 6 个再选其他项时会提示先取消一个，不静默替换。

固定配置通过独立的 diy-skill-pins-v1 保存在本机，并监听跨窗口变动；不改动拖拽次数。目录隐藏或删除的 Skill 不占可见位置，也不会使自带 Skill 重新显示。正常刷新保留配置，手动添加新固定项时移除已失效的占位。安装包不携带开发机的固定配置。

121 项回归通过，新增 8 项覆盖固定优先、稳定顺序、自动补齐、去重、六个上限、取消与失效项处理。当前页面 11 项验证通过，包含点击固定/取消、常用与全部区星标同步、重新打开后的保持、搜索/满额保护、按钮不触发卡片拖拽，以及原始草稿、会话和使用统计保留。测试选择已还原，没有发送真实消息或重启客户端。


## 0.4.45.1：查看旧会话不再自动加入快捷栏

- 点击旧会话只负责打开与记录最近使用项目，不再为当前会话强制挤入快捷栏，普通查看时间不参与快捷卡片入选。
- 手动移除的会话只有出现真实的新任务且开启对应设置时才可返回；原生侧栏和快捷入口的普通打开都不会取消移除记录。
- 区分历史加载和任务运行：单独的 loading、不带时间戳的历史首屏、首次发现的旧未读结果都不能伪造新任务；已确认运行任务的加载恢复仍保留待同步状态。
- 按正式会话身份合并多个临时侧栏行，候选数据和最终排序均防止重复；不同会话即使同标题仍分别保留。
- 保留蓝色运行、黄色未读完成、绿色已读的排序规则和最多 12 张卡片；不重启 Codex，不改动现有开关、移除列表或聊天内容。

验证：脚本语法检查与 130 项回归全部通过；本机页面已热更新到 0.4.45.1，12 张可见卡片无重复，重复刷新稳定，当前会话、设置、移除记录和可见输入草稿均保持不变。未重启、未切换真实会话、未发送测试任务；本次未重新导出安装包。

## 0.4.45.2：固定快捷栏名单，隔离同项目历史加载

上一版只取消了当前会话强制入选，仍然从全量历史候选中重新选取和补齐卡片。历史状态加载、旧提问首次同步和原生状态短暂变化，仍可能让点击的旧会话及同项目其他会话重新出现。本版将“快捷栏加入资格”与“会话状态/排序”完全分开：

- 使用独立的本机 `diy-quickbar-admission-v1` 保存快捷栏名单、真正新任务的待加入队列和各会话源任务时间基线。升级时保留原有完整可见名单，不只读取虚拟滚动窗口中的几个 DOM 节点。
- 普通打开、展开项目、历史/草稿补载、原生 active/idle 状态变化均不能增加名单。移除卡片后不再从历史列表自动补位，已被新任务挤出的旧卡片也不能因为再次查看而反弹。
- 只有后台源记录中实际推进的新任务时间，或本次监听开始后真实提交的用户提问，才产生加入资格；首次加载的旧提问只建立基线。单纯运行/完成状态不会给已移除会话生成返回资格。
- 保留蓝色运行、黄色未读完成、绿色已读的排序及 12 张卡片上限。名单、待加入项和源任务基线支持保存重载及正式/临时 ID 合并；“恢复已移除会话”仍是显式恢复操作。

验证：脚本语法检查与 145 项回归全部通过，新增完整 `mountPanel` 链路覆盖。当前页面已热更新到 **0.4.45.2**；实际逐一打开截图对应的“修复技能选择与关卡重置”“修复 SpawnPool…”及同项目“调整关卡分数递增规则”三条旧会话，每次均确认名单不变、不带出其他同项目旧卡片、不取消移除记录、源任务时间不变。验证后恢复原会话并还原测试访问产生的旧项目最近使用记录；原设置、移除记录和可见输入草稿保持不变。未重启、未发送消息、未重新导出安装包。


## 0.4.46 Windows 分发包（2026-10-26）

整合 0.4.45.1/0.4.45.2 的快捷栏修复并统一发行版本号，保留全局 Skill、手动固定常用 Skill、原生主会话导航和既有设置。安装包内含完整安装器、无控制台启动器、《Codex一键配置.md》及 SHA-256 清单；不包含开发机配置、额度密钥、日志、聊天、快捷栏名单或使用统计。旧版安装包保留。

功能验证沿用本次 145 项回归和三条真实旧会话打开结果；本次打包仅统一版本号，不另外安装或重启正在使用的 Codex。
