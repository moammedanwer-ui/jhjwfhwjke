import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

const moduleMainScriptForBuild = {
  name: 'module-main-script-for-build',
  apply: 'build',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const classicScript = '<script src="./main.js"></script>'
      if (!html.includes(classicScript)) {
        throw new Error('The main.js script tag was not found in index.html.')
      }
      return html.replace(
        classicScript,
        '<script type="module" src="./main.js"></script>'
      )
    }
  }
}

export default defineConfig({
  plugins: [react(), moduleMainScriptForBuild],
})
