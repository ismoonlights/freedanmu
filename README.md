# 弹记 - B站风格弹幕插件

[![GitHub stars](https://img.shields.io/github/stars/ismoonlights/freedanmu)](https://github.com/ismoonlights/freedanmu)
[![GitHub license](https://img.shields.io/github/license/ismoonlights/freedanmu)](https://github.com/ismoonlights/freedanmu/blob/main/LICENSE)
[![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-blue)](https://chrome.google.com/webstore)

一个浏览器扩展，让你在任何网页上发送B站风格的弹幕，支持保存和重现。

## ✨ 功能特性

- 🎯 **B站风格弹幕** - 复现经典的弹幕体验
- 🎨 **多种弹幕类型** - 滚动弹幕 + 顶部弹幕
- 🌈 **丰富颜色** - 8种预设颜色 + 随机选择
- 💾 **持久化保存** - 弹幕自动保存，下次访问时重现
- 🚀 **智能管理** - 自动轨道分配，防止重叠
- 🎛️ **悬停控制** - 鼠标悬停暂停弹幕
- 📱 **响应式设计** - 适配不同屏幕尺寸
- 🔧 **跨平台兼容** - 支持Chrome、Edge、Firefox等

## 🚀 安装使用

### 方法一：从源码构建
1. 克隆项目
```bash
git clone https://github.com/ismoonlights/freedanmu.git
cd freedanmu
```

2. 加载到浏览器
- **Chrome/Edge**: 访问 `chrome://extensions/` 或 `edge://extensions/`
- **Firefox**: 访问 `about:addons`

3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择 `dist` 文件夹

### 方法二：下载发布版本
访问 [Releases](https://github.com/ismoonlights/freedanmu/releases) 下载最新版本。

## 🎮 使用指南

1. **安装扩展**后，访问任何网页
2. **底部输入框**会自动出现
3. **输入弹幕内容**，选择类型和颜色
4. **点击发送**或按回车键
5. **弹幕会自动保存**，刷新页面后重现

### 快捷操作
- **测试弹幕**: 点击蓝色"测试弹幕"按钮
- **清除弹幕**: 点击红色"清除弹幕"按钮
- **悬停暂停**: 鼠标移到弹幕上暂停
- **颜色选择**: 8种颜色 + 随机选项
- **弹幕类型**: 滚动弹幕 / 顶部弹幕

## 🛠️ 开发说明

### 项目结构
```
freedanmu/
├── dist/           # 构建输出（核心文件）
│   ├── manifest.json   # 扩展配置
│   ├── content.js      # 主要逻辑
│   ├── styles.css      # 弹幕样式
│   └── popup.html      # 扩展弹出页
├── src/            # 源码目录（可扩展）
├── README.md       # 项目说明
├── LICENSE         # 开源协议
└── .gitignore      # Git忽略文件
```

### 技术栈
- **Manifest V3** - 现代Chrome扩展标准
- **Vanilla JS** - 原生JavaScript，无框架依赖
- **CSS3** - 现代化样式，支持动画
- **Chrome Storage API** - 数据持久化

### 核心配置
```javascript
// 主要配置参数
const DANMU_SPEED = 150;        // 弹幕速度（像素/秒）
const DANMU_TRACK_HEIGHT = 40;  // 轨道高度
const DANMU_COLORS = [         // 预设颜色
  '#ffffff', '#ff0000', '#ff6600', '#ffcc00',
  '#00ff00', '#00ccff', '#0000ff', '#9933ff'
];
```

### 本地开发
```bash
# 修改代码后，文件直接在dist目录生效
# 在浏览器扩展管理页面点击"重新加载"即可看到更改

# 如果需要构建工具，可以添加：
npm install
npm run build
```

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发流程
1. Fork 本项目
2. 创建特性分支: `git checkout -b feature/AmazingFeature`
3. 提交更改: `git commit -m 'Add some AmazingFeature'`
4. 推送分支: `git push origin feature/AmazingFeature`
5. 提交 Pull Request

### 代码规范
- 使用ES6+语法
- 添加必要的注释
- 保持代码简洁可读
- 测试各种浏览器兼容性

## 📄 开源协议

本项目采用 MIT License 开源协议 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- 灵感来源于 B站弹幕系统
- 感谢所有贡献者的支持
- 特别感谢开源社区的技术支持

## 📞 联系方式

- 项目主页: https://github.com/ismoonlights/freedanmu
- 问题反馈: [Issues](https://github.com/ismoonlights/freedanmu/issues)
- 功能建议: [Discussions](https://github.com/ismoonlights/freedanmu/discussions)

## 📊 统计信息

![GitHub Stats](https://github-readme-stats.vercel.app/api/pin/?username=ismoonlights&repo=freedanmu&theme=default)

---

⭐ 如果这个项目对你有帮助，请给它一个星标！

🎉 让网页充满弹幕的乐趣！