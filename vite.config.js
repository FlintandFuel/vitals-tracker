import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// The Excel (xlsx) and charting (Recharts) libraries are code-split via
// React.lazy() at the point they're used (PART 1B) rather than here —
// those screens land in later phases.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
