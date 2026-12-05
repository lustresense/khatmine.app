# @khatmine/api

Backend API server untuk Khatmine berbasis runtime Bun dan PostgreSQL.

## Fitur Utama
- **Runtime:** Native Bun HTTP Server (port 4000)
- **Database:** PostgreSQL (`pg`) dengan compare-and-swap (CAS) idempotency
- **Security:** TLS mandatory (`rejectUnauthorized: true`), Content-Type validation, stream size limit 64KB
- **Autentikasi:** Dual-mode (Mock auth untuk testing/dev, Firebase auth token verification untuk production)

## Endpoints
- `GET /healthz` - Health check
- `GET /api/profile` - Ambil profil pengguna
- `PUT /api/profile` - Update profil pengguna (CAS versioned)
- `GET /api/progress` - Ambil progres khatam
- `POST /api/progress` - Simpan update progres khatam
- `POST /api/sync` - Sinkronisasi offline snapshot

## Testing
```sh
bun test
```
