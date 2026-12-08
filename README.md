# 三大营养素记录（macro-tracker）

一个只在手机上记录「今天吃了多少碳水 / 蛋白质 / 脂肪」的 App。
纯本地存储、不需要账号、离线可用，中文界面，简洁浅色。

技术栈：Expo (React Native) + TypeScript。
本机没有 Android SDK，所以安装包走 EAS 云构建（见下文）。

## 功能

| 页面 | 内容 |
| --- | --- |
| 今日 | 日期切换（可翻看前几天）、已摄入热量、碳水/蛋白/脂肪三条进度（已吃 / 目标 / 还能吃）、按早餐/午餐/晚餐/加餐分组的记录列表 |
| 记录（底部中间的 ＋） | 添加一条：食物名 + 餐次 + 三大营养素克数，实时显示折算热量 |
| 统计 | 近 7 / 30 天柱状图（可切碳水/蛋白/脂肪、含目标虚线）、平均值、达标天数 |
| 设置 | 每日三大营养素目标、热量目标自动折算、导出 JSON 备份、清空数据 |

其它细节：

- 热量不需要手填，按 `碳水×4 + 蛋白质×4 + 脂肪×9` 自动算。
- 点击任意一条记录可编辑 / 删除（删除按钮在弹窗右上角）。
- 每条记录的「＋」可以只给某一餐添加。
- 数据存在手机本地（AsyncStorage），卸载 App 会一并删除，重要数据记得导出备份。

## 在手机上预览（不打包）

1. 手机装 **Expo Go**（Google Play 搜 Expo Go；国内应用商店可能没有，可从 https://expo.dev/go 下载 apk）。
2. 电脑上进入项目目录：

   ```bash
   cd macro-tracker
   npm install
   npx expo start
   ```

3. 手机和电脑连**同一个 Wi-Fi**，用 Expo Go 里的扫码器扫终端里的二维码。
4. 如果不在同一网络，用隧道模式：`npx expo start --tunnel`（会先装 `@expo/ngrok`，稍慢）。

> 本项目 `.npmrc` 里配置了国内镜像（npmmirror），装依赖会快很多；如果换网络环境想用官方源，删掉 `.npmrc` 即可。

## 打包成能装的 apk

本机没有 Android SDK / Java，所以用 Expo 的云构建（免费额度够用）：

```bash
cd macro-tracker
npm install -g eas-cli
eas login                  # 没有账号就去 https://expo.dev 注册，免费
eas build -p android --profile preview
```

- 构建完成后终端和网页控制台都会给一个 apk 下载链接，手机浏览器打开下载，安装时允许「安装未知来源应用」。
- 免费版可能要排队几分钟到几十分钟。
- 想上架 Google Play 时用 `eas build -p android --profile production`（产物是 aab）。
- `eas.json` 已经配好：`preview` 出 apk，`production` 出 aab。

## 在浏览器里先看效果

```bash
cd macro-tracker
npx expo start --web
```

（项目已包含 `react-dom` / `react-native-web`，所以 web 预览可直接跑。手机上仍是原生 App。）

## 项目结构

```
macro-tracker/
├── App.tsx                    # 根组件：数据加载、Tab 切换、增删改
├── index.ts                   # 入口
├── app.json                   # App 名称、包名 com.macrotracker.app
├── eas.json                   # 云构建配置（apk / aab）
├── src/
│   ├── types.ts               # Entry / Goals / MEALS / 默认目标
│   ├── theme.ts               # 配色、圆角、阴影
│   ├── date.ts                # 本地时区的日期工具（YYYY-MM-DD）
│   ├── nutrition.ts           # 热量换算、汇总、格式化
│   ├── storage.ts             # AsyncStorage 读写 + 坏数据清洗
│   ├── components/
│   │   ├── Card.tsx           # 白卡片
│   │   ├── MacroBar.tsx       # 营养素进度条
│   │   ├── Segmented.tsx      # 分段选择器
│   │   ├── EntryEditor.tsx    # 添加/编辑弹窗
│   │   ├── TabBar.tsx         # 底部导航
│   │   └── Icon.tsx           # 纯 View 画的图标（不依赖图标库）
│   └── screens/
│       ├── TodayScreen.tsx    # 今日
│       ├── StatsScreen.tsx    # 统计
│       └── SettingsScreen.tsx # 设置
└── screenshots/               # 界面截图
```

## 数据格式

本地 AsyncStorage 两个键：

- `macro.entries.v1`：记录数组

  ```json
  { "id": "1699999999999-ab12cd", "date": "2026-12-08", "meal": "lunch",
    "name": "鸡胸肉", "carbs": 0, "protein": 31, "fat": 3.6, "createdAt": 1699999999999 }
  ```

  餐次取值：`breakfast` / `lunch` / `dinner` / `snack`。

- `macro.goals.v1`：每日目标 `{ "carbs": 250, "protein": 120, "fat": 60 }`

设置页的「导出备份」会把这些内容拼成 JSON 通过系统分享发出（可存到文件、发微信等）。

## 想改哪里

- **默认目标**：`src/types.ts` 里的 `DEFAULT_GOALS`
- **配色 / 深浅**：`src/theme.ts`
- **热量公式**：`src/nutrition.ts` 的 `kcalOf`
- **达标判定规则**：`src/screens/StatsScreen.tsx` 里 `summary` 的过滤条件（目前是「当天该营养素总量 ≥ 目标值」）
