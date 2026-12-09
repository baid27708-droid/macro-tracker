# 三大营养素记录（macro-tracker）

一个只在手机上记录「今天吃了多少碳水 / 蛋白质 / 脂肪」的 App。
**减脂日和增肌日分开设目标**，每天可切换；纯本地存储、不需要账号、离线可用，中文界面，简洁浅色。

技术栈：Expo (React Native) + TypeScript。
本机没有 Android SDK，所以安装包走 EAS 云构建（见下文）。

## 截图

| 今日（增肌日） | 添加记录 |
| --- | --- |
| ![今日][s1] | ![添加记录][s2] |
| **统计（按日型达标）** | **设置（两套目标）** |
| ![统计][s3] | ![设置][s4] |

[s1]: screenshots/01-today.png
[s2]: screenshots/02-editor.png
[s3]: screenshots/03-stats.png
[s4]: screenshots/04-settings.png


## 功能

| 页面 | 内容 |
| --- | --- |
| 今日 | 顶部分段切换**减脂日 / 增肌日**；日期可翻看；已摄入热量；碳水/蛋白/脂肪三条进度（已吃 / 当天目标 / 还能吃）；按早餐/午餐/晚餐/加餐分组的记录列表 |
| 记录（底部中间的 ＋） | 添加一条：食物名 + 餐次 + 三大营养素克数，实时显示折算热量 |
| 统计 | 近 7 / 30 天柱状图（切碳水/蛋白/脂肪），每根柱子上有**当天目标**刻度线，日期下方标「减 / 增」；「达标」按每天所选日型分别判断 |
| 设置 | 分别编辑减脂日、增肌日两套每日目标；「新的一天默认用」哪套；导出 JSON 备份；清空数据 |

其它细节：

- 热量不需要手填，按 `碳水×4 + 蛋白质×4 + 脂肪×9` 自动算，两套目标的热量目标自动折算。
- 每天用哪套目标会单独记住（今天选增肌日，明天默认回减脂日，互不影响）；改「新的一天默认用」即可调整默认。
- 点击任意一条记录可编辑 / 删除（删除按钮在弹窗右上角）。
- 每条记录所在餐次右侧的「＋」可以只给那一餐添加。
- 数据存在手机本地（AsyncStorage），卸载 App 会一并删除，重要数据记得导出备份。

## 直接安装（Android）

已经构建好的安装包在 [Releases](https://github.com/baid27708-droid/macro-tracker/releases/latest) 里：

1. 手机浏览器打开 Releases 页面，下载 `.apk` 文件（约 65MB）
2. 安装时允许「安装未知来源应用」
3. 打开即用，不需要 Expo Go、不需要电脑

> 每个 apk 对应一个源码版本；自己改代码后重新构建见下面的「打包成能装的 apk」。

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
├── App.tsx                    # 根组件：数据加载、Tab 切换、增删改、日型切换
├── index.ts                   # 入口
├── app.json                   # App 名称、包名 com.macrotracker.app
├── eas.json                   # 云构建配置（apk / aab）
├── src/
│   ├── types.ts               # Entry / Plans / Settings / PLANS / 默认目标
│   ├── theme.ts               # 配色、圆角、阴影
│   ├── date.ts                # 本地时区的日期工具（YYYY-MM-DD）
│   ├── nutrition.ts           # 热量换算、汇总、格式化
│   ├── storage.ts             # AsyncStorage 读写 + 坏数据清洗 + 旧数据迁移
│   ├── components/
│   │   ├── Card.tsx           # 白卡片
│   │   ├── MacroBar.tsx       # 营养素进度条
│   │   ├── Segmented.tsx      # 分段选择器
│   │   ├── EntryEditor.tsx    # 添加/编辑弹窗
│   │   ├── TabBar.tsx         # 底部导航
│   │   └── Icon.tsx           # 纯 View 画的图标（不依赖图标库）
│   └── screens/
│       ├── TodayScreen.tsx    # 今日（含日型切换）
│       ├── StatsScreen.tsx    # 统计（按日型达标）
│       └── SettingsScreen.tsx # 设置（两套目标）
└── screenshots/               # 界面截图
```

## 数据格式

本地 AsyncStorage 三个键：

- `macro.entries.v1`：记录数组

  ```json
  { "id": "1699999999999-ab12cd", "date": "2026-12-08", "meal": "lunch",
    "name": "鸡胸肉", "carbs": 0, "protein": 31, "fat": 3.6, "createdAt": 1699999999999 }
  ```

  餐次取值：`breakfast` / `lunch` / `dinner` / `snack`。

- `macro.settings.v2`：两套目标 + 默认日型

  ```json
  {
    "plans": {
      "cut":  { "carbs": 150, "protein": 140, "fat": 45 },
      "bulk": { "carbs": 300, "protein": 150, "fat": 60 }
    },
    "defaultPlan": "cut"
  }
  ```

- `macro.daytypes.v1`：哪天用了哪套目标，没记录的日期回落到 `defaultPlan`

  ```json
  { "2026-12-08": "bulk" }
  ```

> 旧版本（只有一套 `macro.goals.v1`）第一次启动会自动迁移：旧目标当减脂日，增肌日按热量上调估算，之后可在设置里改。

设置页的「导出备份」会把这些内容拼成 JSON 通过系统分享发出（可存到文件、发微信等）。

## 想改哪里

- **两套目标的默认值**：`src/types.ts` 里的 `DEFAULT_SETTINGS`
- **日型名称 / 数量**（比如想加「休息日」）：`src/types.ts` 的 `PlanKey`、`PLANS`、`Plans`，以及 `storage.ts` 里的解析
- **配色 / 深浅**：`src/theme.ts`
- **热量公式**：`src/nutrition.ts` 的 `kcalOf`
- **达标判定规则**：`src/screens/StatsScreen.tsx` 里的 `summary`（目前是「当天该营养素总量 ≥ 当天日型的目标值」）
