# ProNexus Construction website

This is a small static site with a Node server that:

- serves the homepage
- serves a dedicated BC Clean Homes Rebate page
- accepts lead submissions at `POST /api/leads`
- stores submissions in `data/leads.ndjson`

## Run locally

```bash
npm start
```

Then open `http://localhost:3000`.

## Notes

- The registered contractor partner disclosure is intentionally shown as a placeholder so you can replace it
  with the actual partner name once it is finalized.
- The contact fields and styling are starter content and can be updated to match your real business details.
- The public-facing office email is `pronexusconstructions@yahoo.com`.
