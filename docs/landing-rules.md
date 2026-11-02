# Landing page rules

Read this before changing the Azurro site (azurro.co.in).

## Copy rules

Never break these on any page.

- Customers use their own Windows PC. Never mention a mini PC or anything to buy.
- Never name customers or show their data (no Terna, Nerul, Urban Sports).
- Never show how detection works: no model names, sampling intervals or CLI output.
- Never frame flags as staff wrongdoing. "A flag isn't an accusation."
- Say "every day", not "every morning".
- Free month; flags switch on after a 7–14 day baseline; pricing is per ground, with no numbers on the site.
- Don't change existing copy unless the task you are doing says to.

## How to work

- Do not deploy. Mihir deploys himself with `npx wrangler deploy`.
- If any login, token or permission prompt blocks you, stop and say so. Never work around it.
- Logical commits on one branch, then open a PR.
- Every route must be prerendered (renderToString), with its own title, description and canonical, and must pass the hydration check.
