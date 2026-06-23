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
