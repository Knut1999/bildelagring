# Bildelagring

## Backend med Docker

Installer Docker med Compose på Raspberry Pi, kopier prosjektet dit, og sørg for at `backend/.env` inneholder en privat `SECRET_KEY`. Start backend fra `backend/`:

Velg også en mappe for opplastede bilder ved å sette `UPLOADS_DIR` i `backend/.env`. Bruk for eksempel:

```dotenv
# Windows (lokal Docker-testing)
UPLOADS_DIR=C:/Users/knuto/Desktop/BildeLagring

# Raspberry Pi (bruk Pi-ens faktiske brukernavn)
# UPLOADS_DIR=/home/pi/BildeLagring
```

Opprett mappen på Pi-en før oppstart, og sørg for at Docker har skrivetilgang til den.

```sh
docker compose up -d --build
```

API-et blir tilgjengelig på port `8000`. Sett `API_PORT` i `backend/.env` for å bruke en annen vertsport. SQLite-databasen lagres i et Docker-volum, mens bildefilene lagres i `UPLOADS_DIR` på vertsmaskinen. Bildene blir liggende der når containeren bygges på nytt.
