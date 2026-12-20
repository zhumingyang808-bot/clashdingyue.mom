---
title: VLESS、Trojan与Hysteria2基础知识
description: 客观介绍 VLESS（含 Reality）、Trojan 与基于 QUIC 的 Hysteria2 在握手开销、UDP 承载与客户端内核支持上的异同。
articleNum: "28"
group: "D"
groupLabel: "网络配置与技术"
isPillar: false
updatedAt: "2026-12-20"
---

# VLESS、Trojan与Hysteria2基础知识

打开现代 Clash 订阅的节点列表或查看 [YAML 配置文件](/configuration/yaml-config-guide/) 的 `proxies` 区块时，除了经典的 Shadowsocks 之外，你最常遇到的三个新一代代理传输协议名称就是 **VLESS**、**Trojan** 和 **Hysteria2**。不少用户在导入订阅时突然提示「不支持的节点类型」，或者在面对同一地区的 Trojan 节点和 Hysteria2 节点时不知道该选哪一个，往往都是因为对这三种协议的底层机制、适用网络环境以及内核兼容性缺乏基本认识。

需要首先明确一个重要常识：**协议本身并不能凭空变出物理带宽，决定网络上限的依然是底层跨境线路质量**（详见 [IEPL、IPLC 与普通中转线路的区别](/nodes/iepl-iplc-bgp-diff/)）。但优秀的传输协议能够在同等线路条件下显著减少加密与握手开销、提升高丢包弱网下的吞吐效率，并更好地承载现代互联网日益增多的 UDP 流量。本文将客观拆解 VLESS（含 Reality）、Trojan 与 Hysteria2 的工作原理、核心差异及客户端支持现状。

---

## 一、从「双重加密」到「轻量传输」：新一代协议的演进逻辑

早期代理协议大多在应用层独立实现一整套自定义加密算法。而在如今全网几乎全面普及 HTTPS（TLS 加密）的互联网环境下，绝大多数网页和 API 请求本身就已经经过了高强度的 TLS 加密，如果代理层再叠加上一层沉重的自定义对称加密，就会造成所谓的「双重加密」开销——不仅白白消耗手机和路由器的 CPU 电量，还会增加数据包的额外字节体积。

现代主流协议正是沿着两条清晰的技术路线演进的：
- **TCP + TLS 伪装与轻量化路线**：以 **Trojan** 和 **VLESS（含 Reality）** 为代表。它们直接借用标准 TLS 加密通道承载流量，让代理流量在外观和握手特征上无限贴近正常的 HTTPS 网页访问，同时尽量精简协议头本身的冗余计算。
- **UDP + QUIC 弱网加速路线**：以 **Hysteria2** 为代表。它放弃传统的 TCP 拥塞控制，直接基于 UDP 上的 QUIC 协议构建传输隧道，配合激进且可控的拥塞控制算法，专门攻克普通公网线路在晚高峰高丢包、高延迟下的速度骤降难题。

---

## 二、三大核心协议深度拆解

### 1. Trojan：稳健经典的 HTTPS 伪装协议

**核心原理**：Trojan 的设计哲学极其简洁——既然互联网上每天都有数以亿计的正常 HTTPS 加密流量穿梭，那就直接把代理流量封装在标准的 TLS 1.2/1.3 加密连接里。当客户端连接到服务端 443 端口时，先完成一次标准的 TLS 握手，随后在加密通道内发送经过哈希处理的身份校验凭证和目标地址即可开始转发数据。

**主要特点**：
- **加密不冗余、结构极简**：Trojan 本身不再做二次加密，完全信赖外层成熟的 TLS 传输安全，CPU 开销适中且代码实现高度稳定。
- **行为高度贴合正常 Web 服务**：服务端通常会配合正常的 Web 回落机制运行，当收到非授权探测请求时表现得就像一台普通网站服务器，工程成熟度非常高。
- **生态兼容性极佳**：几乎所有主流客户端——包括原版 Clash、Mihomo 内核、[Clash Verge Rev Windows 客户端](/clients/clash-verge-rev-windows/)、Shadowrocket、Stash 与 sing-box——都对 Trojan 提供原生且高度稳定的支持，极少出现协议解析报错。

**相对局限**：由于底层运行在 TCP 之上，当遇到普通直连公网线路发生严重丢包时，TCP 的队头阻塞与保守拥塞退避机制会导致吞吐量明显下跌；此外，Trojan 承载 UDP 流量时需要将其封装在 TCP 隧道内（UDP over TCP），在丢包环境下不如原生 UDP 协议轻盈。

### 2. VLESS（与 Reality 传输）：极致轻量的现代化标准

**核心原理**：VLESS 是新一代极简无状态传输协议，名字中的「LESS」直指其核心特点——**去掉多余的内置加密负担**，把安全加密任务彻底交给外层的 TLS 或新一代传输安全层 **Reality** 来完成，协议本身只保留最轻量的 UUID 身份验证与目标路由封装。

**关键进阶——Reality 技术**：传统 TLS 方案要求服务端必须拥有自己的域名并申请 SSL 证书，配置与维护门槛较高；而 VLESS 搭配 Reality 后，服务端无需自备域名和证书，在握手阶段直接借用合规大型外部站点的真实 TLS 证书特征与握手流程，同时利用预设的公钥体系完成高强度双向认证。

**主要特点**：
- **极低的协议开销**：省去重复加解密与复杂协商步骤，对移动设备续航和家用低功耗路由器 CPU 非常友好。
- **高度模块化与扩展性强**：既可以搭配标准 TCP + TLS/Reality，也可以结合 WebSocket（WS）、gRPC 或 HTTPUpgrade 穿透特殊网络环境或 CDN。
- **Vision 流控优化**：当与 XTLS-Vision 协同工作时，能够进一步识别内层已是 TLS 加密的数据流，减少外层不必要的重复封装特征与缓冲延迟。

**客户端内核注意**：原版已归档的老旧 Clash 内核**不支持** VLESS 和 Reality！如果你的订阅里包含 VLESS（特别是带有 `reality-opts` 参数的节点），必须使用基于 **Mihomo（原 Clash.Meta）** 或 **sing-box** 内核的现代客户端（例如 Clash Verge Rev、FlClash、Stash、Shadowrocket 新版等），否则导入时会直接报错或看不到该节点。

### 3. Hysteria2：基于 QUIC 的高丢包弱网克星

**核心原理**：Hysteria2 是一套完全构建在 **UDP 与 QUIC（HTTP/3 同款底层传输协议）** 之上的现代代理协议。它最大的技术亮点在于内置了名为 **Brutal** 的自定义拥塞控制算法：传统 TCP 只要检测到轻微丢包，就会立刻把发送速率砍半以「礼让」网络，这在晚高峰轻微丢包的跨境公网上会导致下载速度惨不忍睹；而 Hysteria2 允许客户端与服务端根据设定的带宽上限，维持更稳定的发包速率并利用 QUIC 的独立多路复用特性快速恢复局部丢包，彻底避免了 TCP 的队头阻塞。

**主要特点**：
- **弱网与高丢包线路提速极其明显**：在普通海外直连机房或晚高峰有一定丢包率的公网线路上，Hysteria2 往往能跑出数倍于传统 TCP 协议的吞吐速度，视频起播和网页首屏加载感知大幅改善。
- **原生态 UDP 承载能力**：由于底层本身就是 UDP，Hysteria2 转发 QUIC 网页流量、实时语音通话和各类 UDP 应用时无需经过 TCP 二次封装，响应更干脆。
- **支持跳跃端口（Port Hopping）与伪装**：新版协议原生支持多端口动态跳跃以及基于标准 HTTP/3 特征的流量形态，进一步增强了在复杂网络环境下的连通弹性。

**真实短板与适用边界**：Hysteria2 并非万能神药，它对网络环境有两个非常现实的前提条件——**第一，部分国内运营商（尤其是部分省市的晚高峰时段或校园网、企业防火墙）会对持续高速的 UDP 大流量进行严格的 QoS 限速甚至直接丢弃**；在被严格限速 UDP 的网络下，Hysteria2 的体验反而可能不如普通的 TCP 类协议（如 Trojan 或 VLESS）。**第二，在原本就已经极低丢包的 IEPL/IPLC 专线上，Hysteria2 的提速边际效应很小**，有时反而因为 UDP 包处理开销略高而没有 TCP 协议稳健。

---

## 三、三大协议核心特性横向对比

为了方便你在查看订阅节点和排查兼容性时快速查阅，下面从六个关键工程维度进行客观汇总：

| 对比维度 | Trojan | VLESS（含 Reality） | Hysteria2 |
| :--- | :--- | :--- | :--- |
| **底层传输协议** | TCP | TCP（支持 WS / gRPC 等多种传输） | UDP（基于 QUIC / HTTP3 架构） |
| **核心优势** | 成熟稳健、全平台兼容性极佳 | 极简轻量、无双重加密、Reality 免证书 | 抗高丢包弱网极强、无队头阻塞、原生 UDP |
| **握手与性能开销** | 较低（标准 TLS 握手） | 极低（极简协议头 + 轻量加密） | 低延迟握手（QUIC 0-RTT/1-RTT），高速发包 CPU 略高 |
| **UDP 业务承载** | 经 TCP 封装转发（UDP over TCP） | 支持（受限于底层 TCP 丢包特性） | 原生 UDP 通道，转发效率高 |
| **运营商 QoS 风险** | 低（标准 HTTPS TCP 流量特征） | 低（标准 TLS/Reality 流量特征） | 中高（部分宽带/校园网存在 UDP 限速或拦截） |
| **内核支持要求** | 全系列 Clash / Mihomo / sing-box 均支持 | 需 Mihomo（Clash.Meta）或 sing-box 内核 | 需较新版本 Mihomo 或 sing-box 内核 |

---

## 四、YAML 配置中如何一眼认出这三种协议？

当你打开 [YAML 配置文件](/configuration/yaml-config-guide/) 的 `proxies` 列表时，通过 `type` 字段就能迅速识别节点使用的协议类型。以下是三类协议在 Mihomo 内核中的安全占位写法示例（不含任何真实凭据）：

```yaml
proxies:
  - name: "Trojan-HK-Example"
    type: trojan
    server: hk-trojan.example.net
    port: 443
    password: your-password-placeholder
    sni: hk-trojan.example.net
    udp: true

  - name: "VLESS-Reality-JP-Example"
    type: vless
    server: jp-vless.example.net
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.example.com
    reality-opts:
      public-key: example-public-key-placeholder
      short-id: 01234567

  - name: "Hysteria2-US-Example"
    type: hysteria2
    server: us-hy2.example.net
    port: 443
    password: your-hy2-password-placeholder
    sni: us-hy2.example.net
    up: "50 Mbps"
    down: "200 Mbps"
```

阅读这段配置时可以留意一个很实用的排障细节：很多用户开启 [TUN 模式](/configuration/system-proxy-tun-global/) 后发现语音软件或 QUIC 网页不通，检查配置文件才发现节点条目里漏写了 `udp: true`（或者服务端本身没开启 UDP 转发）。确认 `udp: true` 已启用，是保障语音通话与现代协议正常运作的前提。

---

## 五、进阶技术细节：传输层复用、回落伪装与移动端续航影响

在实际长期使用中，除了「能不能连上」和「跑分快不快」，还有三个经常被资深用户关心的工程细节，直接关系到你的日常省心程度与移动设备续航表现。

### 1. TCP 与 QUIC 在切换网络（Wi-Fi ↔ 5G）时的体感差异

使用笔记本电脑合盖唤醒，或者拿着手机从家里 Wi-Fi 走到楼下切到 5G 移动数据时，基于传统 TCP 的 Trojan 与 VLESS 连接因为强绑定源 IP 与端口四元组，网络接口一变，原有的 TCP 通道就会彻底中断，必须重新经历三次握手与 TLS 协商才能恢复通信；而基于 QUIC 协议的 Hysteria2 原生具备连接迁移（Connection Migration）与更快的握手恢复机制，在信号频繁切换的移动场景下，重新恢复通信的体感往往更干脆。不过，这也取决于客户端与服务端是否完整启用了相应特性，以及切换后的新网络是否放行 UDP 流量。

### 2. 为什么同样的 VLESS 节点，有的写着 TCP+Reality，有的写着 WebSocket 或 gRPC？

正如前文所述，VLESS 只是一个轻量的上层载体协议，它必须搭配具体的传输层（`network` 字段）才能在网络中跑起来。最常见、延迟最低且最省资源的是原生 `tcp` 搭配 `tls` 或 `reality`，适合绝大多数直接对接机房或专线的场景；如果服务端把节点套在了 CDN 后方（用于隐藏源站 IP 或应对特定公网链路波动），由于常规 CDN 往往只转发 HTTP/HTTPS 流量，此时就必须把传输层改成 `ws`（WebSocket）或 `grpc`（基于 HTTP/2 的多路复用传输）。从纯速度角度看，套用 CDN 的 `ws`/`grpc` 节点因为多了一层边缘中转与封装，延迟通常会高于直连/专线的 `tcp + reality`，但胜在链路弹性强、不易受单点波动影响。

### 3. 对手机电量与低功耗路由器的 CPU 影响

在桌面高性能电脑上，Trojan、VLESS 与 Hysteria2 的 CPU 占用几乎可以忽略不计。但在手机端（Android / iOS）和百元级家用硬路由器上，协议开销的差距就会体现出来：VLESS（尤其是开启硬件 AES 加速配合精简流控）和 Trojan 在稳定带宽下非常省电；而 Hysteria2 在高丢包环境下为了维持高速率，会以较高的频率发送 UDP 数据包并进行用户态 QUIC 协议栈计算与重传校验，持续满速下载大文件时，手机机身发热与电量消耗通常会略高于 TCP 类协议。因此，移动设备日常刷网页、看文字和轻度使用，优先选 Trojan 或 VLESS 更省电；遇到弱网急救再切 Hysteria2，是最兼顾续航与速度的折中做法。

---

## 六、日常选节点与排查兼容问题的实用建议

1. **优质专线优先选 Trojan 或 VLESS，弱网公网优先试 Hysteria2**：如果你的订阅本身提供低丢包的 BGP 中转或 IEPL/IPLC 专线，选择 Trojan 或 VLESS（Reality）通常最省心、最稳健，几乎不会撞上运营商 UDP 限速；如果遇到普通海外直连节点在晚高峰慢如蜗牛，或者出差使用酒店、机场、高铁等高丢包公共 Wi-Fi 时，切换到 Hysteria2 往往能立竿见影地挽救网速。
2. **订阅导入提示不支持新协议？先升级内核**：如果服务商新上线了 VLESS Reality 或 Hysteria2 节点，而你的旧版客户端无法导入或显示节点列表为空，绝大多数情况是因为仍在使用早已停止维护的老内核。迁移至基于最新 Mihomo 内核的 [Clash Verge Rev Windows 客户端](/clients/clash-verge-rev-windows/) 或其他现代客户端即可彻底解决。需要注意的是，部分旧版移动端客户端虽然支持基础 VLESS，但可能尚未兼容最新的 Reality 指纹参数或 Hysteria2 端口跳跃字段，升级到最新正式版通常能一键排除这类兼容问题。
3. **节点延迟正常却打不开网页时，检查 UDP 与 DNS 配合**：某些校园网或企业网会彻底封锁外部 UDP 443 端口，导致 Hysteria2 虽然配置正确却无法建连，甚至客户端测速出现假延迟或直接超时。此时应果断切回 TCP 类的 Trojan 或 VLESS 节点，并配合 [节点延迟低但打不开网页排查指南](/troubleshooting/low-ping-no-web/) 与 [DNS、Fake-IP 与网络解析基础](/configuration/dns-fake-ip-basics/) 完成排查。同时，如果需要在 [TUN 模式](/configuration/system-proxy-tun-global/) 下稳定使用海外语音会议，务必确认所选节点既支持 `udp: true`，又没有遭到本地路由器或防火墙拦截。
4. **不要把「延迟最低」当作唯一评判标准**：在客户端里点击一键测速时，Hysteria2 因为省去了 TCP 三次握手，常常在单次探测延迟上显得比 Trojan 和 VLESS 更低；但如果你所在的宽带对持续 UDP 流量存在限速策略，实际看高清视频或拉取大仓库时，Hysteria2 的吞吐反而可能被压得很低。最科学的方法是在晚高峰实际拉取一段测试文件或连续浏览十几个网页，结合真实体感来定主力协议，而不只盯着列表里的毫秒数字。
5. **结合节点倍率与套餐周期理性评估**：不同协议节点有时会对应不同的流量计费倍率，记得在 [Clash 流量倍率与实际可用流量计算](/nodes/traffic-multiplier-calc/) 中核算真实使用成本，也可以前往 [节点技术专区](/nodes/)、[网络配置专区](/configuration/)、[套餐横向对比](/plans/) 和 [实用工具中心](/tools/) 了解更多实用指南。
