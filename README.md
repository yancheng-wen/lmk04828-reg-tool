# LMK04828 Register Tool

[在线使用与配置教程](https://yancheng-wen.github.io/projects/tics-pro.html#converter) · [English guide](https://yancheng-wen.github.io/en/projects/tics-pro.html#converter)

在浏览器本机将 TICS Pro 的 LMK04828 写入表转换成 Verilog、HEX 或 CSV。下载仓库并双击 index.html 即可离线使用，无需安装依赖。独立开发，未包含 TI 软件。

## 输入

拖入 TXT / HEX 或粘贴文本，每行一个 24 位写入字，支持十进制 R 编号、可选 (INIT)、0x 前缀、空行、# 和 // 行尾注释。示例仅说明格式。

    R0 (INIT)  0x000090
    R0         0x000010
    010018

最高三位必须为零。拒绝不匹配的 R 编号、读命令及非注释控制行。注释不执行，等待、引脚复位与同步脉冲必须另外实现。保留重复地址及顺序，不做寄存器合法性或频率校验。

## 输出

- lmk_rom.v 和 lmk_case.v 二选一，分别提供 initial 初始化数组与组合 case 两种 Verilog 写法。index 从零开始，word 为 24 位组合输出，valid 仅表示索引在范围内。状态机须在最后一项完成后停止，并在启动 SPI 前锁存数据。ROM 实现要求目标综合工具支持 initial 存储器初始化。
- profile.hex 每行六个十六进制字符，供 $readmemh 读取。
- registers.csv 按索引列出地址、数据与完整命令。

[示波器工程样例](https://github.com/yancheng-wen/fpga-interface-labs/blob/main/05-lmk04828/sim/profile.hex)含 131 个写入字，仅用于复现原板配置。不要用它替代其他板的设计表。[TI 数据手册](https://www.ti.com/lit/ds/symlink/lmk04828.pdf) §9.5.1 给出了推荐顺序。

## Tests

Run `node test.js` or `node test.js path/to/HexRegisterValues.txt` with Node.js 18+. The optional regression input should use the original uppercase TI export format. All conversion runs locally. No tracking or uploads.

MIT · Yancheng_Wen
