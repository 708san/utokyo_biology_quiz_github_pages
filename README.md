# 東大生物 一問一答 Webアプリ

東京大学大学院理学系研究科・生物科学専攻の受験対策用、ランダム一問一答アプリです。  
検証・修正済みの150問を収録し、条件依存の知識や研究上の未確定部分を画面上で明示します。

## データの状態

- 全問題：150問
- 確立：117問
- 条件依存：32問
- 未確定部分あり：1問
- 条件依存ID：14, 17, 24, 35, 40, 47, 52, 53, 57, 66, 71, 72, 79, 82, 89, 92, 98, 101, 113, 115, 122, 125, 126, 127, 130, 134, 135, 136, 137, 148, 149, 150
- 未確定部分ありID：112

各問題には次のフィールドがあります。

```json
{
  "id": 1,
  "category": "分子生物学",
  "priority": false,
  "question": "...",
  "answer": "...",
  "note": "...",
  "certainty": "確立 | 条件依存 | 未確定部分あり",
  "uncertainty_note": "条件や未確定点の説明"
}
```

## GitHubへアップロードする方法

### GitHubのWeb画面から行う場合

1. このZIPを展開する
2. `DATA_JSONOUTPUT` リポジトリを開く
3. `Add file` → `Upload files`
4. 展開後のフォルダの**中身をすべて**アップロードする  
   `.github/workflows/pages.yml`も必要です
5. `Commit changes`を押す
6. リポジトリの `Settings` → `Pages` を開く
7. `Build and deployment` の `Source` を **GitHub Actions** にする
8. `Actions`タブでデプロイ完了を確認する

公開URLは通常、次の形式です。

```text
https://708san.github.io/DATA_JSONOUTPUT/
```

### Gitコマンドを使う場合

```bash
git clone https://github.com/708san/DATA_JSONOUTPUT.git
cd DATA_JSONOUTPUT
# このプロジェクトの中身をリポジトリ直下へコピー
git add .
git commit -m "Deploy corrected biology quiz"
git push origin main
```

## ファイル構成

```text
.
├── index.html
├── styles.css
├── app.js
├── .nojekyll
├── data/
│   ├── questions.json          # 編集用の正本
│   ├── questions.js            # ブラウザ表示用。同じ内容
│   └── questions.schema.json   # データ形式
├── audit/
│   └── verification_report.md
└── .github/
    └── workflows/
        └── pages.yml
```

## 問題を編集したとき

`data/questions.json`を修正した場合、`data/questions.js`も同じ内容へ更新してください。  
次のPythonコードで再生成できます。

```python
import json
from pathlib import Path

p = Path("data/questions.json")
data = json.loads(p.read_text(encoding="utf-8"))
Path("data/questions.js").write_text(
    "window.QUESTIONS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)
```

## ローカル確認

`index.html`の直接表示でも動作する構成ですが、実際の公開環境に近い確認はローカルサーバーを使用します。

```bash
python3 -m http.server 8000
```

その後、ブラウザで `http://localhost:8000/` を開いてください。
