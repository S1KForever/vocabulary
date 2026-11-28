# Vocabulary

Vite 靜態單字學習前端，使用 repository 內的 `dataset/data/data.json` 與 `dataset/images`。學習進度與每日目標目前只保存於瀏覽器 LocalStorage。

## 資料來源

本專案使用 [Vocabulary Flashcard Dataset](https://github.com/dnizfor/vocabulary-flashcard-dataset) 的單字、翻譯與插圖資料。原始 dataset 以 MIT License 發布，詳細內容與注意事項請參閱其 repository。

## 本機開發

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

Build 時會把 dataset 複製到 `dist/dataset`，因此 production 不依賴本機檔案系統，也能由瀏覽器以 `/dataset/data/data.json` 和 `/dataset/images/...` 讀取。圖片路徑沿用 JSON 的相對路徑，並保留檔名字母大小寫。

## Vercel / GitHub 部署

1. 將此 repository push 到 GitHub。
2. 在 Vercel 選擇 **Add New Project**，Import 該 GitHub repository。
3. Framework Preset 選 **Vite**；Install Command 使用 `npm install`，Build Command 使用 `npm run build`，Output Directory 使用 `dist`。
4. Deploy。之後每次 push 到連接的分支，Vercel 會自動建立 deployment。

本專案不需要 `vercel.json`、Backend Server、Serverless Functions 或環境變數。未來若加入 Supabase，可再透過 Vercel Project Settings 設定 `VITE_` 開頭的公開前端環境變數。


#測試執行程式碼
#python -m http.server 8080 --bind 0.0.0.0