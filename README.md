# IP Logger

Create shareable URLs with WhatsApp-ready Open Graph previews and monitor clicks in real time.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), generate a tracking URL, and keep the monitor URL private.

WhatsApp previews only work when the share URL is publicly reachable. Deploy the app or expose it with a tunnel before pasting the link in WhatsApp.

## Deploying on Coolify

1. **Build Pack**: In your application settings on Coolify, set the **Build Pack** to **Dockerfile** (recommended) or **Nixpacks**.
2. **Port**: Set the destination port to `3000`.
3. **Persistent Storage (SQLite)**: Add a persistent storage volume mount:
   - Mount path: `/app/data` (or set env var `DATA_DIR=/data` and mount path `/data`)
   This preserves your links and click logs across container rebuilds.

Preview hits come from messaging crawlers. A visitor IP is logged when someone taps the link. Use this only on links you own or are allowed to measure.
