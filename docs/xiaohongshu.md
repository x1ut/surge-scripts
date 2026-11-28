# 小红书原生保存

在小红书 App 内调整已有的保存权限、水印开关及普通视频下载地址。操作仍使用 App 自带的保存按钮，无需网页或第三方解析站。

## 安装

在 Surge 模块管理中安装：

```text
https://raw.githubusercontent.com/x1ut/surge-scripts/main/modules/xiaohongshu.sgmodule
```

[一键安装到 Surge](surge:///install-module?url=https%3A%2F%2Fraw.githubusercontent.com%2Fx1ut%2Fsurge-scripts%2Fmain%2Fmodules%2Fxiaohongshu.sgmodule)

安装本模块后，停用原来的“小红书原生保存（抖音已停用）”“抖音小红书原生保存诊断 v2”及其他匹配相同接口的保存脚本，保留一份启用即可。

保持 Rewrite、Scripting 和 MITM 开启，并安装、完全信任 Surge 的 MITM 证书。模块仅解密 edith、rec、www 三个小红书域名。

## 使用

1. 退出小红书后台后重新打开，重新进入要保存的笔记。
2. 使用 App 自带的保存图片或视频入口。
3. 如需排查，在 Surge 脚本列表中手动运行 `xiaohongshu-save-status`，查看通知或脚本日志。

## 验证状态

版本：2.1.1。记录日期：2026-11-29。

- 已在 iPhone 上读取真实笔记响应，并验证脚本在 IP 地址形式的请求 URL 下也能正确识别小红书接口。
- 已确认一条图片笔记可在 App 内保存，保存结果无平台水印；日志显示 `disable_watermark` 从 `false` 改为 `true`。
- 该样本的图片下载按钮原本就允许使用，因此尚未验证所有灰色按钮都能被启用。
- 普通视频的地址匹配逻辑已做模拟检查，尚未完成真机保存验证。
- 实况照片组合导出不在当前支持范围。

以上记录不代表所有笔记和 App 版本均兼容。

## 工作方式与诊断

脚本只修改已识别笔记中的 `media_save_config`、下载用的 `function_switch`，并在存在可用播放源时按笔记 ID 匹配视频保存请求。权限修改与地址提取分开处理。

- 无命中记录：检查模块、脚本资源、MITM、请求路径和脚本冲突。
- 响应不是 JSON：当前脚本不能处理该响应。
- 作品数为零：响应结构未被识别，需要适配。
- 有字段修改记录：只证明网络响应已修改，最终以 App 按钮和保存结果为准。
- 响应超过 4 MB：Surge 会跳过脚本，可在请求备注查看。

媒体地址可能过期，失败后应重新打开对应笔记。画面中原本存在的作者文字或标记不会被擦除。

## 本地数据

诊断记录只保留最近十次请求的路径（不含查询参数）、计数和保存字段变化。视频匹配信息仅在设备本地保留最多 40 条、最长一小时。

脚本不上传浏览记录，不读取或转发账号 Cookie，不在 Surge JS 中下载或缓存视频文件。

## 实现参考

- [Surge HTTP 响应脚本](https://manual.nssurge.com/scripting/http-response.html)
- [小红书保存字段参考：fmz200/wool_scripts](https://github.com/fmz200/wool_scripts/blob/2dfe1fa129085015a9abed46b4474d34d4426269/Scripts/xiaohongshu/xiaohongshu.js)
