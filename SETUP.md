# Publish your wedding website and connect RSVP to Google Sheets

The website is ready for static hosting. Its English decorative font is Imperial Script and its Russian decorative font is Imperial. The RSVP receiver URL is already configured, and a labeled test response has been confirmed in the spreadsheet. With this connected website package, you can proceed directly to section 2 to publish on GitHub Pages. Section 1 is retained for changing or redeploying the receiver later.

## Download packages

Use the latest website ZIP and the separate `rsvp-google-sheets-setup.zip` package supplied in the conversation. Extract both on your computer. The website package contains `index.html`, `assets/`, `ru/` and the page folders. The receiver package contains `Code.gs`, `appsscript.json` and detailed setup instructions.

## 1. Activate the Google Sheets receiver

1. Open your RSVP spreadsheet while signed into a Google account that owns it or has edit access.
2. Choose **Extensions → Apps Script**.
3. Open `Code.gs` from the receiver package in a text editor. Copy its contents into the Apps Script editor, replacing the default code. It already contains your spreadsheet ID and targets the original tab with ID 0.
4. Save the project as **Wedding RSVP**.
5. In the function dropdown at the top, choose **setup**, then click **Run**. Review and approve the requested spreadsheet access. This formats the headers and freezes the first row without deleting responses.
6. Click **Deploy → New deployment**. Select the **Web app** deployment type using the settings/gear control.
7. Set **Execute as: Me** and **Who has access: Anyone**. Click **Deploy** and finish any Google authorization prompts.
8. Copy the **Web app URL** ending in `/exec`. Use the deployment URL, rather than a test URL ending in `/dev`.

The web app runs using your Google account to append responses to the configured spreadsheet. Guests can submit without signing into Google and without having access to the spreadsheet. The receiver has no endpoint for listing saved responses.

### Connect that URL to the website

In the extracted website folder, open **assets/config.js** in a text editor. Replace its contents with:

```js
window.WEDDING_CONFIG = Object.freeze({
  rsvpEndpoint: 'PASTE_YOUR_WEB_APP_URL_HERE'
});
```

If you are changing the existing configuration, replace the endpoint with your copied HTTPS URL ending in `/exec`, preserving the quotation marks. Save the file. The same configuration serves both English and Russian pages. The supplied connected package already contains the working endpoint.

## 2. Publish on GitHub Pages

1. Sign into GitHub and create a repository, for example **wedding**. A public repository works with GitHub Free. Initialize it with a README so the **main** branch exists.
2. Open the repository and choose **Add file → Upload files**.
3. Drag in the extracted website files and folders. Keep their structure: **index.html must be directly in the repository root**, with `assets/`, `ru/`, `rsvp/` and the other page folders beside it. Include `.nojekyll` if your file manager shows it. Upload the website package only; keep the receiver setup package separate.
4. Click **Commit changes** to save the uploaded files to **main**.
5. Open **Settings → Pages** in the repository.
6. Under **Build and deployment**, set **Source: Deploy from a branch**.
7. Choose **main** and **/ (root)**, then click **Save**.
8. Wait for deployment to complete. GitHub will display the published website URL in **Settings → Pages**. If it does not deploy, check the repository's **Actions** tab for the Pages deployment result.

The site needs no build command, Node installation, npm packages, API keys or custom domain. Internal links support both GitHub account sites and project repository subpaths.

If you publish the website before activating the receiver, you can update and commit **assets/config.js** later. GitHub Pages will deploy the changed file automatically.

## 3. Verify the whole connection

1. Open the `/exec` URL in your browser. The health response should be `{"ok":true,"service":"wedding-rsvp"}`. This checks reachability, rather than spreadsheet write permission.
2. Open the published GitHub Pages website and submit an RSVP with an obvious test name.
3. Confirm that a row appears in your spreadsheet and the form confirms receipt.
4. Switch to Russian and repeat with a second test name. The last column should contain `ru`.
5. Remove the labeled test rows when finished. You can restrict access to the spreadsheet itself to the couple; guests submit through the web app.

You can send the `/exec` URL back in this conversation to have the private website preview configured as well. The deploying Google account has already authorized the currently configured receiver; a new receiver would require its own authorization.

## Official instructions

- GitHub Pages publishing source: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Google Apps Script web apps: https://developers.google.com/apps-script/guides/web
