# DOOM AI

DOOM AI is the independently deployable event assistant for HackSync 2027. The Next.js app serves the browser loader, the Shadow DOM stylesheet and avatar, a preview page, and the chat API. Its only external service is Gemini Flash. The FAQ works without credentials, including when the API is unreachable after the widget has loaded.

## Run locally

Use Node.js 22.18 or later.

```sh
cd doom-ai
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost:3002](http://localhost:3002) to try the chat. Restart after editing environment variables. Run `npm run build:widget` after editing the widget or knowledge during development to refresh the browser bundle.

## Deploy

On a managed Next.js host, create a separate project with **`doom-ai` as the root directory**, use Node.js 22.18 or later and npm, and run `npm run build`. The build generates the browser assets before Next.js packages the API and preview.

For a Node server, run these commands from `doom-ai`. Put an HTTPS reverse proxy in front of port 3002. Pass through the public host and scheme, and disable response buffering for `/api/chat` so chat deltas arrive as they are sent.

```sh
npm ci
npm run build
npm run start -- --hostname 0.0.0.0
```

| Environment variable | Setting |
| --- | --- |
| `GEMINI_API_KEY` | Server-side Gemini Developer API key. Leave blank for FAQ mode. |
| `GEMINI_MODEL` | Gemini Flash model available to your project. Defaults to `gemini-3.8-flash`. |
| `DOOM_ALLOWED_ORIGINS` | Comma-separated list of exact embedding origins, such as `https://hacksync.example.org,https://www.hacksync.example.org`. Omit paths and trailing slashes. |
| `DOOM_PUBLIC_ORIGIN` | Public chatbot origin, such as `https://doom.example.org`. Set this behind a reverse proxy. |
| `DOOM_CLIENT_IP_HEADER` | Optional single-IP header your trusted ingress strips from incoming requests and overwrites with the actual client IP. |

The route limits each Node process to 240 requests per minute and, when a trusted IP is available, 12 requests per minute per client. For a multi-instance deployment, also rate-limit `POST /api/chat` at the shared ingress and set a Gemini quota appropriate for the event. The exact-origin CORS policy applies to browsers. The public endpoint remains callable by non-browser clients.

## Embed on any website

Add the website’s origin to `DOOM_ALLOWED_ORIGINS` and load the script from the chatbot deployment.

```html
<script defer src="https://doom.example.org/doom-ai/loader.js"></script>
```

The loader uses its own origin for assets and API requests. Add `data-language="en"`, `data-language="hi"`, or `data-language="hinglish"` for a default reply language. With no attribute, it starts in automatic mode. Include the chatbot origin in the host’s `script-src`, `style-src`, `img-src`, and `connect-src` directives if it uses a Content Security Policy. The widget owns its internal scroll area and styles, and uses a non-modal dialog so the host keeps its normal page interactions.

### React and Next.js

Copy [`integrations/DoomAI.tsx`](integrations/DoomAI.tsx) into the host project and render it once near the app root. This component loads the same script and cleans up the mounted widget on unmount. Use one deployment origin per host page. Omit `origin` when the app serves the widget assets itself.

```tsx
import { DoomAI } from "./DoomAI";

export function EventPage() {
  return <DoomAI origin="https://doom.example.org" language="auto" />;
}
```

Chats are saved in the embedding website’s browser storage, keyed by chatbot deployment origin. Visitors can clear the saved history from the toolbar. If storage is unavailable, the widget keeps history in memory until it unmounts. Up to seven recent questions are sent to the API and may be sent to Gemini to resolve follow-ups. The chat sends no cookies.

## Edit event information

Edit [`knowledge/hacksync.json`](knowledge/hacksync.json), then rebuild and redeploy. Each FAQ entry has a stable ID, a topic description, a question, and a Markdown answer in English, Hindi, and Hinglish. The `{{dates}}` token reads from the localized `datesLabel`. Record the source of each added fact. Keep answers concise and maintain the three language versions together.

Set `actions.registration`, `actions.domains`, and `actions.schedule` to verified absolute HTTPS URLs when available. A shortcut with a null URL asks its FAQ question. The organiser shortcut uses the configured `mailto:` address. Update the contact FAQ if the address changes. The knowledge base uses the supplied HackSync 3.0 draft brochure for dates, schedule, venue, registration deadline, eligibility, domains, rules, and contact information. The draft leaves the prize pool and application URL open.

Gemini classifies the question into allowlisted topic IDs and chooses a reply language. The server assembles and streams the corresponding knowledge-base text as NDJSON. The server and widget share the same local FAQ fallback. There is no database or vector index.

## Verify

```sh
npm test
npm run typecheck
npm run build
```

The tests cover input bounds, origin handling, rate limits, the response stream, language selection, Gemini failure, and injection resistance. For a deployment smoke test, open the widget from an allowed embedding site, ask for the dates, and verify the same flow with the API key unset. After adding the real key, check that a supported question receives an answer without the FAQ mode indicator. [Gemini API reference](https://aistudio.google.com/api-reference/generate-content/generate-content)
