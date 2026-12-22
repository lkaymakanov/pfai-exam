# LeadPredictor

A responsive vanilla HTML, CSS and JavaScript campaign forecasting dashboard inspired by the supplied reference image.

## Run locally
Open `index.html` in your browser, or use VS Code's Live Server extension.

## Deploy to Netlify
1. Unzip the project.
2. In Netlify, open your site and go to **Deploys**.
3. Drag the unzipped `lead-predictor` folder (or its contents) into the manual deploy area.

If the site is connected to GitHub, commit and push these files instead.

## Forecast formulas
- Customers = Total Revenue / Average Order Value
- Leads = Customers × 100 / Lead Response Rate
- Prospects = Leads × 100 / Prospect Response Rate

The results are rounded up to whole people so the forecast does not fall short of the target.
