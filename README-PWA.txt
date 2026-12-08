EB RUN PWA FILES

Contents:
- manifest.json
- service-worker.js
- assets/icons/icon-192.png
- assets/icons/icon-512.png
- assets/icons/icon-maskable-512.png

INSTALL:
1. Extract the ZIP.
2. Copy manifest.json and service-worker.js into the root of your EB-RUN project.
3. Copy the assets/icons folder into your existing assets folder (merge if it exists).
4. Your index.html should contain:
   <link rel="manifest" href="/manifest.json">
5. Register the service worker with:
   if ("serviceWorker" in navigator) {
     navigator.serviceWorker.register("/service-worker.js");
   }

IMPORTANT:
- The service worker app-shell list is a starter list. Add other real files as your app pages and CSS/JS are completed.
- The PWA requires HTTPS (Vercel provides HTTPS).
- These icons are starter EB RUN artwork and can be redesigned later.
