---
sidebar_position: 2
---

# DNS 映射

在 `[Host]` 中可以把域名或 IP 映射到固定地址、为域名设置别名，或为域名和 Wi-Fi（SSID）指定 DNS 服务器。

## 多个固定 IP

左侧填写一个域名、通配符域名或 IP。右侧可以填写一个 IP，也可以混用多个 IPv4 和 IPv6 地址。填写多个地址时，用英文逗号分隔，并用一对英文双引号包住整个列表。

```ini
[Host]
example.com = 192.168.1.20
app.example.com = "192.0.2.20,192.0.2.21,2001:db8::20"
192.0.2.10 = "192.0.2.30,192.0.2.31"
```

命中固定地址列表时，Loon 直接使用列表中的地址，无需查询上游 DNS。TCP 直连按当前 IP 模式选择地址族，同一地址族的候选可以并发连接。UDP 直连为每个会话选用一个地址。配置 `use-in-proxy=true` 时，Loon 在代理请求中使用列表的第一项作为目标地址。

## 指定多个 DNS 服务器

给域名或 SSID 指定 DNS 时使用 `server:`。给域名别名指定 DNS 时，在别名后添加 `server=`。使用多个服务器时，同样用英文逗号分隔，并用一对英文双引号包住整个列表。

```ini
[Host]
*.testflight.apple.com = server:"223.5.5.5,https://dns.example.com/dns-query"
cdn.example.com = edge.example.net, server="quic://dns.example.com,h3://dns.example.com/dns-query"
ssid:Office WiFi = server:"192.168.1.1,system"
```

服务器列表可以包含普通 UDP DNS（IPv4 或 IPv6 地址）、DoH（`https://`）、DoQ（`quic://`）、DoH3（`h3://`）和系统 DNS（`system`）。

Loon 并发查询列表中的可用服务器，采用最先给出可用地址的服务器结果。别名目标命中固定 IP 映射时，直接使用固定地址。

## 其他写法

- 域名别名可写成 `alias.example.com = target.example.net`。
- 可通过 `example.com = ip-mode:v4-only` 为域名指定 IP 模式。可选值为 `v4-only`、`dual`、`prefer-v4`、`prefer-v6` 和 `v6-only`。详见 [通用配置](../General/general.md)。
