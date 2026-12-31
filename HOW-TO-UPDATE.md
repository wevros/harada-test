# How to change the Harada chart

Every change follows the same five steps. Never skip step 4.

```
1 ASK  ->  2 UPLOAD TO TEST  ->  3 WAIT FOR GREEN  ->  4 TRY IT YOURSELF  ->  5 PUBLISH
```

| What | Link |
|---|---|
| Test site | [Dutch](https://wevros.github.io/harada-2027-test/nl) and [English](https://wevros.github.io/harada-2027-test/en) |
| Live site | [Dutch](https://wevros.github.io/harada-2027/nl) and [English](https://wevros.github.io/harada-2027/en) |
| Upload to test | https://github.com/wevros/harada-2027-test/upload/main |
| Automated checks | https://github.com/wevros/harada-2027-test/actions |
| Publish button | https://github.com/wevros/harada-2027/actions/workflows/publish-live.yml |

---

## Step 1. Ask for the change

Start a chat with Claude and paste this. Fill in the last line.

> The code of my Harada chart is public: https://github.com/wevros/harada-2027-test. Read HOW-TO-UPDATE.md, README.md and the code there first, because that is the current version.
>
> Rules: keep all existing charts working. Do not ask Google for more access than `drive.file`. Every text must be in English and Dutch (lang-nl.js). Add an automated check for every new feature or fixed bug. Run all checks before you give me anything. Give me one zip with only the changed files, and tell me if a file in `.github/workflows` changed. Show me a proposal first if the change is visual.
>
> What I want: ...

**Tip:** one change at a time is easier to test and easier to undo.

## Step 2. Upload to test

1. Download the zip, right-click it and choose **Extract All**.
2. Open the **Upload to test** link.
3. Drag in the *contents* of the folder, not the folder or the zip itself.
4. Click **Commit changes**.

*Only if Claude says a file in `.github/workflows` changed:* GitHub skips that folder when you drag files. Open the file on GitHub, click the pencil, replace everything with the new text and commit.

## Step 3. Wait for green

Open the **Automated checks** link and look at the top line. It takes a few minutes.

- **Green check mark:** all checks passed and the test site is updated.
- **Red cross:** nothing was updated. Click the line, copy the text of the failed check and give it to Claude. Then go back to step 2.

## Step 4. Try it yourself

Open the test site and press **Ctrl+F5**. You should see the orange **TEST** label. Do this on your **computer and your phone**:

- [ ] Connect Google Drive. **Google may only ask for the specific files used with this app.** If it asks for more, stop.
- [ ] The new feature does what you wanted.
- [ ] Change an action, a score and an action plan. The bar says "Saved in Google Drive".
- [ ] Reload. Everything is still there.
- [ ] Switch to another chart and back.
- [ ] Click NL and EN. The new texts are right in both languages.

The automated checks cannot do a real Google sign-in. That is why this step matters.

Not happy? Go back to step 1. The live site has not changed.

## Step 5. Publish

1. On the live site, click **Export data** as a backup.
2. Open the **Publish button** link and click **Run workflow**. Leave the box empty and click the green **Run workflow** button. This is your approval.
3. Wait for the green check mark.
4. Open the live site, press **Ctrl+F5** and check that your own chart is there.

Avoid the first days of a month: that is when people fill in their scores.

---

## Change a Dutch text yourself

1. Open https://github.com/wevros/harada-2027-test/edit/main/lang-nl.js
2. Change only the text on the **right** of the colon. Keep the quotes, the comma and parts such as `{0}`.
3. Click **Commit changes** and continue with step 3 above.

You may still see the old text for up to 10 minutes. The standard pillar names are in `config.js`.

---

## Undo

1. Find the label of the version you want back, such as `live-20261231-1225`: https://github.com/wevros/harada-2027/tags
2. Open the **Publish button** link, click **Run workflow**, type the label in the box and start it.

If this turns red, the older version cannot safely read charts saved by the current one. Ask Claude to repair the current version instead.

**One chart is wrong, but the site works?** In Google Drive, right-click the file of that chart (its name starts with `Harada 2027` or `harada-2027`), open **File information > Manage versions** and pick an older version.

## If something goes wrong

| What you see | What to do |
|---|---|
| The site still looks old | Wait 10 minutes and press Ctrl+F5 |
| Publish is red: "test site does not show the latest version yet" | Check that step 3 is green, wait 10 minutes and try again |
| Publish is red for another reason | Nothing went live. Give the text of the failed check to Claude |
| "Your chart was saved by a newer version of this page" | Reload the page. Your chart is safe |
| Google asks for permission every week | Normal while the Google app is in test mode |
| Someone new cannot connect | Add their Gmail address under **Audience > Test users** at https://console.cloud.google.com/auth/audience |

## Never do this

- Upload to `harada-2027` directly. Only use the publish button.
- Upload an exported chart or a `.json` file with your goals. Both repositories are public.
- Share or paste a "client secret", a password or a GitHub token, also not in a chat.
- Approve a Google screen that asks for more than the files used with this app.

## Twice a year: a five-minute safety check

- [ ] Two-step sign-in is on for GitHub (https://github.com/settings/security) and Google (https://myaccount.google.com/security).
- [ ] Only apps you know have access to GitHub: https://github.com/settings/installations
- [ ] The Google app only has the `drive.file` permission: https://console.cloud.google.com/auth/scopes
- [ ] The sheet with connections is not shared. Remove people who stopped using the chart.
- [ ] Ask Claude: "Review the security of https://github.com/wevros/harada-2027-test and update the fixed versions in the pipeline."
