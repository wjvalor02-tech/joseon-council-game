import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages(https://<계정>.github.io/<저장소>/)에 올릴 때는
// BASE 환경변수에 '/<저장소이름>/'을 넣고 빌드한다. 예) BASE=/joseon-council-game/ npm run build
export default defineConfig({
  base: process.env.BASE || '/',
  plugins: [react()],
  server: { port: 5173, open: true },
});
