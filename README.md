# Image Resizer and Compressor (React)

A React (Vite) port of the original vanilla JS project you provided.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Notes

- Matches the original layout, styles, and behavior (upload, preview, compress slider, resize with aspect lock, reset, and download).
- Uses an offscreen canvas to re-encode the image as JPEG at the selected quality.
- Sidebar controls are disabled until an image is selected.
