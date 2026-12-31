# 2027 Harada chart

A one-page planning tool: 8 pillars, 8 actions each, scored every month. Each person can have several charts, and each chart is a separate file in their own Google Drive. There is no server.

| File | What it is |
|---|---|
| `index.html`, `app.js`, `style.css`, `icon.png` | The app |
| `nl/`, `en/` | The Dutch and English address. Same app, other language |
| `lang-nl.js` | All Dutch texts |
| `site-files.txt` | The files that go online. Add new pages here |
| `tests/` | Automated checks (only in the test repository) |
| `.github/workflows/` | The pipeline |
| `config.js` | Your Google client ID, the address of the connection log and the starting pillar names. The only file to edit |
| `privacy.html` | Privacy policy. It describes the connection log, so change it if you turn the log off |

**This repository is public. Never upload your own chart, an exported `.json` file or an older version of the chart with entries in it.**

## Part 1: put the page online (GitHub)

1. Sign in at https://github.com with a personal account, or create one.
2. Click **+**, then **New repository**. Name it `harada`, set it to **Public** and create it.
3. Choose **uploading an existing file**, drag in the seven files `index.html`, `app.js`, `style.css`, `icon.png`, `config.js`, `privacy.html` and `README.md`, then click **Commit changes**.
4. Go to **Settings > Pages**. Under **Source** pick **Deploy from a branch**, choose branch **main** and folder **/ (root)**, then **Save**.
5. Wait up to 10 minutes, then open `https://YOUR-USERNAME.github.io/harada/`.

You should see the chart with the message that Google Drive is not set up yet.

## Part 2: create the Google client ID

Use your personal Google account. A work account may block this.

1. Go to https://console.cloud.google.com and create a new project named `Harada chart`. Make sure it is selected at the top of the page.
2. Search for **Google Drive API**, open it and click **Enable**.
3. Open **Google Auth Platform** from the menu and click **Get started**. Fill in:
   - App name: `Harada chart`
   - Support email and contact email: your own
   - Audience: **External**
4. Go to **Data Access > Add or remove scopes**. Tick `.../auth/drive.file` and nothing else. Save.
5. Go to **Audience > Test users** and add your own Gmail address and your partner's.
6. Go to **Clients > Create client**:
   - Application type: **Web application**
   - Authorized JavaScript origins: `https://YOUR-USERNAME.github.io` (no `/harada`, no slash at the end)
   - Redirect URIs: leave empty
7. Copy the **Client ID**. You do not need the client secret.

## Part 3: connect the two

1. On GitHub, open `config.js`, click the pencil and paste the client ID between the quotes after `CLIENT_ID:`. Commit.
2. Wait a few minutes and reload your page. A **Connect Google Drive** button appears.
3. Click it and choose your account. Google warns that the app is not verified. That is expected for your own test app: continue, and allow the Drive access.
4. Click **Import data** and load the export from your old chart.

Your partner opens the same link, connects with their own Google account and starts with an empty chart.

## Part 4: connection log (optional)

Keeps one row per email address in a private Google Sheet of yours: site (live or test), number of charts, first and last connection. Never titles or content. The script is in `connection-log-script.txt`, which does not need to be on GitHub.

1. Create a new Google Sheet with your personal account, for example `Harada connections`. Do not share it.
2. In that sheet, open **Extensions > Apps Script**. Delete what is there, paste the whole script and save.
3. Click **Deploy > New deployment**. Next to **Select type**, choose **Web app**.
4. **Execute as:** Me. **Who has access:** Anyone (not "Anyone with Google account"). Click **Deploy** and allow access. Google warns that the app is not verified: it is your own script, so choose **Advanced** and continue.
5. Copy the **Web app URL**, which ends in `/exec`. Open it in your browser: you should see "The connection log is running."
6. Paste it between the quotes after `LOG_URL:` in `config.js` on GitHub and commit.

Good to know:
- A row is written when someone connects, at most once a day, or when their number of charts changes.
- People see a notice before they connect, and the privacy page explains the log.
- The address is visible in the public code, so someone could send fake rows. The script rejects anything that is not an email address and a number, and stops at 500 rows.
- If you change the script later, use **Deploy > Manage deployments**, edit the existing one and pick a new version. The address then stays the same.
- To stop logging, empty `LOG_URL` and remove the paragraph about the log from `privacy.html`.

## Languages

- Direct addresses: `/nl` and `/en`. The plain address uses the language chosen last, or else the language of the browser.
- English texts are in `app.js` as `T('text')`, the Dutch version of each is in `lang-nl.js`. The checks fail if a text is missing.
- Charts are stored without language: scores and results keep an English code, and the change log is stored in English and translated on screen. One chart can be used in both languages.
- Standard pillar names (`PILLARS` and `PILLARS_NL` in `config.js`) and "My chart" are shown in the chosen language until someone changes them. Text that users type is never translated.

## Changing the address

The pipeline reads the repository names itself: the test repository must have the same name as the live one, with `-test` behind it. To change the address, rename both repositories, start both pipelines once, and put a forwarding page on the old name. Charts do not depend on the address.

## How it stores charts

- **File names:** `Harada 2027 - TITLE.json`. A chart made before there were several charts keeps the name `harada-2027.json` until it is renamed. The test site uses `Harada 2027 TEST - TITLE.json`.
- **Deleting** a chart moves its file to the bin of Google Drive.
- **Change log:** the last 1000 changes per chart, saved in the chart's own file. Edits to the same field within 10 minutes count as one change.
- **Stars and action plans:** one star per pillar per month, with a free-text plan and a result (reached or not reached). A star from the version with permanent stars is placed in both December 2026 and January 2027.

## How changes go live

**Step-by-step manual: [HOW-TO-UPDATE.md](HOW-TO-UPDATE.md).** This section explains what happens behind it.

```
change in harada-test  ->  automated checks  ->  test site  ->  you try it  ->  "Publish to LIVE"  ->  checks again  ->  live site
```

1. **Every change goes into `harada-test`.** The checks start by themselves (tab **Actions**, a few minutes). Only if all of them pass, the test site is updated. If one fails, the test site keeps the old version and GitHub emails you.
2. **Try it** on https://YOUR-USERNAME.github.io/harada-test/, on a computer and a phone.
3. **Approve:** in the repository `harada`, open **Actions > Publish to LIVE > Run workflow**. This is the approval. It takes exactly what is on the test site, runs all checks again, including the upgrade of a chart from the version that is live now, and only then updates the live site.

Each live version gets a label such as `live-20270105-1830`.

**Go back to an earlier version:** run **Publish to LIVE** and type the label. This is refused if the earlier version cannot read charts saved by the current one.

**Never upload files to `harada` directly.** They would not go live, and the next publish replaces them.

### What the checks cover

`tests/run_tests.py` runs a real browser against a simulated Google Drive: saving, upgrading, several charts, two accounts, conflicts, lost connections, action plans, the change log, the connection log, security and the phone layout. It never touches a real Drive or the real log, and it uses invented charts only. Each run has a report with screenshots at the bottom of its page under **Actions**.

What it cannot check is the real Google sign-in. That is why step 2 stays necessary.

Run it on your own computer: `pip install -r tests/requirements.txt`, `playwright install chromium`, then `python tests/run_tests.py --new . --live ../harada`.

**For whoever changes the code**
- If the data format changes, raise `VER` in `app.js` and the version in `dataJSON`, keep `norm` able to read every older version, and add a sample to `tests/make_samples.py`.
- Raise the `?v=` numbers in `index.html` when `app.js` or `style.css` changes.
- Add a check for every new feature and for every bug that was found.

### Security rules for changes

- The page asks Google for one permission only: `drive.file`, the files this app made itself. Never add another.
- The security policy in `index.html` lists every address the page may use. A check fails if it changes.
- The pipeline uses fixed versions (long codes after `@`) and hashed packages. The checks run without rights to change anything.
- Text typed by users is always passed through `esc()` before it goes into the page.

### Setting up the pipeline (once)

1. In both repositories: **Settings > Pages > Source: GitHub Actions**.
2. `harada-test` needs the folder `tests` and the file `.github/workflows/test-site.yml`.
3. `harada` needs the file `.github/workflows/publish-live.yml`.

GitHub's upload box skips folders that start with a dot. Create the two workflow files with **Add file > Create new file** and type the full name, including `.github/workflows/`.

## Good to know

- **Sign-in lasts about an hour.** After that, click **Reconnect**. Edits made in between are kept in the browser.
- **In test mode, Google asks for permission again every 7 days.** To stop that, go to **Audience > Publish app**. If the button is greyed out, complete the **Branding** page first: home page `https://YOUR-USERNAME.github.io/harada/`, privacy policy `https://YOUR-USERNAME.github.io/harada/privacy.html`, authorized domain `YOUR-USERNAME.github.io`. Some people report the button stays grey anyway. The app keeps working in test mode.
- **Older versions:** in Google Drive, right-click the file of the chart and look for **Manage versions** under **File information**. Google keeps older versions for a limited time.

## If something goes wrong

| What you see | What to do |
|---|---|
| `origin_mismatch` or `invalid_request` | The JavaScript origin in Part 2, step 6 must match your site address exactly. Changes can take a while to work |
| `access_denied` or "has not completed verification" | Add that Gmail address under **Audience > Test users** |
| "Google Drive API has not been used in project..." | Do Part 2, step 2, then wait a few minutes |
| "Drive access was not ticked" | Connect again and tick the Drive box |
| Nothing opens | Allow pop-ups for the site |
