---
title: DNS、Fake-IP与网络解析基础
description: 用通俗技术语言讲清 Redir-Host 与 Fake-IP 两种 DNS 模式的解析链路、本地分流提速原因及常见内网域名冲突排除。
articleNum: "25"
group: "D"
groupLabel: "网络配置与技术"
isPillar: false
updatedAt: "2026-12-20"
---

# DNS、Fake-IP与网络解析基础

在排查代理网络问题时，很多用户常常陷入一种困惑：客户端里所有节点测速都是绿色的、延迟只有几十毫秒，但浏览器打开网页却转圈半天，或者一打开 TUN 模式，公司内网 OA、家里路由器后台和本地 NAS 突然全部打不开了。顺着排查线索一路往下追，十有八九都会落到同一个幕后组件上——**DNS 解析模块**，尤其是 Clash 与 Mihomo 内核里最核心也最容易让人云里雾里的概念：**Redir-Host 与 Fake-IP**。

如果把互联网上的每一台服务器比作写字楼里的房间，IP 地址就是具体的门牌号，而域名就是挂在门口的公司招牌，DNS 则是负责把「公司招牌」翻译成「门牌号」的查询台。在普通直连网络里，这一步非常简单；但在引入代理分流之后，由于存在「国内外分流决策」「防止解析结果被污染」「海外 CDN 就近调度」以及「TUN 虚拟网卡必须在 IP 层还原域名」四大诉求，DNS 的运作链路就变得至关重要。

本文将用通俗且严谨的工程语言，拆解 Clash 内置 DNS 的工作机制、Redir-Host 与 Fake-IP 的本质区别，以及遇到内网域名冲突时的标准排查与修复方案。

---

## 一、为什么代理环境特别依赖内置 DNS 模块？

当你仅使用浏览器的「系统代理」时，浏览器会直接把目标域名打包进 `HTTP CONNECT` 或 SOCKS5 报文交给 Clash，内核天然知道你要访问的是哪个域名，此时甚至不启用内置 DNS 也能完成基础分流。但一旦进入以下场景，普通系统 DNS 就会立刻暴露出三大顽疾：

1. **本地运营商 DNS 的污染与错误解析**：如果在本地直接用默认运营商 DNS 查询海外域名，返回的结果可能是无效 IP 或被篡改的地址，导致连接建立直接失败。
2. **CDN 调度错位导致网速暴跌**：大型网站（如流媒体、海外云存储、代码托管平台）在全球部署了成百上千个 CDN 边缘节点。如果你在本地把一个海外域名解析成了北美 IP，随后再把数据包发给你的香港代理节点，香港节点还得跨太平洋绕去北美拉数据，延迟和丢包瞬间翻倍；理想状态应当是「域名直接交由香港代理节点在当地解析」，就近命中香港或亚洲边缘节点。
3. **TUN 模式下的「失明」困境**：在 [系统代理、TUN 模式与全局模式的区别](/configuration/system-proxy-tun-global/) 中我们提到，TUN 虚拟网卡工作在三层 IP 层。软件先向系统查完 DNS 拿到目标 IP，再把只含目标 IP 的数据包发给虚拟网卡。如果 Clash 不接管 DNS，它收到 IP 包时就不知道软件原本想访问的是哪个域名，大量精细的域名规则就会面临失效风险。

为了同时解决「防污染」「精准域名分流」「远端就近解析」和「提速」四个问题，Clash 设计了两种核心增强模式：`redir-host` 和 `fake-ip`。

---

## 二、Redir-Host 与 Fake-IP 的底层链路对比

理解这两种模式最好的方式，就是跟着一个完整的网页请求，看它们在每一步到底做了什么不同的事。

### 1. Redir-Host 模式：先查真实 IP，再反向还原域名

在 `redir-host` 模式下，当本机软件想要访问 `example.com` 时，解析与连接链路如下：

1. 软件向 Clash 内置 DNS 发起 `example.com` 的查询请求。
2. Clash 必须立刻向配置好的上游 DNS 服务器发起真实的递归查询，等待上游返回真实的公网 IP（例如 `93.184.216.34`）。
3. Clash 把这个真实 IP 返回给软件，同时在本地缓存里记下 `93.184.216.34 <-> example.com` 的对应关系。
4. 软件拿着这个真实 IP 发起连接，数据包进入 TUN 虚拟网卡。
5. Clash 根据 IP 反查内存记录（或结合 TLS SNI / HTTP Host 嗅探），还原出原始域名 `example.com`，再匹配 [规则与策略组](/configuration/rules-and-proxy-groups/)。如果命中代理规则，再把域名发给远程代理节点重新解析并访问。

**Redir-Host 的优点与短板**：
- **优点**：软件拿到的是真实 IP，几乎不存在「虚拟 IP 冲突」问题，对某些要求校验真实解析结果的局域网服务、旧版客户端或特定网络诊断工具兼容性较好。
- **短板**：第一，**存在明显的本地 DNS 查询耗时**——软件必须干等 Clash 去上游查完真实 IP 才能发出第一个连接包，哪怕最终决定走代理（本地查到的真实 IP 根本用不上，纯属白查一趟）；第二，**多域名共享同一 CDN IP 时容易反查错乱**（例如两个不同网站都托管在同一组 Cloudflare 边缘 IP 上，反查记录可能张冠李戴，需要额外依赖嗅探机制兜底）；第三，如果上游 DNS 配置不当，很容易出现本地 DNS 泄露或污染。

### 2. Fake-IP 模式：先发一张「虚拟临时门票」，把真实解析推迟到最后一刻

`fake-ip` 模式采用了一种极其巧妙的「延迟解析（Lazy Resolution）」思路。Clash 预先在配置文件里圈定一段 RFC 保留的专用内网测试地址段（最常见的是 `198.18.0.1/16`，共六万多个地址，不会与常规家庭或企业局域网冲突）。

当本机软件想要访问 `example.com` 时，Fake-IP 的链路被大幅压缩：

1. 软件向 Clash 内置 DNS 发起 `example.com` 的查询请求。
2. Clash **根本不向任何外部上游 DNS 发请求**，而是毫秒级（几乎 0ms 耗时）直接从地址池里分配一个唯一虚拟 IP（例如 `198.18.0.15`），在内存中精准绑定 `198.18.0.15 -> example.com`，立刻答复给软件。
3. 软件以为已经查到了地址，立刻构造目标为 `198.18.0.15` 的数据包发出。
4. 数据包进入 TUN 虚拟网卡后，Clash 看到目标在 `198.18.0.1/16` 池子里，瞬间查表拿到百分之百准确的原始域名 `example.com`，直接进入规则匹配：
   - **如果命中代理规则**：Clash 直接把域名 `example.com` 交给远程代理节点，由远程节点在当地完成真实 DNS 解析并连接目标服务器。整个过程本地一次外部 DNS 都没查，彻底杜绝本地 DNS 泄露与污染，同时拿到最优的远端 CDN 节点。
   - **如果命中直连规则（`DIRECT`）**：此时 Clash 才去调用国内上游 DNS，查出 `example.com` 的真实国内 IP，然后直接通过物理网卡建立连接。

### 3. 两种核心模式横向对比

| 对比维度 | Redir-Host 模式 | Fake-IP 模式 |
| :--- | :--- | :--- |
| **本地首包延迟** | 较高（需等待真实 DNS 返回） | 极低（本地内存分配虚拟 IP，近乎零耗时） |
| **海外域名防泄露能力** | 中等（依赖防污染分流配置） | 极强（海外域名默认不经本地外部查询） |
| **多域名共享 IP 识别精度** | 易混淆，需搭配域名嗅探（Sniffer） | 极高（一对一虚拟 IP 映射，无歧义） |
| **对内网与特殊应用的兼容性** | 较高（返回真实内网 IP） | 需配合 `fake-ip-filter` 放行特殊域名 |
| **网络诊断直观度** | `ping`/`nslookup` 显示真实 IP | `ping`/`nslookup` 显示 `198.18.x.x` 虚拟地址 |

正因为 Fake-IP 在响应速度、防 DNS 泄露和 TUN 分流准确度上拥有压倒性优势，现代 Mihomo 内核与 [Clash Verge Rev Windows 客户端](/clients/clash-verge-rev-windows/) 在开启 TUN 模式时，通常都将 Fake-IP 作为首选推荐方案。

---

## 三、看懂 Clash DNS 配置里的关键分流字段

打开一份规范的 Clash/Mihomo 配置文件，你会发现 `dns` 区块里往往出现了好几个名字相近的服务器列表：`default-nameserver`、`nameserver`、`proxy-server-nameserver`、`fallback` 和 `nameserver-policy`。很多人被这些名词绕晕，其实它们各司其职，逻辑非常清晰：

- **`default-nameserver`（引导 DNS）**：必须是**纯 IP 地址**（如 `223.5.5.5`、`119.29.29.29`）。它的唯一任务是用来解析下面那些以域名形式书写的加密 DNS 地址（如 `https://dns.alidns.com/dns-query`），解决「鸡生蛋、蛋生鸡」的启动问题。
- **`proxy-server-nameserver`（节点域名解析专用）**：专门用来解析你订阅里各个代理服务器自身的域名（例如 `hk-01.example.net`）。把它单独指向可靠的国内 DNS，可以防止代理节点域名被错误解析到海外出口或陷入死循环。
- **`nameserver`（主力直连 DNS）**：主要负责解析国内域名以及需要本地直连的站点，通常填写国内运营商或大厂的 DoH/DoT/UDP DNS（如阿里 DNS、腾讯 DNSPod），以保证国内视频、网盘和下载站精准调度到本省本运营商的最近 CDN 节点。
- **`nameserver-policy`（按域名指定上游 DNS）**：进阶用户最喜欢的精准工具。你可以强制指定「公司内网域名 `+.corp.example.local` 必须交由公司内部 DNS 服务器 `10.0.0.53` 解析」，彻底根治办公内网打不开的痛点。
- **`respect-rules`（遵循分流规则解析）**：Mihomo 内核提供的实用开关。开启后，上游 DNS 请求本身也会遵循规则列表进行路由（需同时配合 `proxy-server-nameserver` 防止节点自身解析死循环）。

下面是一份安全、可直接参考结构的现代 Mihomo DNS 配置范例：

```yaml
dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  nameserver-policy:
    "+.corp.example.local": 10.0.0.53
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "ntp.*.com"
    - "+.corp.example.local"
```

---

## 四、加密 DNS 协议怎么选？UDP、DoT、DoH 与 DoQ 的取舍

在配置 `nameserver` 与 `proxy-server-nameserver` 时，细心的用户会发现上游 DNS 服务器地址有不同的前缀写法：纯 IP（传统明文 UDP 53 端口）、`tls://`（DNS over TLS，简称 DoT）、`https://`（DNS over HTTPS，简称 DoH）以及 `quic://`（DNS over QUIC，简称 DoQ）。它们在速度、防劫持能力和稳定性上各有侧重：

- **传统明文 UDP DNS（例如 `223.5.5.5`）**：没有任何加密握手开销，解析延迟最低，适合放在 `default-nameserver` 中作为引导解析器，或者在极度注重国内解析速度且本地宽带无明显劫持的家庭网络中使用。缺点是明文传输，在部分复杂宽带或公共 Wi-Fi 环境下容易遭到中间节点劫持篡改。
- **DoH（DNS over HTTPS）与 DoT（DNS over TLS）**：目前最推荐的主力加密 DNS 形态。它们将域名查询封装在标准的 TLS 加密通道中，能够有效防止本地公共 Wi-Fi 或中间网络设备篡改解析结果。由于 Clash/Mihomo 会对加密上游连接进行长连接复用，只有在刚启动内核建立首次连接时多出几十毫秒的握手时间，进入稳定运行态后的日常解析速度非常迅速。
- **避免在 `nameserver` 里堆砌过多上游服务器**：很多新手喜欢在网上复制一份塞满十几条海内外 DNS 地址的「万能模板」，以为填得越多越快。实际上，Clash 的默认并发查询机制会同时向列表里所有上游发包并取最先返回的结果。如果你把国内 DNS 和响应很慢的海外 DNS 混填在一起，不仅徒增无意义的并发请求和内存消耗，还可能因为某条海外 DNS 偶尔返回了海外 CDN IP，导致你访问国内视频网站和网盘时速度暴跌。**精简、干净的 2 到 3 条可靠上游，远胜过杂乱无章的十几条列表。**

### 为什么经常建议在 `dns` 区块里把 `ipv6` 设为 `false`？

细心的读者可能注意到，前文示例配置中写了 `ipv6: false`。在许多家庭宽带和校园网环境中，运营商已经分配了公网 IPv6 地址，但代理节点的海外落地机房或中间专线往往并不完整支持 IPv6 转发。如果开启了 IPv6 解析，浏览器同时拿到 A（IPv4）和 AAAA（IPv6）记录后，可能会优先尝试通过本地 IPv6 直连海外网站，结果要么超时卡顿长达数秒才回退到 IPv4，要么直接绕过代理规则暴露真实本地地址。因此，除非你非常确定自己的订阅节点和本地网络都完整支持 IPv6 代理，否则将 `dns.ipv6` 保持为 `false` 通常是更稳妥、更少诡异卡顿的选择。

---

## 五、常见内网域名冲突与 DNS 异常排除指南

Fake-IP 虽然高效，但因为软件看到的是 `198.18.x.x` 这类虚拟地址，在遇到几类特殊场景时容易「水土不服」。掌握下面四个高频故障的排查方法，能帮你省下大量折腾时间。

### 1. 开启 TUN + Fake-IP 后，公司内网 OA、路由器管理页或 NAS 打不开

**根本原因**：两方面叠加——一是系统把内网域名解析成了 `198.18.x.x`，而某些内网客户端或安全插件会校验目标 IP 是否真的属于公司私有网段，发现是 `198.18` 后直接拒绝连接；二是 Clash 默认的 `nameserver` 是公网 DNS（如 `223.5.5.5`），公网 DNS 根本不认识你们公司的私有内网域名，直接返回 `NXDOMAIN`（域名不存在）。

**修复步骤**：
1. 在 `dns.fake-ip-filter` 列表中加入公司内网域名后缀（如 `"+.corp.example.local"`）或路由器局域网后缀（如 `"*.lan"`、`"*.local"`），让它们跳过 Fake-IP 直接获取真实内网 IP。
2. 在 `dns.nameserver-policy` 中把该内网后缀指向公司内网 DNS 服务器或本地路由器 IP（例如 `192.168.1.1`），确保能够查到真实地址。
3. 在 `rules` 顶部和 `tun.route-exclude-address` 中放行对应的内网网段。修改建议统一通过覆写功能完成，可参阅 [YAML 配置文件如何阅读与维护](/configuration/yaml-config-guide/)。

### 2. 系统托盘显示「无 Internet 访问」（小地球图标），但实际能上网

**根本原因**：Windows 和 macOS 会定期向微软或苹果的连通性检测域名（如 `www.msftconnecttest.com`、`dns.msftncsi.com`）发起查询。如果这些域名被分配了 Fake-IP，系统网络状态探测服务（NCSI）会误以为当前处于受限门户网络或离线状态，进而导致部分系统自带应用拒绝联网。

**修复步骤**：确保 `fake-ip-filter` 中包含 `+.msftconnecttest.com`、`+.msftncsi.com` 以及系统时间同步域名 `time.*.com`、`ntp.*.com`，让操作系统底层探测始终拿到真实解析结果。

### 3. 浏览器开启了「安全 DNS（DoH）」导致分流错乱或打不开网页

**根本原因**：Chrome、Edge、Firefox 等现代浏览器默认可能开启了内置的「使用安全 DNS（DNS over HTTPS）」。一旦开启，浏览器的域名查询会直接加密发往外部 DoH 服务器，完全绕过 Clash 的 53 端口劫持和 Fake-IP 机制。结果就是 Clash 收不到原始域名，规则分流失效，甚至出现 [节点延迟低但打不开网页](/troubleshooting/low-ping-no-web/) 的怪象。

**修复步骤**：进入浏览器的「隐私和安全 -> 安全 -> 使用安全 DNS」，将其关闭，把域名解析权统一交回操作系统与 Clash 内置 DNS 模块管理。

### 4. 关闭 Clash 后，部分网站依然短暂打不开

**根本原因**：操作系统和浏览器都会缓存之前的 DNS 解析结果。在关闭 Clash（特别是强行结束进程）后的几分钟内，浏览器缓存里可能还留着 `example.com -> 198.18.0.15` 这条 Fake-IP 记录；此时虚拟网卡已经销毁，请求发往 `198.18.0.15` 自然无处可达。

**修复步骤**：在 Windows 终端执行 `ipconfig /flushdns`（macOS 执行 `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`），并重启浏览器标签页即可立刻恢复。

---

## 五、延伸阅读与相关工具

DNS 与分流规则、虚拟网卡模式是三位一体的网络底座。如果你想把整套配置彻底打通，推荐继续阅读：

- 了解 DNS 劫持与虚拟网卡如何协同工作：[系统代理、TUN 模式与全局模式的区别](/configuration/system-proxy-tun-global/)
- 了解 `no-resolve` 与 `GEOIP` 如何影响 DNS 触发时机：[Clash 规则模式与策略组工作原理](/configuration/rules-and-proxy-groups/)
- 遇到 TUN 启动失败或高延迟断流时的专项排障：[TUN 模式启动失败排查指南](/troubleshooting/tun-start-failed/) 与 [节点延迟低但打不开网页](/troubleshooting/low-ping-no-web/)
- 更多配置手册、节点技术解析与套餐成本工具，请访问 [网络配置专区](/configuration/)、[节点技术专区](/nodes/)、[套餐横向对比](/plans/) 和 [实用工具中心](/tools/)。
