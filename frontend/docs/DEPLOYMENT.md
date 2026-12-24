# Deploying ServiceConnect Frontend

The `frontend/` directory requires no build step and can be served anywhere:

- **GitHub Pages:** Serve from the `/frontend` folder or copy contents to docs.
- **Netlify / Vercel:** Set publish directory to `frontend`.
- **Spring Boot:** Copy the contents of `frontend/` into `src/main/resources/static/`.
