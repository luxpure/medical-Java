// vite.config.js
 import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
   plugins: [
        react(),
        tailwindcss(), // Add this line
      ],
      server: {
      host: true,
      port: 3000
  },
  build: {
    // 🔥 Optimisations de build
    minify: 'esbuild',
    target: 'esnext',
    
    // 🔥 Code splitting agressif
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['lucide-react'],
          utils: ['@tanstack/react-query']
        }
      }
    },
    
    // 🔥 Préchargement des assets critiques
    assetsInlineLimit: 4096,
  },
  
  // 🔥 Pré-bundling des dépendances
  optimizeDeps: {
    include: ['react', 'react-dom', '@tanstack/react-query']
  }
})