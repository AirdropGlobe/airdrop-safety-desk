# Airdrop Safety Desk

Open agentic website prototype for the Cognizant Open Agentic Web Challenge.

## Run locally
Serve this folder with any static server and open index.html. Local fallback mode needs no key and makes no network call beyond loading the network json.

## Public artifacts
agent-manifest.json indexes the network. airdrop_safety.network.json is the data only agent graph. runtime/runtime.js validates and runs the graph in the browser, registers read only site actions, enforces invocation limits, supports visitor BYOK through an OpenAI compatible endpoint, and loads peer manifests only after visitor consent.

## Safety
No seed phrase, private key, password, approval, deposit, or transaction is requested. Keys stay in page memory.

## Still needed before submission
Public HTTPS hosting with CORS on json artifacts, Devpost registration and submission, English description, screenshots, and a public YouTube demo under two minutes.
