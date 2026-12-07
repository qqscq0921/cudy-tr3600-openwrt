# Cudy TR3600 v1 · OpenWrt 25.12 自编译固件

面向 **Cudy TR3600 v1**（`MT7987B` + `MT7990` Wi-Fi 7，512 MiB DDR4，2.5G WAN）的 OpenWrt `25.12` 固件。

由 GitHub Actions 直接基于官方 `openwrt/openwrt`（`openwrt-25.12` 分支）编译，仅叠加少量**可审计**的补丁与覆盖文件，不使用第三方魔改源码树。

**目录**：[特性](#特性) · [镜像版本](#镜像版本) · [刷写步骤](#刷写步骤) · [默认设置](#默认设置) · [风扇控制](#风扇控制) · [安装扩展](#安装扩展apk-软件源) · [硬件修复](#硬件修复详情) · [USB 支持](#支持的-usb-设备) · [自行构建](#自行构建) · [仓库结构](#仓库结构) · [第三方组件](#第三方组件)

## 特性

- **完整硬件支持**：设备树、2.5G PHY、风扇、LED、MAC 布局、`MT7990E` Wi-Fi 7。
- **稳定性修复**：2.5G WAN EEE 丢包修复、`mt7996` 重连与 PCIe 恢复崩溃修复。
- **开箱即用**：中文 LuCI + Argon 主题、HTTPS、`ttyd` 终端、风扇控制、`BBR + fq`。
- **USB 扩展**：USB 有线网卡、USB 存储（含 `block-mount`）开箱可用。
- **按需扩展**：每次构建同步发布匹配的 `.apk` 软件源，`apk add` 即可安装 Nikki、OpenClash、WireGuard、Samba 等。
- **两种镜像**：`standard`（精简）与 `full`（内置 Nikki + Tailscale）。

## 镜像版本

固件文件名以 `-standard.bin` / `-full.bin` 结尾，按需选择。

| 项目 | 标准版 `standard` | 完整版 `full` |
|------|:----------------:|:------------:|
| TR3600 硬件支持、LuCI（中文 / Argon）、HTTPS、`ttyd` | ✅ | ✅ |
| 风扇控制（`luci-app-tr3600-fan`） | ✅ | ✅ |
| USB 有线网卡驱动 | ✅ | ✅ |
| USB 存储 + ext4 / exFAT / NTFS / FAT + `block-mount` | ✅ | ✅ |
| `curl`、`htop`、`tcpdump`、`ethtool`、`lm-sensors`、`nano`、`sftp-server` | ✅ | ✅ |
| `dnsmasq-full` | ✅ | ✅ |
| Nikki（`mihomo-meta` + `luci-app-nikki`）及透明代理内核组件（`tun`、`nft-tproxy`、`nft-socket`、`inet-diag`、`ip-full`） | ❌ 可选安装 | ✅ |
| Tailscale + `luci-app-tailscale-community` | ❌ 可选安装 | ✅ |

## 刷写步骤

1. 从 Cudy 下载中心下载官方过渡固件（`Develop_files_for_TR3600.zip`），在原厂管理界面（`192.168.10.1`）刷入。
2. 重启后访问 `http://192.168.1.1`，进入“系统”→“备份 / 刷写固件”，上传 [Releases](../../releases) 中对应的 `*-cudy_tr3600-v1-squashfs-sysupgrade-standard.bin` 或 `*-full.bin`，**取消勾选“保留配置”**。
3. 再次重启后访问 `http://192.168.10.1`，用户名 `root`，初始密码为空，**请立即设置密码**。

> 每个 Release 同时附带 `SHA256SUMS-<版本>.txt` 与 `.manifest` 软件清单，刷写前建议校验。

## 默认设置

首次启动由 `files/etc/uci-defaults/99-tr3600-defaults` 与 `files/etc/sysctl.d/99-tr3600-tuning.conf` 写入：

| 项目 | 默认值 |
|------|--------|
| LAN IP | `192.168.10.1` |
| 界面语言 / 主题 | 简体中文 / Argon |
| 时区 | `Asia/Shanghai`（`CST-8`） |
| 拥塞控制 / 队列 | `BBR` + `fq` |
| 缓冲区与连接跟踪 | `rmem_max` / `wmem_max` 16 MiB，`netdev_max_backlog` 2048，`nf_conntrack_max` 65536 |
| 流量分载 | 软件 / 硬件 flow offloading **均关闭**，使 `nftables` 与透明代理检查 100% 的数据包 |
| 风扇 | 自动温控（`auto`） |

## Tailscale 首次配置

固件不预置 Tailscale 的网络与防火墙配置，刷机后需要按以下步骤配置（`full` 镜像内置，`standard` 需先安装 `tailscale` 与 `luci-app-tailscale-community`）：

1. **防止覆盖系统 DNS**：Tailscale 默认 `--accept-dns=true`，会改写 `/etc/resolv.conf`。登录后在 LuCI 的 Tailscale 页面勾选“禁用 MagicDNS”并保存，或在 SSH 执行：
   ```sh
   tailscale set --accept-dns=false
   ```
   该选项保存在 `/etc/tailscale/tailscaled.state` 中，刷机会被清除；`/etc/config/tailscale` 里的 `disable_magic_dns` 仅用于页面显示，不会自动生效。
2. **配置接口与防火墙**（子网路由必需）：在 Tailscale 页面点击“Auto Configure Firewall”按钮，会自动创建 `tailscale` 接口与防火墙区域、lan ↔ tailscale 双向转发，并启用 IP 动态伪装与 MSS 钳制，无需手动配置。
3. **子网路由**：在 Tailscale 页面填写通告路由（如 `192.168.10.0/24`），并到 Tailscale 管理后台批准该路由。
4. **重启 Tailscale**：以上配置完成后执行 `/etc/init.d/tailscale restart`，否则子网路由可能不通。

## 风扇控制

`luci-app-tr3600-fan` 在“系统 → 风扇控制”提供卡片式仪表盘：实时温度 / 转速 / PWM 与 RPM、模式切换、转速滑块、曲线图，点击即时生效。转速按 **5% 一档**（0–100%，共 21 档）。

### 模式

| 模式 | 说明 | 执行方 |
|------|------|--------|
| 自动 | 温度 → 转速：`45 → 45%`、`52 → 55%`、`58 → 65%`、`64 → 80%`、`70 → 90%`、`76 → 100%`，回差 `3 °C` | 内核（设备树曲线） |
| 静音 | `62 → 40%`、`70 → 50%`、`78 → 65%`、`85 → 80%`、`90 → 90%`、`95 → 100%`，回差 `4 °C` | 守护进程 |
| 自定义 | 2–12 个曲线点：温度 30–99 °C（严格递增）→ 转速 5%–100%（5% 步进，不得下降），回差 1–10 °C；页面实时预览，保存后持久化 | 守护进程 |
| 手动 | 固定转速，0–100%，5% 步进 | 守护进程 |

**过热保护**（静音 / 自定义 / 手动）：SoC ≥100 °C 强制全速，≥110 °C 自动恢复为自动模式。

### 命令行与配置

- 守护进程 `tr3600-fan` 由 `procd` 管理（崩溃自动重启），配置文件为 `/etc/config/tr3600-fan`。
- 命令：

  ```sh
  tr3600-fan get
  tr3600-fan set auto
  tr3600-fan set quiet
  tr3600-fan set manual <转速%>
  tr3600-fan set custom <回差> <温度:转速%> ...   # 2–12 个点
  ```

### 注意

- 自动模式的曲线写在设备树里，修改需重新构建固件；其余模式无需刷机。
- 过低的占空比可能无法让风扇起转，请观察实际效果。

## 安装扩展（APK 软件源）

OpenWrt 25.12 使用 `apk` 包管理器。两种镜像构建时都会生成与固件**严格匹配**的扩展软件源，但标准版不会把这些扩展打入镜像。

固件内已通过 `/etc/apk/repositories.d/tr3600-extensionfeeds.list` 指向本次构建专属的源（按 OpenWrt 提交与镜像版本区分）：

```sh
apk update
apk add luci-app-nikki      # 示例
```

| 类别 | 软件包 |
|------|--------|
| 代理 / VPN | Nikki、OpenClash、Tailscale、WireGuard（`luci-proto-wireguard`） |
| 网络优化 | SQM（`cake` + `ifb`）、mwan3、UPnP、DDNS（`luci-app-ddns` / `luci-app-ddns-go`）、Watchcat |
| 文件共享 / 磁盘 | Samba4、DiskMan（`luci-app-diskman`，磁盘分区、格式化与 SMART） |
| 移动网络 | USB 串口 / `option`、QMI、MBIM（`uqmi`、`umbim`、`luci-proto-qmi/mbim`） |
| 监控 / 工具 | `luci-app-statistics`、`nlbwmon`、`nft-qos`、Wake-on-LAN |

注意事项：

- 软件源托管在 `gh-pages` 分支，**仅保留最近 5 次构建**。较旧固件的专属源被清理后将无法再安装扩展，请升级到新版固件。
- Nikki 与 OpenClash 都会接管透明代理、DNS 与防火墙规则，**请二选一**安装和启用。
- OpenClash 依赖 `dnsmasq-full`，因此固件默认已用其替换 `dnsmasq`。

## 硬件修复详情

1. **开发板支持（`PR #24596` + `PR #25860`）**
   - 512 MiB DDR4、MT7987 内置 2.5G PHY 驱动、`fan_3p3v`（GPIO6）稳压器、PWM 通道 0 风扇控制。
   - 红色（`GPIO46`）/ 白色（`GPIO48`）状态 LED 与 MAC 地址布局。
   - `SUPPORTED_DEVICES += R126`，兼容 Cudy 官方过渡固件。
   - `wifi_devices.json` 中加入 `MT7990E`，并提供 `uboot-envtools` 支持。
2. **2.5G WAN 端口 EEE 修复（`PR #25996`）**
   - 为 `phy1`（RTL8221B）标记 `eee-broken-100tx` / `eee-broken-1000t`，消除 Linux 6.12 下 1G WAN 链路约 41% 的丢包。
3. **Wi-Fi 7（`mt76` / `mt7996`）稳定性补丁**
   - `901-mt7996-sta-rec-before-vow.patch`：修复 `wifi down; wifi up` 后客户端无法重新关联、必须重启的问题。
   - `902-mt7996-guard-pcie-recovery.patch` + `pci=noaer`：避免 L1 SER 恢复前 PCIe 链路断开导致内核崩溃。
4. **LuCI 多频段发射功率列表**
   - `scripts/apply_luci_patches.sh` 修补 `luci-mod-network` 的 `wireless.js`，修复多频段无线设备的发射功率选项。

## 支持的 USB 设备

- **有线网卡**：Realtek RTL8152/8153/8156、ASIX AX88172 与 AX88179/178A、Aquantia AQC111、Microchip LAN78xx、SMSC LAN75xx/95xx，以及 CDC Ethernet / NCM 与 RNDIS。
- **存储**：USB Mass Storage + UAS；ext4、exFAT、NTFS（`ntfs3`）、FAT/VFAT；`block-mount` 可按分区 UUID 配置自动挂载。

## 自行构建

推送到 `main` 或手动触发 `workflow_dispatch` 即可构建，流程（`.github/workflows/build.yml`）：

1. 克隆 `openwrt-25.12`，并引入 Nikki feed、OpenClash、`luci-theme-argon`、`ddns-go` 与 DiskMan。
2. 运行 `scripts/apply_patches.sh`：安装 DTS、注册设备、应用 `mt76` 补丁、安装风扇包、设置默认 LAN IP、复制 `files/` 覆盖文件。
3. 更新并安装 feeds 后运行 `scripts/apply_luci_patches.sh`（LuCI 文件来自 luci feed，必须在 feeds 安装之后修改）。
4. 使用 `config/tr3600.config`（标准版）或 `config/tr3600-full.config`（完整版）生成 `.config`，并校验关键选项，缺失即失败。
5. 编译固件，生成 `SHA256SUMS`，并发布 GitHub Release（标签形如 `tr3600-25.12-YYYYMMDD-HHMM`）。Release 说明取自 `RELEASE_NOTES.md`，**每次改动都需更新其中的“本次更新”**。
6. 将 `.apk` 软件源发布到 GitHub Pages（`gh-pages` 分支，保留最近 5 次）。

本地验证补丁可在已克隆的 OpenWrt 目录上运行（LuCI 补丁需先执行 `feeds update -a && feeds install -a`）：

```sh
bash scripts/apply_patches.sh /path/to/openwrt
bash scripts/apply_luci_patches.sh /path/to/openwrt
```

## 仓库结构

| 路径 | 说明 |
|------|------|
| `.github/workflows/build.yml` | 构建、发布 Release 与 APK 软件源 |
| `config/tr3600.config` / `config/tr3600-full.config` | 标准版 / 完整版 OpenWrt 配置 |
| `dts/mt7987b-cudy-tr3600-v1.dts` | TR3600 v1 设备树（含风扇自动曲线） |
| `patches/mt76/` | `mt7996` 稳定性补丁（`901`、`902`） |
| `scripts/apply_patches.sh` | 补丁与覆盖文件应用脚本（feeds 安装前） |
| `scripts/apply_luci_patches.sh` | LuCI 补丁脚本（feeds 安装后） |
| `files/` | 固件覆盖文件（首次启动默认设置、`sysctl` 调优） |
| `packages/luci-app-tr3600-fan/` | 风扇控制 LuCI 应用与守护进程 |
| `RELEASE_NOTES.md` | 每次构建的更新内容，发布 Release 时作为说明 |

## 第三方组件

构建时引入：[Nikki](https://github.com/nikkinikki-org/OpenWrt-nikki)、[OpenClash](https://github.com/vernesong/OpenClash)（仅 `luci-app-openclash`）、[luci-theme-argon](https://github.com/jerrykuku/luci-theme-argon)、[luci-app-ddns-go](https://github.com/sirpdboy/luci-app-ddns-go)（含 `ddns-go`）、[luci-app-diskman](https://github.com/lisaac/luci-app-diskman)。其余均来自官方 OpenWrt 源码与 feeds。
