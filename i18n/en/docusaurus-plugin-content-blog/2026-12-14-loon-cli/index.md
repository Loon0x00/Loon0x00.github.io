---
slug: loon-cli
date: 2026-12-14
title: Loon for Mac Command-Line Guide
description: Install loon-cli, find commands by permission module, and connect a local MCP client.
authors: [loon]
tags: [Loon4Mac, macOS, CLI, MCP]
---

Starting with Loon for Mac 0.6.0 (build 1029), you can use `loon-cli` to check VPN status, switch profiles, and test nodes directly from Terminal. You can also run these commands in scripts. To let Codex, Claude Code, or Antigravity call Loon commands, enable local MCP separately in the app.

<!-- truncate -->

## Command-line tool

1. Open Loon on your Mac, go to **More → Loon CLI**, and click **Install**.
2. Keep Loon running and run `loon-cli status` in Terminal. The `vpnStatus` field shows the current VPN status. A value of `connected` means the VPN is connected.
3. Run `loon-cli --help` to list the available commands.

```bash
loon-cli status
loon-cli status --text
loon-cli --help
```

Commands return JSON by default so scripts and AI clients can read the output. Add `--text` for human-readable output. Existing scripts can still use `--json`.

Loon installs the release CLI at `/usr/local/bin/loon-cli`. The CLI updates with Loon when the app is updated in place. To remove the CLI, click **Uninstall** on the same page.

The command reference below follows the modules under **More → Loon CLI**. Angle brackets indicate required arguments, and square brackets indicate optional arguments. Replace the example filenames, policies, nodes, and URLs with your own values. Quote the entire argument when a name contains spaces.

## Basic features

### Queries and validation

This module is always enabled. If a feature is unavailable, run `doctor` to check which commands have permission and see the current profile and VPN status.

| Command and arguments | Purpose | Example |
| --- | --- | --- |
| `status` | Show Loon and VPN status | `loon-cli status` |
| `doctor` | Show the current profile, version, module settings, and available commands | `loon-cli doctor` |
| `profile list` | List available profiles and identify the active one | `loon-cli profile list --text` |
| `profile section list` | List sections in the active profile, such as `General`, `Proxy`, and `Rule` | `loon-cli profile section list` |
| `profile validate <file-path>` | Check a local profile file for syntax errors | `loon-cli profile validate ./edited.lcf` |
| `profile wait-applied [--revision revision] [--timeout seconds]` | Wait for the running VPN to load the current profile or a specific revision | `loon-cli profile wait-applied --timeout 20` |
| `node list` | List node names, sources, and UDP support in the active profile | `loon-cli node list` |
| `rule list [--source source] [--name name or --url URL] [--offset offset] [--limit count]` | Show local rules, rule subscriptions, or plugin rules | `loon-cli rule list --source subscription --name 'Ad Block' --limit 50` |
| `rule validate <rule>` | Check a rule's syntax. Loon checks the referenced policy when you add the rule | `loon-cli rule validate 'DOMAIN,example.com,DIRECT'` |
| `rule match <domain-or-IP> [--ip IP] [--port port] [--protocol protocol] [--revision revision]` | Simulate a match against the current rules to see which one applies to a destination | `loon-cli rule match example.com --protocol https --port 443` |
| `hostmap list` | List HostMap entries in the active profile | `loon-cli hostmap list` |
| `plugin list` | List plugins and show their IDs, tags, and enabled status | `loon-cli plugin list` |
| `dns query <domain> [--type type] [--via tunnel]` | Resolve a domain using Loon's DNS, for example to verify a HostMap entry | `loon-cli dns query example.com --type A --via tunnel` |
| `policy list [--offset offset] [--limit count]` | List policy groups in the active profile | `loon-cli policy list --limit 20` |
| `policy get <policy-group>` | Show the members and selected policy of a group | `loon-cli policy get 'Proxy Selection'` |

**View rules by source.** With no arguments, `rule list` shows local rules, `FINAL`, and a summary of rule subscriptions. Set `--source` to `local`, `subscription`, or `plugin`. To see the rules from a particular subscription or plugin, specify its source and select it with either `--name` or `--url`. For a subscription, use the label from the profile. For a plugin, use its tag or display name. If names are duplicated, use the full URL.

```bash
loon-cli rule list --source local
loon-cli rule list --source plugin
loon-cli rule list --source plugin --name 'Ad Blocker' --limit 50
loon-cli rule list --source subscription --url 'https://example.com/rules.list'
```

`rule list` and `policy list` start at offset 0 by default and return up to 400 entries per page. If another page is available, pass the returned `nextOffset` as the next query's `--offset`.

**Test which rule matches.** `rule match` requires a connected VPN. Ports range from 1 to 65535. Supported protocols are `tcp`, `udp`, `http`, `https`, `quic`, and `stun`. Use `--revision` to specify the profile revision to check. Simulated matches skip DNS lookups. If the result is `needs_dns`, supply the destination IP with `--ip`. To see the rule that matched an actual request, use `rule explain` as described below.

**Confirm the VPN loaded your changes.** `dns query` and `profile wait-applied` also require a connected VPN. The DNS query type can be `A`, `AAAA`, or `all`. By default, it queries both address types, and `--via tunnel` is optional. `profile wait-applied` waits 15 seconds by default and accepts a timeout of up to 80 seconds. After changing the active profile, pass the write command's returned `revision` to `--revision` to confirm the VPN loaded that change.

## Common features

These three modules are off by default. Enable the ones you need under **More → Loon CLI**.

### Connection and policy selection

| Command and arguments | Purpose | Example |
| --- | --- | --- |
| `vpn start` | Connect Loon VPN | `loon-cli vpn start` |
| `vpn stop` | Disconnect Loon VPN | `loon-cli vpn stop` |
| `profile switch <filename>` | Switch profiles using the full filename returned by `profile list` | `loon-cli profile switch 'Test Profile.lcf'` |
| `policy select <policy-group> <member-policy>` | Select a policy in a group that supports manual selection | `loon-cli policy select 'Proxy Selection' 'Hong Kong 01'` |

Use `policy get` to check which options a group offers. You can save a manual selection while the VPN is disconnected. Loon loads it the next time the VPN connects.

### Profile management

| Command and arguments | Purpose | Example |
| --- | --- | --- |
| `profile get <filename>` | Read the profile's `content` and `revision` | `loon-cli profile get 'Test Profile.lcf'` |
| `profile replace <filename> --file <file-path-or-> --revision <revision>` | Replace the entire profile with an edited file. Use `--file -` to read from standard input | `loon-cli profile replace 'Test Profile.lcf' --file ./edited.lcf --revision "$REVISION"` |
| `profile create <filename>` | Create a profile from the built-in template. Loon adds `.lcf` if you omit the extension | `loon-cli profile create 'Test Profile'` |
| `profile import <URL> [filename]` | Download and validate a profile from an HTTP or HTTPS URL. Loon chooses a filename if you omit it | `loon-cli profile import 'https://example.com/profile.lcf' 'Imported Profile.lcf'` |
| `node add <share-link-or-Loon-node-line>` | Add a node to the active profile | `loon-cli node add 'Example Node = http, proxy.example.com, 8080'` |
| `node subscribe <URL> [name]` | Add a node subscription to the active profile, with an optional name | `loon-cli node subscribe 'https://example.com/nodes' 'Proxy Subscription'` |
| `rule add <rule>` | Add a rule to the active profile and preserve the existing `FINAL` rule | `loon-cli rule add 'DOMAIN,example.com,DIRECT'` |
| `rule subscribe <URL> <policy> [label]` | Add a rule subscription and set the policy its rules use | `loon-cli rule subscribe 'https://example.com/rules.list' DIRECT 'Site Rules'` |
| `hostmap add <mapping-line>` or `hostmap add <key> <value>` | Add a `[Host]` mapping to the active profile | `loon-cli hostmap add 'api.example.com = 192.0.2.10'` or `loon-cli hostmap add api.example.com 192.0.2.10` |

Creating or importing a profile saves the file. Run `profile switch` to activate it. Adding nodes, rules, subscriptions, or HostMap entries changes the active profile.

**Edit an existing profile.** Use `profile list` to confirm the filename, then run `profile get` and note the returned `revision`. Add `--text` to export the profile content to a file. Edit the exported file, validate it, and then submit it. The maximum file size is 1 MiB.

```bash
loon-cli profile get 'Test Profile.lcf'
loon-cli profile get 'Test Profile.lcf' --text > ./edited.lcf
# Edit ./edited.lcf before continuing.
loon-cli profile validate ./edited.lcf
REVISION='paste the revision returned by profile get here'
loon-cli profile replace 'Test Profile.lcf' --file ./edited.lcf --revision "$REVISION"
```

If you get `revision_mismatch`, the profile changed after you read it. Fetch the latest revision, make your edits to that version, and submit it again. Replacing an inactive profile saves the file. Replacing the active profile also applies the changes in Loon. Importing, replacing, or switching profiles that involve plugins, scripts, or HTTPS decryption settings also requires the corresponding sensitive feature permissions.

### Network testing

Enable this module and connect Loon VPN to test nodes and policy groups in the active profile.

| Command and arguments | Purpose | Example |
| --- | --- | --- |
| `benchmark node <node-name> [source]` | Measure latency for a single node | `loon-cli benchmark node 'Hong Kong 01' 'Proxy Subscription'` |
| `benchmark group <policy-group>` | Measure latency for nodes in a policy group | `loon-cli benchmark group 'Auto Select'` |
| `benchmark udp <node-name> [source]` | Test UDP relay for a single node with UDP enabled | `loon-cli benchmark udp 'Hong Kong 01' local` |

For either single-node command, the source can be `local` or the name of the enabled subscription that contains the node. If you get `ambiguous_node`, use `node list` to find the correct source. A group benchmark returns per-node measurements in `results`.

## Sensitive features

These modules are off by default and can be enabled individually. Once enabled, their commands are available to Terminal, scripts, and local MCP clients.

### Request logging

| Command and arguments | Purpose | Example |
| --- | --- | --- |
| `request start` | Start or resume recording requests | `loon-cli request start` |
| `request pause` | Pause recording new requests | `loon-cli request pause` |
| `request stop` | Stop recording | `loon-cli request stop` |
| `request status` | Check whether recording is active, paused, or stopped | `loon-cli request status` |
| `request list [--domain domain] [--since time] [--before-id ID] [--after-id ID] [--limit count]` | List saved requests, with filters for domain, time, and ID | `loon-cli request list --domain example.com --since 10m --limit 20` |
| `request get <ID>` | Show the details of a request using its ID from the list | `loon-cli request get 123` |
| `rule explain --request <ID>` | Show the matching rule and policy path for a recorded request | `loon-cli rule explain --request 123` |

Starting, pausing, stopping, and checking the recording state all require a connected VPN. The CLI and the Dashboard control the same recording session. Closing the Dashboard stops recording. Saved requests are available during recording and remain available after you pause or stop it.

`--domain example.com` matches the domain and its subdomains. `--since` defaults to the last five minutes and accepts relative times such as `30s`, `10m`, or `2h`, or a timestamp such as `2026-12-14T12:00:00Z`. Results are sorted by ID from newest to oldest. Each page contains 50 entries by default and up to 200.

- **Read older requests.** Pass the returned `nextBeforeId` as `--before-id` in the next query. Keep the returned `since` and the original domain filter.
- **Read new requests.** Pass the highest ID you have already seen, for example `loon-cli request list --after-id 123 --limit 50`. If the new results span multiple pages, keep the same `--after-id` and add `--before-id` for the next page.

### Plugins and scripts

| Command and arguments | Purpose | Example |
| --- | --- | --- |
| `plugin add <URL> [tag]` | Download a plugin from an HTTP or HTTPS URL, add it to the active profile, and enable it | `loon-cli plugin add 'https://example.com/tools.plugin' 'Example Plugin'` |
| `plugin enable <ID-or-tag>` | Enable an installed plugin | `loon-cli plugin enable 'Example Plugin'` |
| `plugin disable <ID-or-tag>` | Disable a plugin and keep its profile entry | `loon-cli plugin disable 'Example Plugin'` |
| `plugin remove <ID-or-tag>` | Remove a plugin from the active profile | `loon-cli plugin remove 'Example Plugin'` |

Use `plugin list` to check status. If names are duplicated, use the ID returned in the list. Loon also checks this permission when a change to an entire profile affects plugin or script settings.

### MITM settings

This permission lets the CLI change `[MITM]` settings, such as HTTPS decryption scope and certificate settings, when importing, replacing, or switching profiles. Use the corresponding commands under **Profile management** or **Connection and policy selection** to manage these settings.

## Local MCP

MCP lets AI clients on your Mac call Loon commands. They can check VPN status, explain rules, or edit profiles once you enable the corresponding modules.

1. Install the release CLI under **More → Loon CLI**.
2. Go to **More → MCP** and turn on **Allow MCP**.
3. Copy the command for your client from that page and run it in Terminal. Choose one of the following commands for the client you use.

```bash
# Claude Code
claude mcp add --transport stdio --scope user loon -- /usr/local/bin/loon-cli mcp

# Codex
codex mcp add loon -- /usr/local/bin/loon-cli mcp

# Antigravity CLI
agy mcp add --type stdio loon /usr/local/bin/loon-cli mcp
```

For other clients that support local stdio, set the executable to `/usr/local/bin/loon-cli` and the argument to `mcp`. The client then starts `loon-cli mcp` on your Mac.

Once connected, look for `loon` in your client's MCP panel. Try asking it to use `loon_status` to check whether Loon VPN is connected. Use `loon_doctor` to check permissions. MCP and the terminal CLI share the same module permissions. Turning off **Allow MCP** stops MCP clients from calling Loon. Profile contents and request logs may contain private information. Enable the modules that access this data only for tasks that need it.
