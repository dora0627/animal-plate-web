// 產生純靜態展示版到 .output/public。網站不在網域根目錄時,把路徑放在後面:npm run build:static -- /animal-plate-web/
import { spawnSync } from 'node:child_process'
const base = `/${(process.argv[2] || '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
const r = spawnSync('npx nuxt generate', { stdio: 'inherit', shell: true, env: { ...process.env, DEMO: '1', NITRO_PRESET: 'github_pages', NUXT_APP_BASE_URL: base } })
process.exit(r.status ?? 1)
