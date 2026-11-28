# Ambula Sugar Care – Registration Form

Free "register your interest" form for **Ambula Sugar Care** (diabetes & pre-diabetes care, ₹1,999/month). Responses go to a Google Sheet; uploaded prescriptions/reports go to a Google Drive folder.

```
index.html            ← the form (hosted on GitHub Pages)
assets/i18n.js        ← Hindi, Odia and Bengali translations
assets/og-sugar-care-launch-1999*.jpg ← link-preview images (English + hi/or/bn)
assets/abdm-logo.png, assets/nha-logo.png ← partner logos (from ambula.app)
favicon.*, apple-touch-icon.png ← Ambula favicons
apps-script/Code.gs   ← paste into the Google Sheet's Apps Script
```

**Logo:** the form loads the logo from ambula.app. To host your own copy, add `assets/ambula-logo.png`; if both fail it shows an "AMBULA" wordmark.

## 1. Connect the Google Sheet (about 5 minutes)

1. Create a new Google Sheet, for example **Ambula Sugar Care – Registrations**.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste everything from `apps-script/Code.gs`, and click **Save**.
4. In the function dropdown pick **setup** and click **Run**. Approve the permissions (Sheets + Drive). This creates the `Registrations` tab with headers and the **Ambula Sugar Care – Patient Documents** folder in your Drive.
5. Click **Deploy → New deployment** → type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Click **Deploy** and copy the **Web app URL** (ends in `/exec`).
7. Open `index.html`, find this line near the bottom and paste the URL between the quotes:
   ```js
   const SCRIPT_URL = "";
   ```

> If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

## 2. Publish on GitHub Pages

1. In the **Ambula-Sugar-Care** organisation, create a public repository (e.g. `register`) and upload `index.html`, `.nojekyll` and the `apps-script` folder.
2. Go to **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main` / root → **Save**.
3. After a minute the form is live at `https://ambula-sugar-care.github.io/register/`.

**Short link for sharing:** https://tinyurl.com/ambulasugarcare (redirects to the form).

Language short links (open the form in that language, with a preview in that language):
- Hindi: https://tinyurl.com/ambula-sugarcare-hindi
- Odia: https://tinyurl.com/ambula-sugarcare-odia
- Bengali: https://tinyurl.com/ambula-sugarcare-bangla

(Older links tinyurl.com/ambulasugarcare-hindi / -odia / -bangla still open the right language but show the English preview.)

## What the sheet records

One row per registration: date/time (IST), reference (e.g. `ASC-261128-K3QZ`), patient name, mobile (WhatsApp), age group, city/town, health status, how long managing, current medicines, recent sugar/HbA1c report, links to uploaded documents, services wanted, where they heard about us (free text), consent, a **Status** column (starts as `New`) and an empty **Notes** column for the team.

## Languages

The page has an English / हिन्दी / ଓଡ଼ିଆ / বাংলা switcher. Only what people read is translated; answer options are always saved to the sheet in English. Typed answers (name, city, how they heard) are saved exactly as typed.

Language pages, each with its own WhatsApp / social preview (title, description and image in that language):
- Hindi: `https://ambula-sugar-care.github.io/register/hi/`
- Odia: `https://ambula-sugar-care.github.io/register/or/`
- Bengali: `https://ambula-sugar-care.github.io/register/bn/`

These are generated from `index.html` by `python3 tools/build_lang_pages.py` – **rerun it after every change to `index.html`** and commit the `hi/`, `or/`, `bn/` folders. (`?lang=hi` etc. also still switches language, but the preview stays English.)

Translations live in `assets/i18n.js`, keyed by the English text on the page. If you change English text in `index.html`, update the same key there.

## Notes

- Required: patient name, mobile, city/town and consent. All other questions are optional, as in the brief.
- Uploads: up to 5 files, PDF/JPG/JPEG/PNG, 5 MB each.
- Until `SCRIPT_URL` is set, the form validates input but shows "Registrations are not open yet" on submit.
- Support email (help@ambula.app) appears in the footer and in error messages. Change it in `index.html` (search for `help@ambula.app`).
- `assets/og-sugar-care-launch-1999.jpg` (and `-hi`, `-or`, `-bn`) are the preview images shown when the link is shared on WhatsApp, Facebook or LinkedIn. If the price or text changes, save the new image under a **new file name** and update the `og:image` / `twitter:image` tags, otherwise WhatsApp keeps showing the old cached preview.
- This form collects health information and medical documents. Share the sheet and the documents folder only with the care team.
