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

- The registered contractor partner name can be updated once your partnership is finalized.
- The contact fields and styling are built as starter content and can be adapted to match your business details.
- The public-facing office email is `pronexusconstructions@yahoo.com`.
