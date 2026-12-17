# Pistachio V20

Unzip and run python3 ~/Downloads/Pistachio-website-V20/START.py. Keep Terminal open. Hero video: videos/hero-fhd.mp4. Instagram uses the official profile embed when available and local decorative photos otherwise. The optional API feed replaces the embed when loaded.

## Netlify configuration required
1. Enable form detection under Forms before deploying. Redeploy and verify the `contact` and `careers` forms are detected.
2. Forms > Submission notifications: add email notifications to pistachiomtl@gmail.com for BOTH forms. Send your own test submissions, including a test PDF resume, and confirm receipt before announcing the forms. Review spam settings, privacy/retention and access for applications; use a secure private upload integration for personally identifiable attachments if appropriate. No email delivery was tested here.
3. Instagram: connect the professional account to a Meta app with Instagram Login and the instagram_business_basic permission. In Netlify environment variables (functions scope), set INSTAGRAM_USER_ID and INSTAGRAM_ACCESS_TOKEN; optionally set INSTAGRAM_GRAPH_VERSION to the supported version of your app. Keep tokens secret and refresh them before expiry. Redeploy. The function retrieves six recent posts with a five-minute cache; until configured, the profile link remains available. No account authorization or live feed test was performed.
4. The map uses Leaflet/OpenStreetMap. The three pins are approximate; verify each pin against the store's exact entrance before publishing. Search filters existing branch name/address/postal code (not arbitrary address/distance search). Original opening hours, phones, and ordering URLs retained. Verify all links and hours.
Keep menu-fr.pdf and menu-en.pdf at their existing URLs. Run refresh_menu_previews.py after menu changes.

## V14
The homepage video plays silently (see V19 below for updated playback logic). The preview server supports PDF and MP4 byte ranges. The native profile loads via Instagram and is controlled by Meta. With the authorized Netlify feed, visible home pages check for posts every five minutes. API caching can cause a delay. Never put the access token in HTML or client scripts. Test the live feed and forms on a staging deploy before publishing.

## V19
The full hero video has no audio track, uses native muted inline looping autoplay and remains visible before playback. If browser policy blocks it, a Play video button appears. Local previews must use START.py.

## V20
The hero has no storefront image or video poster. Only the original full-length silent video is displayed. Prior to loading, its background is solid green. Open via the preview server, not a file:// URL.
