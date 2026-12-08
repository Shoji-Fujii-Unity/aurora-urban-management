# Aurora Urban Management

**対応言語 / Supported languages / 支持语言：日本語・English・中文**

`index.html` 1ファイルだけで動く、リアルタイム都市経営シミュレーション。ビルドやサーバは不要です。Bootstrap Icons を jsDelivr から読み込みます（ゲーム本体はオフラインでも遊べます）。
A real-time city-management simulation that runs from a single `index.html` — no build step or server. Bootstrap Icons is loaded from jsDelivr; the game itself remains playable offline.
只需一个 `index.html` 即可运行的实时城市经营模拟——无需构建或服务器。Bootstrap Icons 从 jsDelivr 加载；游戏本身仍可离线游玩。

---

## 目次 / Contents / 目录

- [日本語](#日本語)
- [English](#english)
- [中文](#中文)
- [共通データ / Shared data / 通用数据](#共通データ--shared-data--通用数据)（ステージ表・建物表・数式・セーブ形式・開発ツール）

---

## 日本語

### 起動

1. `index.html` をダブルクリック（またはブラウザにドラッグ）。タイトル画面で **ゲームスタート** → ステージを選びます。
   - 対応ブラウザ: Chrome / Edge / Firefox / Safari の最新〜準最新。スマートフォンでも同じファイルで遊べます。
   - 外部アイコンの読み込みにはネット接続が必要ですが、ゲームはオフラインでも動作します。ファイルをスマホに送って開く場合は localStorage が使える必要があります。

### 対応言語

- タイトル画面の **日本語 / English / 中文** ボタン、またはゲーム中の **🌐** ボタン（ja → en → zh の順で巡回）で即時切り替わります。
- 切り替え内容は UI 全般に及びます：メニュー、ステージ名、遊び方、トースト通知、ランダムイベント名、建物名と説明、結果画面。
- 選んだ言語は端末に保存され、次回起動時に復元されます。`<html lang>` も追従します。

### 操作方法

| 操作 | 内容 |
|---|---|
| 下（横画面では右）のパネルで建物を選ぶ | 選んだ建物の説明が縦画面ではパネル上に表示 |
| マップをタップ／ドラッグ | 連続して建設（塗るように置けます） |
| 建物をタップ | 詳細パネル。ここから手動アップグレードも可能 |
| 💣 取り壊し | 1マス 20 で撤去 |
| ⏸ / 1× / 2× / 4× | 一時停止と速度変更（1日 ≈ 20秒） |
| − / ＋ | 税率 0〜25% を1%ずつ調整 |
| 💾 保存 / ↺ やり直し / ? 遊び方 | 手動保存・同じステージの最初からの再開・ヘルプ |
| ‹ | ステージ一覧へ戻る（進捗は自動保存） |
| 🔊 / 🔇 | サウンド全体 On/Off（効果音・BGM ともに Web Audio で合成、音声ファイルは無し） |
| 🎵 / 🔇 | BGM のみ On/Off（時間帯・天候・街の発展度に応じて変化するアンビエントBGM） |

PC キーボード: **Space** 一時停止、**1 / 2 / 4** 速度、**S** 保存、**M** BGM 切替。
一時停止中も、建設・撤去などの操作による数値バーの変化はすぐに反映されます。
タイトル画面にセーブがある場合は **ロード** が表示され、再開するステージを選べます。

### 画面レイアウト（縦でも横でも遊べます）

- **縦長画面**: 上から HUD・数値バー・マップ・操作パネル・税率という縦積み構成（幅は480pxに収まり、スマホの縦画面を想定）。
- **横長画面**: マップが画面の残り高さ全体を使い、HUD・数値バーは上に横へ伸び、パレット・速度・税率・保存系は **右カラム** にまとまります。パレットは4列で表示されます。
- 横向きのとき地図は90度回転して描かれ、画面に合わせてタイルサイズが調整されます。建物・絵文字・数値は常に upright のままです。
- **縦に持っているときは地図は回転しません**。PC やタブレットなど背の高い画面でも回転せず、レイアウトだけ左右に分かれます。
- 画面の高さに応じて3段階（標準 / ≤380px / ≤330px）でボタン高さとフォントを自動調整。ノッチ（セーフエリア）も左右分考慮。画面回転・ウィンドウリサイズは ResizeObserver と orientationchange で追従します。

### 仕組み

- マップは **24×32 = 768マス**。川・湖・岩場は建設できないが、道路の距離計算は通過できます。旧15×20マップのセーブも位置を保って引き継ぎます。
- 建物は **14種類**（住宅・道路・商業・工業・公園・発電所・病院・警察署・リサイクル・学校・消防署・太陽光発電・浄水場・スタジアム）。
- **道路が生命線**: 建物は道路から **2マス以内** でだけフル機能。遠くなると収容人口と雇用が **半分**（×0.5）になり、幸福度も下がります。数値バーの 🛣 が道路カバー率。
- **雇用**: 人口の約45%に相当する雇用がないと幸福度が下がり、人口成長も鈍ります。
- **電力**: 供給不足になると成長がほぼ止まり（×0.25）、幸福度 −15。
- **汚染**: 工業・発電所が増やし、公園・リサイクル・緑が下げます。汚染は幸福度を直接削ります。
- **自動アップグレード**: 需要があるとレベル1〜5へ自動でアップグレード（費用あり）。建物をタップすれば手動でもアップグレードできます。レベルで収容・雇用は×L、維持費は 1+0.5×(L−1) 倍。
- **ランダムイベント**: 毎日約38%の確率で、2〜4日続く効果が発生します（好景気・電力危機・嵐・市民デモ・国庫補助金・環境キャンペーン・ストライキ・ベビーブーム）。
- **車**はあなたが敷いた道路ネットワーク上を実際に走ります。

### 勝ち・星・負け

- **勝利**: 指定日数以内に目標人口へ到達。
- **星**: 残り日数が制限の40%以上で ★3、18%以上で ★2、それ以上 ★1。フィニッシュ時の資金が初期資金の50%を超えると ★+1（上限★3）。
- **次のステージ**: ★1以上で解放。全14ステージ、満点で **★42**。
- **敗北**: 資金が **−150** を下回る、または期限内に人口到達できず時間切れ。

### セーブデータ

- このゲーム専用の `localStorage` キー **`aurora_urban_management_v2`** に保存（言語・サウンド設定・各ステージの星・プレイ中の進行）。旧版の `aurora_skyline_v1` がある場合は初回に引き継ぎます。
- 自動保存：1日経過ごと／ステージを退出時。手動保存：💾 ボタンまたは **S** キー。
- タイトル画面の **ロード** から、保存済みのステージを選んで再開できます。
- クリアまたはやり直すと、そのステージの進行データは消えて星だけが残ります。
- セーブデータが一部破損している場合、読み込める進行だけを残して修復し、通知を表示します。
- リセットしたい場合: ブラウザの開発者ツールで `localStorage.removeItem("aurora_urban_management_v2")`。

---

## English

### Launch

Double-click `index.html` (or drag it into a browser). Press **START GAME** and pick a stage. No build or server is needed. Bootstrap Icons loads from jsDelivr; the game remains playable offline without the decorative icon. Works in current Chrome / Edge / Firefox / Safari, and on phones (needs a browser where `localStorage` works).

### Languages

Three UI languages ship in the file: **日本語 / English / 中文**.
- Switch on the title screen, or with the **🌐** button in game (cycles ja → en → zh).
- Everything is translated: menus, stage names, the how-to-play text, toasts, random-event names, building names and descriptions, result screens.
- Your choice is remembered on the device and restored next time; `<html lang>` follows too.

### Controls

| Input | What it does |
|---|---|
| Pick a building in the panel (below in portrait, right sideways) | Its description is shown above the panel in portrait |
| Tap / drag on the map | Build continuously, like painting |
| Tap a building | Info panel; upgrade it manually from there |
| 💣 Bulldoze | Remove a cell for 20 |
| ⏸ / 1× / 2× / 4× | Pause and speed (1 day ≈ 20 s) |
| − / ＋ | Tax rate, 0–25%, one point at a time |
| 💾 / ↺ / ? | Save, restart stage, help |
| ‹ | Back to the stage list (progress is auto-saved) |
| 🔊 / 🔇 | Master sound on/off (both SFX and BGM are synthesised with Web Audio, no audio files) |
| 🎵 / 🔇 | BGM on/off (adaptive ambient soundtrack reacting to time of day, weather, and city growth) |

Keyboard on a PC: **Space** pause, **1 / 2 / 4** speed, **S** save, **M** toggle BGM.
While paused, the stat bar still reflects actions such as building or bulldozing immediately.
When saves are available, choose **LOAD** on the title screen and select a stage to resume.

### Screen layout (portrait and landscape)

- **Portrait**: stacked HUD → stats → map → build panel → tax bar, capped at 480 px wide.
- **Landscape**: the map keeps the whole remaining height, the HUD and stat bar stretch across the top, and the palette, speed, tax and save controls move into a **right column** (four palette columns).
- Sideways, the map is drawn a quarter turn and tile size adapts to the screen; icons, buildings and numbers always stay upright.
- **A phone held upright never rotates the map.** Tall screens (PC, tablet) also keep the map the right way up and only split the layout into two columns.
- Three size tiers (default / ≤380 px / ≤330 px high) shrink buttons and fonts on short screens; notch safe-areas are respected; rotation and window resizes are caught with a ResizeObserver plus `orientationchange`.

### How the city works

- The map is **24 × 32 = 768 cells**. Rivers, lakes and rocks block building but roads still measure distance through them. Existing 15 × 20 save files are migrated with their tile positions preserved.
- There are **14 building types**, including schools, fire stations, solar farms, waterworks and stadiums.
- **Roads are the backbone**: a building only works at full strength within **2 tiles of a road**; farther away its capacity and jobs are **halved** and happiness drops. The 🛣 figure in the stat bar is your road coverage.
- **Jobs**: without roughly 45% of the population employed, happiness and growth suffer.
- **Power**: short power cuts growth to ×0.25 and costs 15 happiness.
- **Smog**: factories and power plants emit it; parks and recyclers clean it; it eats happiness directly.
- **Auto-upgrade**: demand raises buildings from level 1 to 5 (paid); you can also upgrade by tapping a building. Capacity and jobs scale ×L, upkeep ×(1+0.5·(L−1)).
- **Random events**: about 38% chance each day, lasting 2–4 days — Economic boom, Power crisis, Storm, Protests, Government grant, Green campaign, Strike, Baby boom.
- **Cars** actually drive along the road network you lay down.

### Winning, stars, losing

- **Win**: reach the population target within the day limit.
- **Stars**: ≥40% of the days left = ★3, ≥18% = ★2, otherwise ★1; finishing with more than half your starting funds adds ★ (max ★3).
- **Unlock**: ★1 or better opens the next stage. 14 stages, **★42** total.
- **Lose**: funds fall below **−150**, or the time limit runs out.

### Save data

Stored under this game's dedicated `localStorage` key **`aurora_urban_management_v2`** (language, sound, stars per stage, stage-in-progress). An existing `aurora_skyline_v1` save is imported on first launch. Invalid save fields are repaired while valid progress is retained. Autosaved every day and when you leave a stage; 💾 or **S** saves by hand. Use **LOAD** on the title screen to choose a saved stage to resume. Clearing or restarting a stage drops its progress and keeps the stars. To reset: `localStorage.removeItem("aurora_urban_management_v2")` in the browser console.

---

## 中文

### 启动

双击 `index.html`（或拖入浏览器），在标题画面点**开始游戏**，选关即可。无需构建或服务器。Bootstrap Icons 从 jsDelivr 加载；离线时游戏仍可运行，只是装饰图标无法显示。支持较新的 Chrome / Edge / Firefox / Safari，手机用同一个文件也能玩（需要浏览器允许 `localStorage`）。

### 语言

游戏内置三种界面语言：**日本語 / English / 中文**。
- 标题画面上有语言按钮；游戏中点 **🌐** 按 ja → en → zh 顺序切换。
- 覆盖全部内容：菜单、关卡名、玩法说明、提示气泡、随机事件名称、建筑名称与说明、结算界面。
- 选择的语言会保存在本机，下次自动恢复；`<html lang>` 同步更新。

### 操作

| 操作 | 说明 |
|---|---|
| 在面板中选择建筑（竖屏在下方，横屏在右侧） | 竖屏时面板上方显示该建筑说明 |
| 点击或拖动地图 | 像画笔一样连续建造 |
| 点击已有建筑 | 打开详情面板，可手动升级 |
| 💣 拆除 | 每格花费 20 |
| ⏸ / 1× / 2× / 4× | 暂停与变速（1 天约 20 秒） |
| − / ＋ | 税率 0–25%，每次 1 个百分点 |
| 💾 / ↺ / ? | 保存 / 重开本关 / 玩法说明 |
| ‹ | 返回关卡列表（进度自动保存） |
| 🔊 / 🔇 | 总声音开关（音效与 BGM 均由 Web Audio 实时合成，无音频文件） |
| 🎵 / 🔇 | BGM 开关（随昼夜、天气与城市发展动态变化的氛围背景音乐） |

电脑键盘：**空格** 暂停，**1 / 2 / 4** 调速，**S** 保存，**M** 切换 BGM。
暂停时，建造或拆除等操作造成的数值栏变化仍会立即显示。
标题画面有存档时会显示**读取存档**按钮，可选择要继续的关卡。

### 画面布局（竖屏与横屏都可玩）

- **竖屏**：自上而下 HUD → 数值栏 → 地图 → 建造面板 → 税率栏，整体宽度上限 480px。
- **横屏**：地图独占剩余全部高度，HUD 与数值栏横向展开，建造面板、速度、税率、存档等**排在右侧一列**（面板为 4 列）。
- 横屏时地图会旋转 90°，地块大小会根据屏幕自动调整；建筑、图标与数字始终正向显示。
- **手机竖着拿时地图不会旋转。** 电脑、平板等较高的屏幕也不旋转，只是分成左右两栏。
- 按屏幕高度分三档（默认 / ≤380px / ≤330px）自动缩小按钮与字号；已处理刘海安全区；用 ResizeObserver 与 `orientationchange` 跟随旋转和窗口缩放。

### 城市机制

- 地图为 **24×32 = 768 格**。河流、湖泊、岩石不能建造，但道路距离计算可以穿过。旧版15×20存档会保留地块位置并迁移。
- 共 **14 种建筑**，新增学校、消防局、太阳能电站、净水厂与体育场。
- **道路是关键**：建筑只有在距道路 **2 格以内** 才完全发挥作用，更远则容量与岗位**减半**并降低幸福度。数值栏的 🛣 是道路覆盖率。
- **岗位**：需覆盖约 45% 的人口，否则幸福度与增长下降。
- **电力**：供电不足时增长降到 ×0.25，幸福度 −15。
- **污染**：工厂与电厂排放，公园与回收站削减，直接压低幸福度。
- **自动升级**：需求旺盛时自动升到 1–5 级（需付费），也可点击建筑手动升级。容量与岗位 ×L，维护费 ×(1+0.5·(L−1))。
- **随机事件**：每天约 38% 概率触发，持续 2–4 天（经济繁荣、电力危机、暴风雨、市民示威、政府补助、环保运动、罢工、婴儿潮）。
- **汽车**会沿你铺设的路网实际行驶。

### 胜负与星级

- **胜利**：在限定天数内达到目标人口。
- **星级**：剩余天数 ≥40% 得 ★3，≥18% 得 ★2，否则 ★1；结束时资金超过初始资金一半可额外 +1 星（上限 ★3）。
- **解锁**：获得 ★1 及以上即解锁下一关。共 14 关，满分 **★42**。
- **失败**：资金低于 **−150**，或到时未达标。

### 存档

保存在本游戏专用的 `localStorage` 键 **`aurora_urban_management_v2`**（语言、声音、各关星级、进行中的关卡）。首次启动时会导入旧版 `aurora_skyline_v1` 存档；部分存档损坏时会修复无效字段并保留可读取的进度。每天及离开关卡时自动保存；💾 或 **S** 手动保存。标题画面可通过**读取存档**选择并恢复已保存的关卡。通关或重开会清除该关进度、保留星级。重置：在浏览器控制台执行 `localStorage.removeItem("aurora_urban_management_v2")`。

---

## 共通データ / Shared data / 通用数据

### ステージ一覧 / Stages / 关卡表

全14ステージ・24×32マップ。/ 14 stages, 24×32 map. / 共 14 关，24×32 地图。

| # | 日本語 | English | 中文 | 人口 / Pop / 人口 | 日数 / Days / 天数 | 初期資金 / Funds / 初始资金 | 地形 / Terrain / 地形 |
|---|---|---|---|---|---|---|---|
| 1 | はじまりの緑地 | Greenfield | 绿地初生 | 250 | 18 | 3,000 | 平坦 / open land / 平原 |
| 2 | 川辺の町 | Riverside | 河畔小镇 | 450 | 20 | 4,000 | 縦に蛇行する川1本 / 1 meandering river / 1条纵向弯曲河流 |
| 3 | 双子湖 | Twin Lakes | 双子湖 | 650 | 22 | 5,000 | 湖×2 / 2 lakes / 2个湖 |
| 4 | 工業谷 | Industry Valley | 工业谷 | 860 | 24 | 6,500 | 岩場16群 / 16 rock patches / 16处岩石 |
| 5 | 港町 | Harbor Town | 港口城 | 1,100 | 26 | 7,000 | 横に蛇行する川＋湖 / lateral river + lake / 横向河流＋湖 |
| 6 | 尾根の街 | Ridgeline | 山脊都市 | 1,280 | 26 | 8,500 | 斜めの岩帯 / diagonal rock ridge / 斜向岩带 |
| 7 | 三角洲 | The Delta | 三角洲 | 1,600 | 28 | 9,000 | 川×2 / 2 rivers / 2条河流 |
| 8 | 島の連なり | Island Chain | 列岛 | 1,900 | 30 | 10,000 | 湖×4 / 4 lakes / 4个湖 |
| 9 | ケニョン | Canyon | 峡谷 | 2,100 | 30 | 11,000 | 峡谷 / canyon / 峡谷 |
| 10 | スモッグ盆地 | Smog Basin | 烟雾盆地 | 2,450 | 32 | 11,000 | 川＋岩12群＋横河 / river + 12 rock patches + lateral river / 河流＋12处岩石＋横向河 |
| 11 | 群島 | Archipelago | 群岛 | 2,700 | 34 | 12,000 | 湖×3 / 3 lakes / 3个湖 |
| 12 | 大都市平原 | Metro Flats | 大都市平原 | 2,860 | 34 | 13,000 | 岩8群＋横河 / 8 rock patches + lateral river / 8处岩石＋横向河 |
| 13 | 大都会 | Megapolis | 特大都市 | 3,050 | 36 | 13,500 | 川＋横河 / river + lateral river / 河流＋横向河 |
| 14 | オーロラの都 | Aurora Capital | 极光之都 | 3,500 | 36 | 14,000 | 川＋湖×2＋岩6群 / river + 2 lakes + 6 rock patches / 河流＋2个湖＋6处岩石 |

※ 地形の並びはステージ番号で決まります（乱数シード固定）。ブロックマスの比率が35%を超える場合は自動で緩和されます。

### 建物 / Buildings / 建筑

数値はレベル1の基準値。/ Figures are level-1 values. / 以下为 1 级基准值。

| アイコン | 日本語 | English | 中文 | 建設費 / Cost | 維持費 / Upkeep | 収容 / Capacity | 雇用 / Jobs | 電力 / Power | 汚染 / Smog | 幸福 / Happiness |
|---|---|---|---|---|---|---|---|---|---|---|
| 🛣 | 道路 | Road | 道路 | 20 | 1 | — | — | 0 | 0 | 0 |
| 🏠 | 住宅 | Housing | 住宅 | 120 | 2 | 22 | — | −2 | 0 | 0 |
| 🏬 | 商業 | Shop | 商店 | 180 | 3 | — | 33 | −3 | +1 | +1 |
| 🏭 | 工業 | Factory | 工厂 | 240 | 5 | — | 66 | −5 | +4 | −2 |
| 🌳 | 公園 | Park | 公园 | 100 | 2 | — | — | 0 | −4 | +3 |
| ⚡ | 発電所 | Power | 电厂 | 360 | 9 | — | — | +60 | +5 | −3 |
| 🏥 | 病院 | Hospital | 医院 | 300 | 11 | — | — | −2 | 0 | +4 |
| 🚓 | 警察署 | Police | 警察局 | 240 | 9 | — | — | −2 | 0 | +3 |
| ♻️ | リサイクル | Recycler | 回收站 | 320 | 8 | — | — | −5 | −14 | +1 |
| 🏫 | 学校 | School | 学校 | 280 | 7 | — | 28 | −3 | 0 | 0 |
| 🚒 | 消防署 | Fire Station | 消防局 | 260 | 8 | — | 22 | −3 | −1 | 0 |
| ☀️ | 太陽光発電 | Solar Farm | 太阳能电站 | 430 | 12 | — | — | +90 | 0 | 0 |
| 💧 | 浄水場 | Waterworks | 净水厂 | 380 | 11 | — | 18 | −5 | −8 | 0 |
| 🏟️ | スタジアム | Stadium | 体育场 | 600 | 16 | — | 100 | −12 | +1 | 0 |
| 💣 | 取り壊し | Bulldoze | 拆除 | 20 | — | — | — | — | — | — |

レベルによる変化（L = 1〜5）: 収容・雇用 ×L / 消費電力（マイナス）×L / 発電量（プラス）は一定 / 維持費 ×(1+0.5·(L−1)) / 汚染 ×(1+0.6·(L−1)) / アップグレード費用 = round(建設費 × 0.7 × L)。

### 数式 / Formulas / 公式

```text
1日 = 20秒（1× 時）

収入/日 = (人口 × 0.30 + 雇用数 × 0.65) × 税率/10        （イベント係数を掛算）
支出/日 = 各建物の維持費の合計

幸福度 = 55 + min(30, 公園×3 + 病院×4 + 警察×3) + min(8, 商業数×0.5)
       − max(0, 税率−10) × 1.6 − 汚染 × 0.32
       − 15（電力不足） − max30（雇用不足） − max12（道路未接続割合）
       + 3（道路10マス以上かつ未接続ゼロ）              → 5〜100

人口成長/日 = 収容力 × 0.42 × (幸福/100)^1.4
            × (電力OK ? 1 : 0.25) × 雇用充足係数 × max(1 − 人口/収容力, 0.02)
雇用充足係数 = clamp(雇用数 / (人口 × 0.45), 0.1, 1)
幸福度 < 35 で人口は減少（−5%/日）

道路ペナルティ: 道路から距離3以上 → 収容力・雇用 × 0.5
```

### セーブ形式 / Save format / 存档结构

```text
localStorage key: aurora_urban_management_v2
{
  "lang": "ja",                       // "ja" | "en" | "zh"
  "sound": true,
  "bgm": true,
  "stars":    { "1": 3, "2": 2, ... }, // stage number -> stars (0 = locked/unplayed)
  "sessions": { "3": "<serialize>" }   // in-progress stage, cleared on win/restart
}

session payload: { s:stage, d:day, f:funds, p:pop, tx:tax,
                   g:"res#2,,road#1,...",  // 768 cells, "id#level", empty cell = ""
                   m:[{k,mu,d,fl,id}] }     // active event modifiers; expired events are omitted
```

### 開発・テスト / Development / 开发测试

```text
index.html        ゲーム本体（Bootstrap Icons を CDN から読み込み）
README.md         このドキュメント（日本語 / English / 中文）
dev/harness.mjs   Node の vm で DOM/Canvas/localStorage をスタブ化してゲームを読み込む
dev/check.cjs     必須文字列・タグ/CSS の括弧・異文字の検査（dev/ で実行すること）
dev/smoke.mjs     初期化・建設・道路・描画・縦横レイアウト・座標往復などのスモークテスト
dev/autoplay.mjs  14ステージを自動プレイしてバランスを確認
dev/fixkey.cjs    使い捨ての保守用スクリプト（実行すると index.html を書き換えます）
```

```bash
cd aurora-urban-management/dev
node check.cjs      # 構造チェック（相対パスなので dev/ で実行）
node smoke.mjs      # ALL SMOKE CHECKS PASSED
node autoplay.mjs   # 14ステージのバランス確認（勝敗・星はランダム要素で変動）
```

`harness.mjs` / `smoke.mjs` / `autoplay.mjs` は自分の場所から `../index.html` を探すので、どこから実行しても構いません。`check.cjs` だけ作業ディレクトリが dev/ である必要があります。Node.js 18+ 推奨。ゲーム自体は Node を必要としません。

### 注意事項 / Notes / 注意

- Bootstrap Icons 1.11.3 を jsDelivr CDN から読み込みます。アイコンが読み込めない場合もゲームは遊べます。効果音は Web Audio で合成し、街の描画は Canvas で行います。
- 自動化テストが検証するのはジオメトリ計算と DOM/CSS ルールまでです。実機ブラウザでの描画ピクセルは人の目で確認していません。
- 道路導入前の古いセーブデータでは道路カバー率が低く表示されることがあります（道路を敷けば回復します）。
- 無保証で提供します。ステージ収支の数字は自動テストの統計であり、実際のプレイ感は端末や操作によって異なります。
