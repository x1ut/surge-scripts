# Surge Scripts

集中维护个人使用的 Surge JavaScript 脚本与功能模块，并提供安装地址、使用说明和验证状态。后续新增的功能统一收录到本仓库。

## 模块目录

| 模块 | 用途 | 验证状态 | 安装与说明 |
| --- | --- | --- | --- |
| 小红书原生保存 | 在 App 内调整保存开关及下载地址 | 图片笔记已真机验证；其他场景见模块说明 | [模块](https://raw.githubusercontent.com/x1ut/surge-scripts/main/modules/xiaohongshu.sgmodule) · [说明](docs/xiaohongshu.md) |

## 安装方式

在 Surge 的模块管理中选择从 URL 安装，粘贴相应模块的 Raw 地址。模块会下载所需脚本，无需手动修改主配置。

涉及 HTTPS 响应改写的模块通常需要开启 Rewrite、Scripting 和 MITM，并安装、完全信任 Surge 证书。具体依赖、支持范围及操作步骤以各模块说明为准。

同一请求只会执行首个匹配的同类型 HTTP 脚本。安装功能相同的模块时，应先停用旧版，避免冲突。

## 仓库结构

```text
modules/   Surge 模块（.sgmodule），用于按 URL 安装
scripts/   模块调用的 JavaScript 脚本
docs/      各模块的使用说明、兼容性与验证记录
```

## 维护约定

- 主分支提供当前安装版本；模块引用本仓库内对应脚本。
- 更新时说明实际变更，区分配置检查、模拟验证和真机验证。
- 已验证某个场景，不代表所有 App 版本和内容都兼容。
- 仓库只保存通用代码和说明，不收录个人主配置、节点订阅、密码、证书、账号 Cookie 或原始抓包。
- 出现异常时先停用对应模块，保留必要的脱敏日志后再排查。

## 参考

- [Surge 模块文档](https://manual.nssurge.com/profile/module.html)
- [Surge 脚本文档](https://manual.nssurge.com/scripting/overview.html)

请在拥有权限的设备和内容范围内使用。
