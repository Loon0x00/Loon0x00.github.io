---
sidebar_position: 1
---

# 策略

Loon 按以下流程处理流量：

```text
收到请求 → 匹配规则 → 选择策略 → 确定节点
```

规则指定策略，策略决定最终使用的节点。策略可以是节点、内置策略或策略组。

## 节点类型策略

规则可以直接指定节点：

```ini
# 节点名称为“香港 01”
DOMAIN,google.com,香港01
```

## 内置策略

### `DIRECT`

不经过代理，直接连接目标地址：

```ini
DOMAIN,apple.com,DIRECT
```

### 拒绝策略

在规则的策略字段填写下表中的名称，可以拦截请求。Loon 能处理该 HTTP 请求时，返回表中的状态码和响应体。

| 普通策略 | NO-DROP 版本 | HTTP 响应 |
|---|---|---|
| `REJECT` | `REJECT-NO-DROP` | 404，空响应体 |
| `REJECT-IMG` | `REJECT-IMG-NO-DROP` | 200，1×1 GIF |
| `REJECT-VIDEO` | `REJECT-VIDEO-NO-DROP` | 200，空白 MP4 视频 |
| `REJECT-DICT` | `REJECT-DICT-NO-DROP` | 200，空 JSON 对象 `{}` |
| `REJECT-ARRAY` | `REJECT-ARRAY-NO-DROP` | 200，空 JSON 数组 `[]` |
| `REJECT-DROP` | — | 静默丢弃，不返回响应 |

- **TCP**。无法返回 HTTP 响应时，用 `TCP RST` 复位连接。`REJECT-DROP` 静默丢弃。
- **QUIC**。`REJECT` 对可回包的 IPv4 首包返回 ICMP 端口不可达。同一流的后续包直接丢弃。
- **普通 UDP**。静默丢弃报文，关闭该流的转发。

短时间内反复命中同一条规则时，Loon 可能自动将普通拒绝策略按 `REJECT-DROP` 处理。对应的 `-NO-DROP` 版本保留原有拒绝行为，避免自动变成静默丢弃。

域名规则在 DNS 阶段拒绝时，返回方式由 `dns-reject-mode` 决定。需要返回表中的 HTTP 响应时，将 `domain-reject-mode` 设为 `Request`，并确保 Loon 能处理该 HTTP 请求。详见 [域名拒绝](../General/general.md#域名拒绝)。
