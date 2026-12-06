import { defineConfig } from 'vite';

// onnxruntime-web ikut membawa file .wasm ±28 MB, padahal Tilawa memuat WASM dari tilawa.dev.
// File itu dibuang dari hasil build supaya muat di batas 25 MB per file Cloudflare Pages.
const dropOrtWasm = {
  name: 'drop-ort-wasm',
  generateBundle(_, bundle) {
    for (const name of Object.keys(bundle)) {
      if (/ort-wasm.*\.wasm$/.test(name)) delete bundle[name];
    }
  },
};

export default defineConfig({
  plugins: [dropOrtWasm],
  build: { chunkSizeWarningLimit: 1500 },
});
