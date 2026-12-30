# Hosted demo deployment

The live demo at https://logitwin-web.onrender.com runs as two Render web services (free plan, Frankfurt), built from the `main` branch.

| Setting | `logitwin-api` | `logitwin-web` |
|---|---|---|
| Runtime | Rust | Node |
| Root directory | `apps/api` | `apps/web` |
| Build command | `cargo build --release` | `npm ci --include=dev && npm run build` |
| Start command | `./target/release/logitwin-api` | `npm start` |
| Environment | `DATABASE_URL=sqlite://logitwin-demo.db`, `MODE=simulation`, `PORT=8080` | `NEXT_PUBLIC_API_URL=https://logitwin-api-xfvf.onrender.com` |

The hosted API uses Render's Rust runtime. `apps/api/Dockerfile` is used by Docker Compose and checked in CI.

## Redeploying

The services were connected by public repository URL, so a push does not deploy by itself. In the Render dashboard, open the service and choose **Manual Deploy**. `NEXT_PUBLIC_API_URL` is read at build time, so rebuild the frontend after changing it.

## Limits

- Services sleep after 15 idle minutes and take about a minute to wake.
- The SQLite file is on temporary disk. Data is lost on sleep, restart or redeploy, then seeded again.
- The API has no authentication and allows any origin. Use synthetic data only.

See Render's [free plan documentation](https://render.com/docs/free) for current limits.
