# VEMILO AI — real image understanding

The old local file-format/dimensions result has been removed. Uploaded photos and camera captures now request actual visual identification from the backend. The API key must not be put in React or any `VITE_` variable.

## Start locally

1. Install Node.js 20 or later. In the `VEMILO AI` folder run `npm install`.
2. Copy `.env.example` to `.env`. Set `OPENAI_API_KEY` to your own API key (requires an OpenAI API account with available API billing). Never commit or share `.env`.
3. Terminal 1: `npm run api`
4. Terminal 2: `npm run dev`
5. Open the Vite URL. Sign in with your existing local-demo flow, upload an image and click **Scan image**. You will see an object description, features, uses and facts.

If the API server is stopped or the key is missing, the site shows a useful setup error instead of misleading file metadata.

## Deployment

Deploy `server/index.js` to a Node server with `OPENAI_API_KEY` in its secret environment. Configure the production frontend to proxy `/api/*` to that server. The Vite proxy only works in local development. Add authentication and rate limiting before exposing the API publicly. Images are sent to the configured AI provider for analysis; obtain user consent and publish appropriate privacy information.

## Verify

`npm run build` checks the React production bundle. `GET http://localhost:8787/api/health` reports whether the server sees a key. Test uploads with different objects, camera capture, invalid images, missing key, and mobile layout.
