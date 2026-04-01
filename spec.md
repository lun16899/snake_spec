# Snake Game 規格書（As-Is）

## 1. 文件目的

本文件描述目前專案實作之 Snake 遊戲行為（As-Is）。
內容以現有程式碼為準，不含未實作功能與理想化修正。

## 2. 適用範圍

- 專案檔案：`index.html`、`main.js`、`style.css`
- 執行環境：支援標準 DOM、CSS Grid 與 JavaScript `setInterval` 的現代瀏覽器
- 遊戲模式：單人、單局循環（開始→進行→結束→重新開始）

## 3. 名詞與定義

- **棋盤（Board）**：由 30×30 格（共 900 格）組成之遊戲區。
- **蛇（Snake）**：由多段座標構成的陣列，`snake[0]` 為蛇頭。
- **方向（direction / nextDirection）**：每個 tick 的移動向量，分量值僅為 `-1`、`0`、`1`。
- **食物（food）**：單一座標點，蛇頭進入該格後觸發得分。
- **Tick**：由 `setInterval` 觸發的一次遊戲更新週期。

## 4. 系統介面規格

### 4.1 畫面元素

系統需存在以下 DOM 元素：

- `#gameBoard`：遊戲棋盤容器。
- `#startBtn`：開始按鈕。
- `#pauseBtn`：暫停／繼續按鈕。
- `#score`：分數文字，格式為 `Score: <整數>`。

### 4.2 版面與視覺

- 棋盤固定尺寸為 600×600 像素。
- 棋盤採 CSS Grid，`grid-template-columns` 與 `grid-template-rows` 皆為 `repeat(30, 1fr)`。
- 每格節點具 `.cell` 類別。
- 蛇身格子以 `.snake` 呈現白色。
- 食物格子以 `.food` 呈現紅色。

## 5. 遊戲狀態模型

### 5.1 核心狀態變數

系統使用下列狀態：

- `snake`：蛇座標陣列。
- `direction`：目前移動方向。
- `nextDirection`：下一 tick 將採用方向。
- `food`：食物座標。
- `score`：分數。
- `speed`：tick 間隔（毫秒）。
- `gameInterval`：計時器識別值或 `null`。
- `isRunning`：是否為可更新狀態。

### 5.2 生命週期

1. **初始化（載入頁面）**
   - 執行 `initBoard()` 建立棋盤格子。
2. **開始（按下 Start）**
   - 重設全部狀態（蛇、方向、分數、速度、食物、執行旗標與計時器）。
3. **進行中**
   - 每個 tick 執行 `update()` 再 `draw()`。
4. **暫停**
   - 清除計時器，但 `isRunning` 維持 `true`。
5. **繼續**
   - 重新建立同速率計時器。
6. **結束（Game Over）**
   - 偵測自撞後清除計時器，`isRunning = false`，顯示 `alert('Game Over')`。

## 6. 功能需求（As-Is）

### 6.1 棋盤初始化

- 系統必須在 `#gameBoard` 內產生 900 個 `.cell` 節點。
- 每個 `.cell` 必須帶有 `data-x`、`data-y` 供座標映射。

### 6.2 開始遊戲

按下 `Start` 時，系統必須：

1. 清除既有計時器。
2. 重新初始化棋盤。
3. 將蛇重設為 `[{x:2,y:0},{x:1,y:0},{x:0,y:0}]`。
4. 將 `direction` 設為 `{x:1,y:0}`，`nextDirection` 同步該值。
5. 產生一個隨機食物座標。
6. 將分數設為 0，並更新 `#score` 文本。
7. 將速度設為 200ms。
8. 設定 `isRunning = true`。
9. 啟動 `setInterval(gameLoop, speed)`。

### 6.3 鍵盤方向控制

- 系統僅處理 `ArrowUp`、`ArrowDown`、`ArrowLeft`、`ArrowRight`。
- 方向更新寫入 `nextDirection`。
- 系統必須阻止「立即反向」：若新方向與目前 `direction` 向量相加為零，則忽略該次輸入。

### 6.4 主迴圈執行

- `gameLoop()` 在 `isRunning === false` 時必須直接返回，不進行更新與重繪。
- `isRunning === true` 時，執行順序必須為：
  1. `update()`
  2. `draw()`

### 6.5 移動與邊界

- 每次 `update()` 必須先以 `nextDirection` 覆寫 `direction`。
- 新蛇頭座標為「目前蛇頭 + direction」。
- 新蛇頭座標必須經 `wrapPosition()` 處理：
  - `x < 0` 轉為 `GRID_SIZE - 1`
  - `x >= GRID_SIZE` 轉為 `0`
  - `y < 0` 轉為 `GRID_SIZE - 1`
  - `y >= GRID_SIZE` 轉為 `0`

### 6.6 自撞判定與結束

- 系統必須以 `isCollision(newHead)` 判斷是否撞到蛇身。
- 發生碰撞時，必須：
  1. 清除計時器
  2. 設定 `isRunning = false`
  3. 顯示 `Game Over` 提示
  4. 結束本次更新

### 6.7 食物、得分與速度

- 當新蛇頭座標等於食物座標時，系統必須：
  1. 分數 `+1`
  2. 更新 `#score` 文本
  3. 重新生成食物座標
  4. 將速度更新為 `max(10, speed - 2)`
  5. 重建計時器以套用新速度
  6. 保留蛇尾（蛇長度 +1）
- 若未吃到食物，系統必須刪除蛇尾（長度不變）。

### 6.8 暫停／繼續

- 按下 `Pause` 時，若 `isRunning === false`，系統不執行任何動作。
- 若 `isRunning === true`：
  - `gameInterval` 存在時：清除計時器並設為 `null`（暫停）
  - `gameInterval` 不存在時：以目前 `speed` 建立新計時器（繼續）

### 6.9 重繪規則

- `draw()` 必須先清除所有 `.cell` 的 `snake`、`food` 樣式，再依序繪製食物與蛇。
- 座標到格子的查找方式為 `querySelector(.cell[data-x][data-y])`。

## 7. 非功能需求（As-Is）

- 實作型態：純前端，無後端依賴。
- 狀態保存：不提供本地儲存，重新整理頁面即重置。
- 回應特性：遊戲節奏由 `setInterval` 與 `speed` 控制，最小間隔 10ms。

## 8. 已知行為與限制（As-Is）

1. **開始前鍵盤事件風險**
   - 在尚未執行 `startGame()` 前，`direction` 尚未初始化；若收到方向鍵事件，現行判斷式可能存取未定義屬性而產生錯誤。

2. **食物可能生成在蛇身上**
   - `randomFood()` 未排除蛇身座標，因此食物可能與蛇重疊。

3. **自撞判定包含尾巴格**
   - 自撞檢查發生於 `snake.pop()` 前，移動到當前尾巴位置仍視為碰撞。

4. **棋盤大小雙源設定**
   - JavaScript 使用 `GRID_SIZE = 30`，CSS 使用 `repeat(30, 1fr)`；兩者需人工維持一致。

5. **暫停狀態無 UI 指示**
   - 介面未提供「目前為暫停/進行」的文字或按鈕文案切換。

## 9. 驗收對照（As-Is）

### 9.1 基本流程

- [ ] 首次載入可看到空棋盤與控制區。
- [ ] 點擊 `Start` 後蛇開始向右移動。
- [ ] 分數重設為 `Score: 0`。

### 9.2 控制與規則

- [ ] 方向鍵可改變方向。
- [ ] 立即反向輸入會被忽略。
- [ ] 蛇穿越邊界後從對側出現。

### 9.3 吃食物與速度

- [ ] 吃到食物時分數 +1。
- [ ] 每次吃到食物後速度提升（間隔遞減 2ms，最低 10ms）。
- [ ] 吃到食物當下蛇長度增加 1。

### 9.4 暫停與結束

- [ ] `Pause` 可暫停與恢復（進行中）。
- [ ] 自撞時顯示 `Game Over` 並停止更新。
- [ ] 結束後按 `Start` 可重開新局。

## 10. 版本資訊

- 文件版本：`1.0.0-as-is`
- 文件日期：`2026-04-01`
- 依據：專案目前程式碼實作
