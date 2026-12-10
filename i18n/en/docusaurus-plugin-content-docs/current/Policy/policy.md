---
sidebar_position: 1
---

# Policies

Loon processes traffic in the following order:

```text
Receive request → Match rule → Select policy → Choose node
```

A rule specifies a policy, and the policy determines the final node. A policy can be a node, a built-in policy, or a policy group.

## Node policies

A rule can specify a node directly:

```ini
# The node name is "Hong Kong 01"
DOMAIN,google.com,Hong Kong 01
```

## Built-in policies

### `DIRECT`

Connect to the destination directly without a proxy:

```ini
DOMAIN,apple.com,DIRECT
```

### Reject policies

Set a rule's policy to one of the names below to block requests. When Loon can handle the HTTP request, it returns the status and body shown in the table.

| Standard policy | NO-DROP variant | HTTP response |
|---|---|---|
| `REJECT` | `REJECT-NO-DROP` | 404 with an empty body |
| `REJECT-IMG` | `REJECT-IMG-NO-DROP` | 200 with a 1×1 GIF |
| `REJECT-VIDEO` | `REJECT-VIDEO-NO-DROP` | 200 with a blank MP4 video |
| `REJECT-DICT` | `REJECT-DICT-NO-DROP` | 200 with an empty JSON object `{}` |
| `REJECT-ARRAY` | `REJECT-ARRAY-NO-DROP` | 200 with an empty JSON array `[]` |
| `REJECT-DROP` | — | Silently drops the request without a response |

- **TCP.** If Loon cannot send an HTTP response, it resets the connection with a `TCP RST`. `REJECT-DROP` drops silently.
- **QUIC.** `REJECT` sends ICMP Port Unreachable for an eligible first IPv4 packet. Later packets in the same flow are dropped.
- **Other UDP.** Loon silently drops the packet and closes the flow.

When the same rule matches repeatedly in a short time, Loon may treat a standard reject policy as `REJECT-DROP`. The corresponding `-NO-DROP` variant keeps its original rejection behavior and prevents that automatic switch.

For a domain rule that rejects at the DNS stage, `dns-reject-mode` controls the response. To use an HTTP response from the table, set `domain-reject-mode` to `Request` and make sure Loon can handle the HTTP request. See [Domain rejection](../General/general.md#domain-rejection).
