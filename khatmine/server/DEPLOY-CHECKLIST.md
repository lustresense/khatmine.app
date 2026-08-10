# Apps Script Backend Deploy Checklist

The public web app must call `/api/apps-script`, not the Apps Script URL directly. The Vercel/Netlify proxy forwards the request to Apps Script and avoids browser CORS failures.

## Apps Script

1. Copy all files in `server/` into the Apps Script project:
   - `Code.gs`
   - `Auth.gs`
   - `Database.gs`
   - `Utils.gs`
2. Set Script Properties:
   - `SPREADSHEET_ID`
   - `SECRET_KEY`
   - `FIREBASE_PROJECT_ID`
   - `DRIVE_FOLDER_ID` if backups are used
3. Deploy as Web app:
   - Execute as: `Me`
   - Who has access: `Anyone`
4. Copy the deployed URL. It should look like:
   `https://script.google.com/macros/s/AKfycbx.../exec`

## Web App Env

Set these in Vercel or Netlify:

```bash
APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
SECRET_KEY=the_same_secret_as_apps_script
VITE_AUTH_MODE=firebase
```

For local `npm run dev`, also set:

```bash
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
VITE_API_PROXY_URL=/api/apps-script
VITE_SECRET_KEY=the_same_secret_as_apps_script
```

`VITE_SECRET_KEY` is only for local Vite dev. Do not set it for public production builds.

## Smoke Tests

1. Open `/api/apps-script?action=getCatalog`.
2. Expected response shape:

```json
{
  "status": 200,
  "data": {
    "count": 1,
    "items": []
  }
}
```

3. Open `/store` and confirm there are no `script.google.com` CORS errors in DevTools.
4. Sign in, create a plan, check a session, then refresh and confirm progress sync still works.
