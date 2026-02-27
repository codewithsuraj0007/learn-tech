import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Environment variables validation
  define: {
    // Ensure environment variables are available at build time
    'import.meta.env.VITE_INSFORGE_BASE_URL': JSON.stringify(process.env.VITE_INSFORGE_BASE_URL || 'https://nh7umfyf.us-east.insforge.app'),
    'import.meta.env.VITE_INSFORGE_ANON_KEY': JSON.stringify(process.env.VITE_INSFORGE_ANON_KEY || 'ik_16aca514aeade4119f91cab6cb46ca3a'),
  },
  
  // Build configuration for production
  build: {
    outDir: 'dist',
    sourcemap: false, // Disable sourcemaps in production
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('react') || id.includes('react-dom')) {
            return 'vendor';
          }
          if (id.includes('@insforge')) {
            return 'insforge';
          }
          return undefined;
        },
      },
    },
  },
  
  // Server configuration for development
  server: {
    port: 5173,
    host: true, // Allow external connections
  },
  
  // Preview server configuration
  preview: {
    port: 4173,
    host: true,
  },
});
