# Code 7 Solutions: setup after upload

## 1. Make the contact form send email (one-time, about 5 minutes)

The form posts to /api/contact (api/contact.js), which emails you through Gmail.

1. Sign in to code7solutions.business@gmail.com.
2. Google Account > Security > turn on 2-Step Verification.
3. Google Account > Security > App passwords > create one named "Code 7 website". Copy the 16-character password.
4. Vercel > your project > Settings > Environment Variables. Add:
   - GMAIL_USER = code7solutions.business@gmail.com
   - GMAIL_APP_PASSWORD = the 16-character app password (no spaces)
5. Redeploy (Deployments > ... > Redeploy). Environment variables only apply to new deployments.
6. Open the live site, send a test enquiry, and check the inbox.

If /api/contact is not configured the form tries FormSubmit as a backup (needs the one-time
activation email), and then opens the visitor's email app.

## 2. Upload the whole folder
index.html, privacy.html, 404.html, robots.txt, sitemap.xml, package.json, vercel.json, api/ and assets/.
The form needs api/ and package.json. Do not upload only index.html.

## 3. After you buy a custom domain
Replace https://code-7-solutions.vercel.app in index.html (canonical, Open Graph, structured data),
privacy.html, robots.txt and sitemap.xml.

## 4. Other to-dos
- Add a founder photo as assets/founder.jpg and replace the SR placeholder (see comment in index.html).
- Turn on Web Analytics in Vercel project settings.
- Verify the site in Google Search Console and submit sitemap.xml.
- Update the LinkedIn company tagline to match the website.
