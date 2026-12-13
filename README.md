# Consent-based IP diagnostics demo

Records a visitor IP address only after an explicit click on the consent button.

## Render settings
- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `ADMIN_PASSWORD` = a strong, unique password

Open `/` for the visitor page and `/admin` for the password-protected admin panel.
For the browser's Basic Auth prompt, enter any username and the value of
`ADMIN_PASSWORD` as the password.

Records are held in server memory and disappear on restart/sleep. This is a demo,
not a production records system. Add the data controller's identity/contact,
retention period, withdrawal process, and legally required notices before use.
Do not impersonate a real law firm or mislead visitors.
