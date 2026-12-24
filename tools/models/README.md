# 重新產生 3D 模型

1. 安裝：`pip install bpy numpy scipy scikit-image fast-simplification`；在暫存資料夾 `npm i @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 meshoptimizer sharp`，並把 `build-*.mjs` 複製過去執行。
2. 下載 CC0 素材到 `packs/`（網址見 `assets/v47/CREDITS.md`）。
3. 雕塑：`python3 heroes.py heads`、`python3 creatures.py raw`、`python3 vehicles.py raw`、`python3 buildings_blender.py raw/taiwan.glb taiwan.blend`
4. 打包：`node build-heroes.mjs packs heads <專案>/assets/v47`、`node build-packs.mjs packs raw <專案>/assets/v47 [只打包哪幾個]`

接線的程式：`assets/v47/hooks-source.js`（英文遊戲，改完跑 `tools/sync-models-v47.py`）、`assets/v47/lion-source.js`（小石獅，改完跑 `tools/sync-lion.py`）。
