---
sidebar_position: 2
---

# DNS Mapping

Use the `[Host]` section to map a domain or IP to fixed addresses, set a domain alias, or specify DNS servers for a domain or Wi-Fi network (SSID).

## Multiple fixed IP addresses

Enter a single domain, wildcard domain, or IP on the left. On the right, enter a single IP or a list of IPv4 and IPv6 addresses. For a list, separate the addresses with commas and enclose the entire list in double quotes.

```ini
[Host]
example.com = 192.168.1.20
app.example.com = "192.0.2.20,192.0.2.21,2001:db8::20"
192.0.2.10 = "192.0.2.30,192.0.2.31"
```

When a fixed address list matches, Loon uses the listed addresses without querying an upstream DNS server. For direct TCP connections, Loon picks an address family according to the current IP mode and can try candidates in that family concurrently. Direct UDP uses one address per session. With `use-in-proxy=true`, Loon uses the first address in the list as the destination in the proxy request.

## Multiple DNS servers

Use `server:` to specify DNS servers for a domain or SSID. To specify DNS servers for a domain alias, append `server=` after the alias target. For a server list, separate the servers with commas and enclose the entire list in double quotes.

```ini
[Host]
*.testflight.apple.com = server:"223.5.5.5,https://dns.example.com/dns-query"
cdn.example.com = edge.example.net, server="quic://dns.example.com,h3://dns.example.com/dns-query"
ssid:Office WiFi = server:"192.168.1.1,system"
```

The list can contain UDP DNS servers (IPv4 or IPv6 addresses), DoH (`https://`), DoQ (`quic://`), DoH3 (`h3://`), and the system resolver (`system`).

Loon queries the available servers concurrently and uses the results from the first server that returns a usable address. If the alias target matches a fixed IP mapping, Loon uses the fixed addresses directly.

## Other mappings

- To create a domain alias, use `alias.example.com = target.example.net`.
- To set a domain's IP mode, use `example.com = ip-mode:v4-only`. Available modes are `v4-only`, `dual`, `prefer-v4`, `prefer-v6`, and `v6-only`. See [General Configuration](../General/general.md).
