# Kumaran M · 3D Book Rack Portfolio (Vercel-Compatible Bundle)

Self-contained static deployment bundle for Vercel. Preserves all 3D WebGL features, animations, purse-pocket project decks, the 3D flying Bumblebee hologram stage, kinetic tiles, certifications gallery, and gentle-scroll guardrails without requiring a build step or backend server.

## Deploy to Vercel

### Option 1: Vercel CLI
```bash
cd vercel-compatible
npx vercel --prod
```
When prompted for project settings:
- **Framework Preset**: `Other` (already configured via `"framework": null` in `vercel.json`)
- **Build Command**: leave empty / none
- **Output Directory**: `.` (root of `vercel-compatible`)

### Option 2: Vercel Dashboard
1. Push the contents of `vercel-compatible/` to a Git repository (or set **Root Directory** to `vercel-compatible` in Vercel Project Settings -> General).
2. Keep **Framework Preset** as **Other** and **Output Directory** blank / `.`.
3. Click **Deploy**.

## Before Going Live (Items to Review)
- **Project Source / Live Demo Links**: Local `D:\...` paths were sanitized to `Module · <name>`. Add your real GitHub/demo URLs in `books-data.js` when ready.
- **Social Links & Contact Info**: Update `Kumaran M` LinkedIn/GitHub URLs and review public phone/email/certificate registration visibility in `books-data.js` and `index.html`.
- **Contact Form**: Uses `mailto:` (no backend API routes); add a Vercel Serverless Function or form endpoint if you want in-page message submission.
