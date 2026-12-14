---
slug: loon-cli
date: 2026-12-14
title: Loon for Mac 命令行工具使用指南
description: 介绍如何安装 loon-cli，按 Mac 界面的授权模块查找命令，并连接本地 MCP 客户端。
authors: [loon]
tags: [Loon4Mac, macOS, CLI, MCP]
---

从 Loon for Mac 0.6.0（1029）起，你可以用命令行工具 `loon-cli` 直接在终端查看 VPN 状态、切换配置和测试节点，也可以把这些操作写进脚本。若要让 Codex、Claude Code 或 Antigravity 调用 Loon，可在 App 内另行开启本地 MCP。

<!-- truncate -->

## 命令行工具

1. 打开 Mac 上的 Loon，进入 **更多 → Loon CLI**，点击 **安装**。
2. 保持 Loon 运行，在终端执行 `loon-cli status`。返回中的 `vpnStatus` 就是当前的 VPN 状态，`connected` 表示已连接。
3. 需要查看命令清单时，运行 `loon-cli --help`。

```bash
loon-cli status
loon-cli status --text
loon-cli --help
```

命令默认输出 JSON，方便脚本和 AI 读取。手动操作时，可以在末尾加 `--text` 查看更易读的结果。旧脚本中的 `--json` 仍可使用。

正式版安装在 `/usr/local/bin/loon-cli`。Loon 在原位置更新时，CLI 会随 App 更新。需要移除命令时，在同一页面点击 **卸载**。

下面按 **更多 → Loon CLI** 的模块列出正式版命令。语法中的尖括号表示必填内容，方括号表示可选内容。示例里的文件名、策略名、节点名和 URL 请换成自己的值。名称里有空格时，用引号把整个参数括起来。

## 基础功能

### 查询与校验

这个模块始终开启。看到功能不可用时，可以先运行 `doctor` 查看哪些命令已获授权，以及当前配置和 VPN 状态。

| 命令与参数 | 用途 | 示例 |
| --- | --- | --- |
| `status` | 查看 Loon 和 VPN 的状态 | `loon-cli status` |
| `doctor` | 查看当前配置、版本、模块开关和可用命令 | `loon-cli doctor` |
| `profile list` | 列出可用配置和当前启用的配置 | `loon-cli profile list --text` |
| `profile section list` | 列出当前配置里的段名，例如 `General`、`Proxy` 和 `Rule` | `loon-cli profile section list` |
| `profile validate <文件路径>` | 检查本地配置文件的语法 | `loon-cli profile validate ./edited.lcf` |
| `profile wait-applied [--revision 版本] [--timeout 秒数]` | 等待正在运行的 VPN 加载当前配置或指定版本 | `loon-cli profile wait-applied --timeout 20` |
| `node list` | 列出当前配置的节点名称、来源和 UDP 支持情况 | `loon-cli node list` |
| `rule list [--source 来源] [--name 名称 或 --url URL] [--offset 偏移] [--limit 条数]` | 查看本地规则、规则订阅或插件规则 | `loon-cli rule list --source subscription --name '广告过滤' --limit 50` |
| `rule validate <规则>` | 检查一条规则的写法。所引用的策略会在添加规则时检查 | `loon-cli rule validate 'DOMAIN,example.com,DIRECT'` |
| `rule match <域名或 IP> [--ip IP] [--port 端口] [--protocol 协议] [--revision 版本]` | 用当前规则模拟一次匹配，查看目标会命中什么规则 | `loon-cli rule match example.com --protocol https --port 443` |
| `hostmap list` | 列出当前配置的 HostMap 映射 | `loon-cli hostmap list` |
| `plugin list` | 列出插件及其 ID、标签和启用状态 | `loon-cli plugin list` |
| `dns query <域名> [--type 类型] [--via tunnel]` | 用 Loon 的 DNS 查询域名，可以用来验证 HostMap | `loon-cli dns query example.com --type A --via tunnel` |
| `policy list [--offset 偏移] [--limit 条数]` | 列出当前配置中的策略组 | `loon-cli policy list --limit 20` |
| `policy get <策略组>` | 查看策略组的成员和当前选中的策略 | `loon-cli policy get '节点选择'` |

**查看规则来源。** 不带参数时，`rule list` 会列出本地规则、`FINAL` 和规则订阅摘要。`--source` 可填 `local`、`subscription` 或 `plugin`。查看某个订阅或插件的具体规则时，先指定来源，再用 `--name` 或 `--url` 选中它，二选一。订阅名称用配置里的标签，插件可用标签或显示名称。重名时用完整 URL。

```bash
loon-cli rule list --source local
loon-cli rule list --source plugin
loon-cli rule list --source plugin --name '广告屏蔽' --limit 50
loon-cli rule list --source subscription --url 'https://example.com/rules.list'
```

`rule list` 和 `policy list` 默认从第 0 条开始，每页最多 400 条。有下一页时，把返回的 `nextOffset` 原样传给下一次查询的 `--offset`。

**测试规则命中。** `rule match` 需要 VPN 已连接。端口可填 1 到 65535，协议可填 `tcp`、`udp`、`http`、`https`、`quic` 或 `stun`。`--revision` 用于指定要核对的配置版本。模拟匹配不会发起 DNS 查询。如果结果是 `needs_dns`，可以用 `--ip` 提供目标 IP。要看一条已发生的请求实际命中了什么，用后面的 `rule explain`。

**确认 VPN 加载情况。** `dns query` 和 `profile wait-applied` 也需要 VPN 已连接。DNS 类型可选 `A`、`AAAA` 或 `all`，默认查询两种地址，`--via tunnel` 可省略。`profile wait-applied` 默认等 15 秒，最多可设为 80 秒。修改当前配置后，可以把写入命令返回的 `revision` 传给 `--revision`，确认加载的是这次修改。

## 常用功能

三个模块默认关闭，可以在 **更多 → Loon CLI** 按需开启。

### 连接与策略

| 命令与参数 | 用途 | 示例 |
| --- | --- | --- |
| `vpn start` | 连接 Loon VPN | `loon-cli vpn start` |
| `vpn stop` | 断开 Loon VPN | `loon-cli vpn stop` |
| `profile switch <文件名>` | 切换到另一份配置，使用 `profile list` 返回的完整文件名 | `loon-cli profile switch '测试配置.lcf'` |
| `policy select <策略组> <子策略>` | 在支持手动选择的组内切换策略 | `loon-cli policy select '节点选择' '香港 01'` |

用 `policy get` 可以先确认组内有哪些可选项。VPN 断开时也可以保存手动选择，下一次连接会加载该设置。

### 配置管理

| 命令与参数 | 用途 | 示例 |
| --- | --- | --- |
| `profile get <文件名>` | 读取指定配置的正文 `content` 和版本 `revision` | `loon-cli profile get '测试配置.lcf'` |
| `profile replace <文件名> --file <文件路径或 -> --revision <版本>` | 用编辑好的文件替换整份配置。`--file -` 表示从管道读取 | `loon-cli profile replace '测试配置.lcf' --file ./edited.lcf --revision "$REVISION"` |
| `profile create <文件名>` | 根据内置模板新建配置。省略扩展名时补上 `.lcf` | `loon-cli profile create '测试配置'` |
| `profile import <URL> [文件名]` | 从 HTTP 或 HTTPS 地址下载并校验配置。省略文件名时自动取名 | `loon-cli profile import 'https://example.com/profile.lcf' '导入配置.lcf'` |
| `node add <分享链接或 Loon 节点行>` | 向当前配置添加一个节点 | `loon-cli node add '示例节点 = http, proxy.example.com, 8080'` |
| `node subscribe <URL> [名称]` | 向当前配置添加节点订阅，名称可省略 | `loon-cli node subscribe 'https://example.com/nodes' '机场订阅'` |
| `rule add <规则>` | 向当前配置添加一条规则，保留已有的 `FINAL` | `loon-cli rule add 'DOMAIN,example.com,DIRECT'` |
| `rule subscribe <URL> <策略> [标签]` | 添加规则订阅，并指定这些规则使用的策略 | `loon-cli rule subscribe 'https://example.com/rules.list' DIRECT '站点规则'` |
| `hostmap add <映射行>` 或 `hostmap add <键> <值>` | 向当前配置添加一条 `[Host]` 映射 | `loon-cli hostmap add 'api.example.com = 192.0.2.10'` 或 `loon-cli hostmap add api.example.com 192.0.2.10` |

新建和导入只保存文件。要启用它，再运行 `profile switch`。添加节点、规则、订阅和 HostMap 时，修改的是当前启用的配置。

**修改一份已有配置。** 先用 `profile list` 确认文件名，再用 `profile get` 记下返回的 `revision`。加上 `--text` 就能把配置正文导出成文件。修改导出的文件后，先校验再提交，文件大小上限为 1 MiB。

```bash
loon-cli profile get '测试配置.lcf'
loon-cli profile get '测试配置.lcf' --text > ./edited.lcf
# 编辑 ./edited.lcf 后继续
loon-cli profile validate ./edited.lcf
REVISION='把 profile get 返回的 revision 填在这里'
loon-cli profile replace '测试配置.lcf' --file ./edited.lcf --revision "$REVISION"
```

如果返回 `revision_mismatch`，说明读取之后配置又变了。重新读取最新版本，在新版正文上改好后再提交。替换未启用的配置只保存文件，替换当前配置时 Loon 会应用修改。导入、替换或切换配置时，如果涉及插件、脚本或 HTTPS 解密设置，还需要对应的敏感功能授权。

### 网络测试

开启此模块并连接 Loon VPN 后，可以测试当前配置的节点和策略组。

| 命令与参数 | 用途 | 示例 |
| --- | --- | --- |
| `benchmark node <节点名> [来源]` | 测试单个节点延迟 | `loon-cli benchmark node '香港 01' '机场订阅'` |
| `benchmark group <策略组>` | 测试组内节点的延迟 | `loon-cli benchmark group '自动选择'` |
| `benchmark udp <节点名> [来源]` | 测试单个节点的 UDP Relay，节点需要已开启 UDP | `loon-cli benchmark udp '香港 01' local` |

两个单节点命令的来源可以填 `local` 或节点所属的已启用订阅名称。出现 `ambiguous_node` 时，可以先用 `node list` 找到正确来源。策略组测速的各节点结果在 `results` 里。

## 敏感功能

这些模块默认关闭，按需单独开启。授权后，终端、脚本和本地 MCP 客户端都能调用对应命令。

### 请求记录

| 命令与参数 | 用途 | 示例 |
| --- | --- | --- |
| `request start` | 开始或恢复记录 | `loon-cli request start` |
| `request pause` | 暂停写入新记录 | `loon-cli request pause` |
| `request stop` | 停止记录 | `loon-cli request stop` |
| `request status` | 查看当前正在记录、已暂停还是已停止 | `loon-cli request status` |
| `request list [--domain 域名] [--since 时间] [--before-id ID] [--after-id ID] [--limit 条数]` | 查看已保存的请求，可按域名、时间和 ID 筛选 | `loon-cli request list --domain example.com --since 10m --limit 20` |
| `request get <ID>` | 用列表中的 ID 查看一条请求的详情 | `loon-cli request get 123` |
| `rule explain --request <ID>` | 查看已记录的请求当时命中的规则和策略路径 | `loon-cli rule explain --request 123` |

开始、暂停、停止和查看记录开关都需要 VPN 已连接。CLI 和「仪表」控制的是同一份记录，关闭仪表会停止记录。记录过程中就能查询已经保存的请求，暂停或停止后仍能查看这些历史记录。

`--domain example.com` 同时匹配该域名和子域。`--since` 默认最近 5 分钟，可填 `30s`、`10m`、`2h`，或形如 `2026-12-14T12:00:00Z` 的固定时间。每页默认 50 条，最多 200 条，按 ID 从新到旧返回。

- **查看更早的记录**。把返回的 `nextBeforeId` 填到下一次查询的 `--before-id`，并沿用返回的 `since` 和原先的域名筛选。
- **查看新增的记录**。传入上次已读的最大 ID，例如 `loon-cli request list --after-id 123 --limit 50`。如果这批结果也需要翻页，保留同一个 `--after-id`，再加上下一页的 `--before-id`。

### 插件与脚本

| 命令与参数 | 用途 | 示例 |
| --- | --- | --- |
| `plugin add <URL> [标签]` | 从 HTTP 或 HTTPS 地址下载插件，添加到当前配置并启用 | `loon-cli plugin add 'https://example.com/tools.plugin' '示例插件'` |
| `plugin enable <ID 或标签>` | 启用已添加的插件 | `loon-cli plugin enable '示例插件'` |
| `plugin disable <ID 或标签>` | 停用插件，保留配置条目 | `loon-cli plugin disable '示例插件'` |
| `plugin remove <ID 或标签>` | 从当前配置移除插件 | `loon-cli plugin remove '示例插件'` |

用 `plugin list` 查看状态。同名时使用列表返回的 ID。整份配置里的插件和脚本设置发生变化时，也会检查这个开关。

### MITM 设置

这个开关授权 CLI 在导入、替换或切换整份配置时更改 `[MITM]`，例如 HTTPS 解密范围和证书设置。使用 **配置管理** 或 **连接与策略** 中的对应命令，MITM 没有独立的 CLI 子命令。

## 本地 MCP

MCP 让本机的 AI 客户端调用 Loon 的命令。它们可以查看 VPN 状态、解释规则，或者在你开启对应模块之后修改配置。

1. 在 **更多 → Loon CLI** 安装正式版命令行工具。
2. 打开 **更多 → MCP**，开启 **允许 MCP**。
3. 复制页面上对应客户端的命令，粘贴到终端运行。下面三条按你使用的客户端任选一条。

```bash
# Claude Code
claude mcp add --transport stdio --scope user loon -- /usr/local/bin/loon-cli mcp

# Codex
codex mcp add loon -- /usr/local/bin/loon-cli mcp

# Antigravity CLI
agy mcp add --type stdio loon /usr/local/bin/loon-cli mcp
```

其他支持本地 stdio 的客户端，可以把启动命令设为 `/usr/local/bin/loon-cli`，参数填 `mcp`。也就是由客户端在本机启动 `loon-cli mcp`。

接入后，在客户端的 MCP 面板查看 `loon`，可以先试着问「用 `loon_status` 查看 Loon VPN 是否已连接」。需要确认授权时，可以调用 `loon_doctor`。MCP 和终端 CLI 使用相同的模块权限，关闭 **允许 MCP** 会停止 MCP 客户端调用。配置正文和请求记录可能含有私人信息，只对需要这些数据的任务开启对应模块。
