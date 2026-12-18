# Bildelagring

## Backend med Docker

Installer Docker med Compose på Raspberry Pi, kopier prosjektet dit, og sørg for at `backend/.env` inneholder en privat `SECRET_KEY`. Start backend fra `backend/`:

Sett `UPLOADS_DIR` til mappen for bilder og `CORS_ORIGINS` til frontend-adressene som skal ha tilgang til API-et. Flere adresser skilles med komma:

```dotenv
UPLOADS_DIR=/media/knut/LaCie/PictureApp
CORS_ORIGINS=http://localhost:5173,https://your-app.vercel.app
```

Opprett mappen på Pi-en før oppstart, og sørg for at Docker har skrivetilgang til den.

```sh
docker compose up -d --build
```

API-et blir tilgjengelig på port `8000`. SQLite-databasen lagres i et Docker-volum, mens bildefilene lagres i `UPLOADS_DIR` på vertsmaskinen. Bildene blir liggende der når containeren bygges på nytt.

Backend lager WebP-miniatyrbilder på opptil 480 × 480 piksler ved opplasting, og galleriet laster disse i stedet for originalbildene. Eldre bilder får miniatyrbilde første gang de vises. Miniatyrbildene lagres i `UPLOADS_DIR/.thumbnails` og slettes sammen med originalbildet; originalen brukes fortsatt i forhåndsvisning og nedlasting.

For Vercel setter du `VITE_API_URL` til `https://knutpi.tail1e79f5.ts.net` i prosjektets Environment Variables og bygger/deployer på nytt. En Tailscale-adresse er privat for Tailnet-medlemmer; for offentlige brukere må API-et gjøres tilgjengelig offentlig, for eksempel med Tailscale Funnel.
