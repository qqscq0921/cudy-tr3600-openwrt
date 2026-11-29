# Cudy TR3600 v1：可审计的 OpenWrt 25.12 构建

面向 **Cudy TR3600 v1**（`MT7987B + MT7990 Wi-Fi 7`）的纯净自编译 OpenWrt `25.12` 固件。该固件通过 GitHub Actions 直接基于官方 `openwrt/openwrt` 编译，仅包含少量可审计的补丁。

## 已包含的硬件修复

1. **开发板支持（`PR #24596` + `PR #25860`）**：
   - 512 MiB DDR4 内存、MT7987 内置 2.5G PHY 驱动、`fan_3p3v` GPIO6 稳压器，以及 PWM 通道 0 风扇控制。
   - 正确的红色（`GPIO46`）/ 白色（`GPIO48`）状态 LED 和 MAC 地址布局。
   - `SUPPORTED_DEVICES += R126`（兼容 Cudy 官方过渡固件）。
   - `MT7990E` 的 `wifi_devices.json` 条目及 `uboot-envtools`。
2. **2.5G WAN 端口 EEE 修复（`PR #25996`）**：
   - 为 `phy1`（RTL8221B）标记 `eee-broken-100tx` / `eee-broken-1000t`，消除 Linux 6.12 中 1G WAN 链路约 41% 的丢包。
3. **Wi-Fi 7（`mt76` / `mt7996`）稳定性补丁**：
   - `901-mt7996-sta-rec-before-vow.patch`：修复执行 `wifi down; wifi up` 后客户端无法重新关联、必须重启的问题。
   - `902-mt7996-guard-pcie-recovery.patch` + `pci=noaer`：防止在 L1 SER 恢复前 PCIe 链路断开时发生内核崩溃。
4. **散热和网络默认设置**：
   - 静音待机风扇曲线（`68 / 78 / 88 °C`，PWM `50% / 78% / 100%`，`5 °C` 回差）。
   - 默认 LAN IP 为 `192.168.10.1`，LuCI 使用中文界面，启用 `fq + BBR`；默认关闭硬件/软件流量分载，使 `nftables` 和透明代理能够检查 100% 的数据包。
5. **完整版预装代理图形界面**：
   - **Nikki**（`mihomo-meta` + `luci-app-nikki` + 中文界面 + Metacubexd/Yacd 面板）。
6. **风扇控制页面**：
   - **智能风扇**（`luci-app-tr3600-fan`，支持自动温控和手动档位控制）。
7. **完整版预装 Tailscale**：
   - 包含 `tailscale` 服务及 `luci-app-tailscale-community` LuCI 管理页面。
8. **USB 有线网卡支持**：
   - 包含 Realtek RTL8152/8153/8156、ASIX AX88172 与 AX88179/178A、AQC111、Microchip LAN78xx、SMSC LAN75xx/95xx，以及 CDC Ethernet/NCM 和 RNDIS 驱动。
9. **USB 存储支持**：
   - 两种镜像均内置 USB Mass Storage 和 UAS 驱动，以及 ext4、exFAT、NTFS、FAT/VFAT 文件系统支持。
   - 包含自动挂载组件和 LuCI 挂载点管理页面；插入 U 盘后可在 LuCI 中配置挂载目录。

## 镜像版本

- **标准版（`standard`）**：包含 TR3600 硬件支持、中文 LuCI、HTTPS、`ttyd` 终端、风扇控制、USB 有线网卡与 USB 存储驱动、ext4/exFAT/NTFS/FAT/VFAT 文件系统、LuCI 挂载点管理页面，以及 `curl`、`htop`、`tcpdump`、`ethtool`、`lm-sensors` 等诊断工具；不包含 Nikki、代理内核组件和 Tailscale。
- **完整版（`full`）**：包含标准版全部内容，额外加入 Nikki、`mihomo-meta`、透明代理所需内核组件、Tailscale 及其 LuCI 管理页面。

标准版和完整版都会同时构建各自匹配的可选扩展 `.apk` 软件源（OpenWrt 25.12 使用 APK 包管理器），但不会将这些可选扩展打入标准版镜像。该源包含 Nikki、OpenClash、Tailscale、WireGuard、SQM、Samba、USB 蜂窝网络、客户端流量统计和限速、Wake-on-LAN、DDNS、Watchcat、UPnP 和 mwan3 等常用扩展。固件内已在 `/etc/apk/repositories.d/tr3600-extensionfeeds.list` 中按本次 OpenWrt 提交和镜像版本配置专属源；运行 `apk update` 后即可用 `apk add <包名>` 按需安装。软件源保存在 `gh-pages` 分支并保留最近 5 次构建，超过后最旧的固件将无法再从源中安装扩展，届时请升级到新版固件。Nikki 和 OpenClash 均管理透明代理、DNS 与防火墙规则，应二选一安装和启用。

## 刷写步骤

1. 从 Cudy 下载中心下载官方过渡固件（`Develop_files_for_TR3600.zip`），并在原厂管理界面（`192.168.10.1`）中刷入。
2. 重启后，访问 `http://192.168.1.1`，依次打开“系统”→“备份 / 刷写固件”，从 Releases 上传所需版本的 `*-cudy_tr3600-v1-squashfs-sysupgrade-standard.bin` 或 `*-cudy_tr3600-v1-squashfs-sysupgrade-full.bin`（**取消勾选“保留配置”**）。
3. 再次重启后，访问 `http://192.168.10.1`（用户名为 `root`，初始密码为空；请立即设置密码）。
