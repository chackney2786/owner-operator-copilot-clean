OWNER OPERATOR COPILOT V14

Deployment:
1. Upload this folder/repository to Vercel.
2. In Vercel Project Settings > Environment Variables, add:
   OPENAI_API_KEY = your API key
3. Optional: add OPENAI_MODEL to override the default gpt-4.1-mini.
4. Redeploy after adding the environment variable.

Security:
- Never place the API key in index.html.
- Never commit the API key to GitHub or include it in the ZIP.

Included changes:
- Maintenance reserve default changed from $0.03/mi to $0.15/mi for new/reset profiles.
- Saved loads now retain the maintenance rate used and restore it on edit/duplicate.
- Carrier-aware Rate Needed To Take added for NEGOTIATE/PASS decisions.
- Secure AI screenshot extraction added through /api/extract-load.

V14.1 upload reset fix:
- AI extraction now blanks fields when the model returns null/undefined.
- Prior confirmation fields are cleared before each extraction while preserving the current image preview.
- Send to Analyze resets accessorials, misc cost, and strategy.
- Trip hours recalculate before analysis.


V14.2 final cleanup:
- Upload confirmation starts blank; source defaults to Select source.
- Unknown deadhead defaults to 0 unless explicitly extracted.
- Upload form clears after Send to Analyze.
- Floating Analyze button hidden on Upload and Analyze pages.
- Rate Needed threshold always rounds upward to the next cent.
