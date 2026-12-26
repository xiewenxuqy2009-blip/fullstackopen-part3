import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default {
  plugins: [react(), viteSingleFile()],
  server: { proxy: { '/api': 'http://localhost:3001', '/info': 'http://localhost:3001' } }
}
