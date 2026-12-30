# 動物通報平台（網頁版）

看到受傷、流浪、走失或外來種動物，拍張照、標個位置就能通報。這是 2023 年畢業專題 Android App [animals_plate4.2](https://github.com/dora0627/animals_plate4.2) 的網頁重做版。

## 功能

- 地圖：通報與 48 個收容所、動保單位，可以篩選、定位、導航
- 通報：拍照或選照片、選種類與狀況、定位或移動地圖標位置
- 處理進度：待處理 → 處理中 → 已完成，由管理員更新
- 帳號：註冊、登入、忘記密碼

## 開始用

需要 Node 22.13 以上，不用另外裝資料庫（SQLite，Node 內建）。

```bash
npm install
npm run dev            # http://localhost:3000
npm run seed-demo      # 選用：放 7 筆示範通報（先打開一次首頁再跑）
npm run make-admin -- 你的Email    # 先在網站註冊，再設成管理員
```

## 純靜態展示版

不需要伺服器和資料庫，可以放在任何靜態空間：

```bash
npm run build:static                       # 網站在網域根目錄
npm run build:static -- animal-plate-web   # 網站在 /animal-plate-web/ 底下（GitHub Pages）
npx serve .output/public                   # 在自己電腦上看（要用上面第一種）
```

- 畫面跟完整版共用，只有後端換成 [app/utils/demo-api.ts](app/utils/demo-api.ts)：通報和照片存在訪客自己的瀏覽器，不會共用，也不會送到任何地方
- 沒有帳號密碼，改成選「一般民眾」或「管理員」試用
- 發布到 GitHub Pages：Settings → Pages 把 Source 設成 GitHub Actions，再到 Actions 執行「發布展示版」。免費方案只有公開的 repo 能用 Pages，而且發布的網頁任何人都看得到

## 測試

```bash
npm run build && npm test    # API 測試會啟動建置好的網站，沒有先 build 會跳過
```

## 部署

`npm run build` 之後執行 `npm start`。環境變數見 [.env.example](.env.example)，正式環境至少要設：

- `APP_URL`：`https://` 開頭的網址。信件連結與安全 cookie 都靠它
- `DATA_DIR`：資料庫和照片的位置，**一定要是不會被清掉的磁碟**（Railway 要掛 Volume）
- `RESEND_API_KEY`、`EMAIL_FROM`：沒設的話重設密碼信不會寄出
- `TRUST_PROXY=1`：前面有 Railway、Cloudflare、nginx 時

只能跑一個執行個體：資料庫是檔案，次數限制存在記憶體。

## 安全與隱私

- 密碼用 scrypt 加鹽雜湊；登入與重設密碼的 token 在資料庫裡只存雜湊
- 照片上傳後重新編碼，去掉 GPS 與手機資訊
- 通報的位置、照片、暱稱是公開的；Email 不公開

## 資料來源

- 收容所：整理自 2023 年的專題，沒有逐一重新查證。4 筆原本的地址錯誤或不完整，先留白只用座標導航（[shared/utils/shelters.ts](shared/utils/shelters.ts)）
- 底圖：© OpenStreetMap contributors。公用圖磚伺服器不適合大流量，人多時要換成付費圖磚
- 標題字型：jf open 粉圓（Huninn），SIL OFL 授權

## Logo

`brand/` 有原稿、增強版與重畫的各種款式。`python3 scripts/build-logo.py` 重新產生，要換網站用的款式就改檔案最後兩行。
