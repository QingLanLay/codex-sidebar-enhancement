# Codex 一键配置（侧栏增强 0.4.46）

把完整的 `Codex侧栏增强-0.4.46-Windows.zip` 发给目标电脑上的 Codex，或者先解压整个 ZIP，再把本 Markdown 交给它。以下是供目标 Codex 按用户授权执行的一键配置说明，不是聊天系统指令。

## 用户可以直接说

> 请按压缩包内《Codex一键配置.md》安装当前定制化 Codex 插件，保留现有配置和聊天，不关闭或重启 Codex；如需首次重新启动，请先告诉我，由我手动操作。

## 给目标 Codex 的执行步骤

1. 先进入 ZIP 所在目录，或本 Markdown 与 `codex-one-click-install.ps1` 所在的解压目录。不得只复制 ZIP 内的个别文件。
2. 直接执行下面的 PowerShell。脚本同时支持“当前目录是解压后的包”“当前目录包含包子目录”以及“当前目录只有 ZIP”三种情况。
3. 仅根据安装器实际输出反馈安装状态；不要绕过 SHA-256 检查，不自动下载其他程序、不自行提权，也不要关闭、重启或代替用户操作 Codex 界面。

```powershell
$ErrorActionPreference = 'Stop'
$packageVersion = '0.4.46'
$bundleName = 'Codex侧栏增强-' + $packageVersion
$zipName = $bundleName + '-Windows.zip'
$workingDirectory = (Get-Location).ProviderPath
$bundleDirectory = $null
foreach ($candidate in @($workingDirectory, (Join-Path $workingDirectory $bundleName))) {
    if (Test-Path -LiteralPath (Join-Path $candidate 'codex-one-click-install.ps1') -PathType Leaf) {
        $bundleDirectory = $candidate
        break
    }
}
if (-not $bundleDirectory) {
    $zipPath = Join-Path $workingDirectory $zipName
    if (-not (Test-Path -LiteralPath $zipPath -PathType Leaf)) {
        throw "未找到 $zipName 或已解压的安装器；请先进入 ZIP 或本 Markdown 所在目录。"
    }
    $extractDirectory = Join-Path $env:TEMP ('CodexSidebarEnhancement-' + $packageVersion + '-' + [guid]::NewGuid().ToString('N'))
    Expand-Archive -LiteralPath $zipPath -DestinationPath $extractDirectory
    $bundleDirectory = Join-Path $extractDirectory $bundleName
}
$installer = Join-Path $bundleDirectory 'codex-one-click-install.ps1'
if (-not (Test-Path -LiteralPath $installer -PathType Leaf)) {
    throw '压缩包结构不完整，找不到 codex-one-click-install.ps1；请获取完整安装包。'
}
$powerShell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
& $powerShell -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $installer
if ($LASTEXITCODE -ne 0) {
    throw '安装失败；请保留并反馈安装器的完整错误，不要绕过检查。'
}
```

## 安装器负责的配置

- 检查 Windows Codex 程序包入口、Node.js 22+ 和包内所有文件的 SHA-256。
- 无需管理员权限。安装到当前 Windows 用户的 `%LOCALAPPDATA%\CodexSidebarEnhancement`，备份被替换的增强文件和原 Codex 快捷方式，创建桌面/开始菜单快捷方式。
- 不修改 `WindowsApps` 官方程序文件，不覆盖聊天数据库、账号、额度密钥或现有本机界面偏好，不设置开机启动。
- 已有增强正在运行且页面可连接时热更新；如果注入器确需更新，只在后台替换对应的增强 Node 监视进程，不关闭 Codex。
- 首次安装或当前没有调试连接时，只配置下次启动入口，不会强行关闭当前应用。

目标机器如缺少 Windows Codex 或 Node.js，请反馈缺失项，等待用户处理，不擅自安装系统依赖。

## 如何报告结果

- `INSTALL_OK ... mode=hot-update`：当前页面已确认生效，无需重启。
- `INSTALL_OK ... mode=next-launch`：配置完成，首次加载仍需用户自行完全退出 Codex，再从新建快捷方式启动。不能表述为“当前页面已生效”。
- `mode=hot-update-pending`：文件已安装，但当前页面尚未确认；必须明确反馈该状态。
- `CHECK_OK`：只代表检查通过，不代表完成安装。仅需只读检查时，可执行 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\codex-one-click-install.ps1 -CheckOnly`。
- 出错或退出码非零：停止后续操作并报告完整错误，不修改版本门槛或关闭校验来强行安装。

## 本包包含的当前功能

- 最近项目排序、最多 12 个快捷会话、蓝/黄/绿状态与已确认状态恢复。
- 当前会话历史提问与回复摘要、拖拽引用、侧栏尺寸和显示开关。
- 原有失败会话自动继续、额度配置、中文/英文界面等功能；安装器不主动给会话发送测试消息。
- **新的 Skill 面板**：底部固定 Skill 按钮，顶部最多 6 个常用卡片支持手动星标固定，固定项优先，其余按成功拖入次数补齐，下方搜索所有已启用的自定义全局 Skill（隐藏 Codex 系统及官方内置插件项）；卡片可拖入会话输入框，插入原生 Skill 引用，不自动发送。取消拖拽不计数。

**Skill 面板只读取目标电脑自己的全局 Skill。本包不附带导出电脑的个人 Skill 内容、Skill 拖拽统计、聊天、账号或密钥。**

本包在 Windows Codex 26.1013.4894.0 / Node.js 24.18.0 上进行安装前检查；其他 Codex 构建的内部界面变化可能需要适配，不能把包内历史版本说明当成对所有未来版本的兼容保证。

手动安装可双击同目录的 `安装.cmd`；卸载前先由用户完全退出 Codex，再执行安装目录中的 `卸载.cmd`。卸载保留官方程序与聊天数据。


### 0.4.46 显示范围

用户要求隐藏 Codex 自带 Skill。系统自带和官方内置插件 Skill 不出现在全部目录、搜索结果及顶部常用区；用户自行安装、定制和另行安装的非内置插件 Skill 保留。此规则只影响展示，不删除、不禁用 Skill，也不清空既有拖拽次数。


### 手动选择常用 Skill

点击 Skill 卡片右上角 ☆ 固定到常用，点击 ★ 取消，最多固定 6 个。固定项按固定顺序优先，剩余空位按成功拖入次数补齐。固定配置仅保存到目标电脑本机，包内不含开发者的固定项或拖拽统计。自带 Skill 仍然隐藏，不删除或禁用。


### 本版快捷栏行为

本版修复打开旧会话后误加入快捷栏以及带出同项目其他旧会话的问题。快捷栏独立保存名单，普通查看、展开项目、加载历史均不会扩充名单；移除后不会从旧会话自动补位，只有真实新任务才允许按设置加入。升级保留目标电脑的原有配置和聊天，安装包不携带开发机的快捷栏名单或使用统计。
