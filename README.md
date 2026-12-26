# LMK04828 Register Tool

[在线使用与配置教程](https://yancheng-wen.github.io/projects/tics-pro.html#converter) · [English guide](https://yancheng-wen.github.io/en/projects/tics-pro.html#converter)

在浏览器本机将 TICS Pro 的 LMK04828 写入表转换成 Verilog、HEX 或 CSV。下载仓库并双击 index.html 即可离线使用，无需安装依赖。独立开发，未包含 TI 软件。

## 输入

拖入 TXT / HEX 或粘贴文本，每行一个 24 位写入字，支持十进制 R 编号、可选 (INIT)、0x 前缀、空行、# 和 // 行尾注释。示例仅说明格式。

    R0 (INIT)  0x000090
    R0         0x000010
    010018

最高三位必须为零。拒绝不匹配的 R 编号、读命令及非注释控制行。注释不执行，特殊等待与同步脉冲需按板卡要求另外实现。保留重复地址及顺序，不做寄存器合法性或频率校验。

## 默认下载 lmk04828_ctrl.v

一个文件包含 lmk04828_ctrl 与 spi_lmk04828。无需 VIO、ILA、额外 HEX 或启动脉冲。使用 Vivado FPGA 寄存器初值。将文件加入 Design Sources，在顶层例化如下。避免同时加入旧版同名模块。

```verilog
lmk04828_ctrl u_lmk (
    .sys_clk   (clk_100m),
    .sys_rst   (1'b0),
    .lmk_reset (lmk_reset),
    .lmk_sync  (lmk_sync),
    .lmk_csn   (lmk_csn),
    .lmk_sclk  (lmk_sclk),
    .lmk_sdio  (lmk_sdio),
    .wr_over   (configured)
);
```

- clk_100m 来自独立稳定时钟。sys_rst 同步高有效，接低上电自启，再次复位后从头写入。
- 默认 RESET_CYCLES 和 WAIT_CYCLES 均为 1000000。100 MHz 时高有效复位保持 10 ms，释放后再等 10 ms。GAP_CYCLES 默认 1000，即 10 µs 加状态切换开销。SCLK = sys_clk / (2 × HALF_CYCLES)，默认 5 MHz。所有周期参数必须是正整数。
- lmk_csn、lmk_sclk、lmk_reset 和 lmk_sync 为输出，lmk_sdio 为顶层 inout，片选无效时高阻。按原理图约束管脚、电平和时钟。若 SYNC 或 RESET/GPO 已复用为输出或另有驱动，勿连接相应输出。默认 SYNC_LEVEL 为低。
- wr_over 表示最后一帧写完，保持到复位。无 SPI 回读、锁定检测或动态 SYSREF 请求。TXT 不包含引脚动作，特殊上电、校准等待、CLKin 选择和同步序列需按原理图与数据手册核对。

## 其他输出

- lmk_rom.v 和 lmk_case.v 二选一，分别提供 initial 初始化数组与组合 case 两种 Verilog 写法。index 从零开始，word 为 24 位组合输出，valid 仅表示索引在范围内。状态机须在最后一项完成后停止，并在启动 SPI 前锁存数据。ROM 实现要求目标综合工具支持 initial 存储器初始化。
- profile.hex 每行六个十六进制字符，供 $readmemh 读取。
- registers.csv 按索引列出地址、数据与完整命令。

[示波器工程样例](https://github.com/yancheng-wen/fpga-interface-labs/blob/main/05-lmk04828/sim/profile.hex)含 131 个写入字，仅用于复现原板配置。不要用它替代其他板的设计表。[TI 数据手册](https://www.ti.com/lit/ds/symlink/lmk04828.pdf) §9.5.1 给出了推荐顺序。

## Tests

Run `node test.js` or `node test.js path/to/HexRegisterValues.txt` with Node.js 18+. The optional regression input should use the original uppercase TI export format. All conversion runs locally. No tracking or uploads.

MIT · Yancheng_Wen
