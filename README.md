# 2027 Harada chart

A one-page planning tool: 8 pillars, 8 actions each, scored every month. Each person can have several charts, and each chart is a separate file in their own Google Drive. There is no server.

| File | What it is |
|---|---|
| `index.html`, `app.js`, `style.css`, `icon.png` | The app |
| `config.js` | Your Google client ID, the address of the connection log and the starting pillar names. The only file to edit |
| `privacy.html` | Privacy policy. It describes the connection log, so change it if you turn the log off |

**This repository is public. Never upload your own chart, an exported `.json` file or an older version of the chart with entries in it.**

## Part 1: put the page online (GitHub)

1. Sign in at https://github.com with a personal account, or create one.
2. Click **+**, then **New repository**. Name it `harada-2027`, set it to **Public** and create it.
3. Choose **uploading an existing file**, drag in all seven files, then click **Commit changes**.
4. Go to **Settings > Pages**. Under **Source** pick **Deploy from a branch**, choose branch **main** and folder **/ (root)**, then **Save**.
5. Wait up to 10 minutes, then open `https://YOUR-USERNAME.github.io/harada-2027/`.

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
   - Authorized JavaScript origins: `https://YOUR-USERNAME.github.io` (no `/harada-2027`, no slash at the end)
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

## How it stores charts

- **File names:** `Harada 2027 - TITLE.json`. A chart made before there were several charts keeps the name `harada-2027.json` until it is renamed. The test site uses `Harada 2027 TEST - TITLE.json`.
- **Deleting** a chart moves its file to the bin of Google Drive.
- **Change log:** the last 1000 changes per chart, saved in the chart's own file. Edits to the same field within 10 minutes count as one change.
- **Stars:** one per pillar per month. A star from the version with permanent stars is placed in both December 2026 and January 2027.

## Changing the app safely

Never change the live site first. Use a second repository named `harada-2027-test` (the name must end in `-test`). It shows a TEST label and uses its own browser copy and its own Drive files, so it cannot touch real charts. The same client ID works for both.

1. Upload the changed files to `harada-2027-test` and wait until the change is visible.
2. Check on a computer and on a phone:
   - Connect Google Drive works
   - An edit shows "Saved in Google Drive"
   - Reload: the edit is still there
   - Import an export from your live chart: everything shows correctly
   - Score, spotlight, action plan and Next work
   - Create a second chart, switch, rename and delete it
   - The change log shows what you did
   - A row appears in your connection log
3. Upload exactly the same files to `harada-2027`.
4. Open the live site and check that your own chart loads.

**Undo a bad update:** open the previous version of the file under **Commits**, download it and upload it again. This does not work across a change of data format: once a chart is saved in the new format, an older page refuses to open it, to protect the data. In that case fix the new version instead.

**For whoever changes the code:** if the data format changes, raise `VER` in `app.js` and the version in `dataJSON`, and keep `norm` able to read every older version. Pages with a lower `VER` refuse to overwrite newer data. Raise the `?v=` numbers in `index.html` with each update so browsers load the new files.

## Good to know

- **Sign-in lasts about an hour.** After that, click **Reconnect**. Edits made in between are kept in the browser.
- **In test mode, Google asks for permission again every 7 days.** To stop that, go to **Audience > Publish app**. If the button is greyed out, complete the **Branding** page first: home page `https://YOUR-USERNAME.github.io/harada-2027/`, privacy policy `https://YOUR-USERNAME.github.io/harada-2027/privacy.html`, authorized domain `YOUR-USERNAME.github.io`. Some people report the button stays grey anyway. The app keeps working in test mode.
- **Older versions:** in Google Drive, right-click the file of the chart and look for **Manage versions** under **File information**. Google keeps older versions for a limited time.

## If something goes wrong

| What you see | What to do |
|---|---|
| `origin_mismatch` or `invalid_request` | The JavaScript origin in Part 2, step 6 must match your site address exactly. Changes can take a while to work |
| `access_denied` or "has not completed verification" | Add that Gmail address under **Audience > Test users** |
| "Google Drive API has not been used in project..." | Do Part 2, step 2, then wait a few minutes |
| "Drive access was not ticked" | Connect again and tick the Drive box |
| Nothing opens | Allow pop-ups for the site |
