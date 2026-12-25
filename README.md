# SupplyProof

**Check supplier bills against what actually arrived.**

SupplyProof helps a shopkeeper compare a purchase order, delivery slip and invoice. If a supplier bills for 12 boxes and delivers 11, the app shows the matching evidence and prepares a dispute for the shopkeeper to review.

Repository: https://github.com/Chantichalla/supplyproof

[Open the live comparison](https://supplyproof-mu.vercel.app)

## Sarvam products

The app includes a local quantity and price calculator, a review screen and server-side Sarvam integrations. Nine products were tested using a synthetic invoice and generated speech. Voice Agents and Cowork require additional setup.

| Product | Intended use |
|---|---|
| Document AI | Extract invoice numbers, quantities and line items with page references. |
| Token Factory | Read difficult delivery-slip photos using an image-capable model. |
| Sarvam 105B | Match item descriptions and draft an evidence-linked dispute. |
| Sarvam Prism | Score predefined discrepancy categories such as shortage, price mismatch and unclear. |
| Saaras | Transcribe a shopkeeper's spoken correction. |
| Dictate | Turn spoken observations into an editable case note. |
| Mayura / Sarvam Translate | Translate the reviewed case into the user's preferred language. |
| Bulbul | Read the proposed discrepancy and next step aloud. |
| Voice Agents | Collect missing details through a conversation and call the case API after approval. |
| Cowork | Run an authorised recurring review of unresolved cases. |
| Content Studio | Dub an authorised supplier explanation for a multilingual review. |

## How a case works

1. Add an order, delivery slip and invoice.
2. Review extracted items and resolve uncertain matches.
3. Compare confirmed quantities and prices using ordinary code.
4. Review the evidence and approve the draft claim.
5. Track the case until the supplier responds.

## Demo scenario

An order requests 12 boxes. The delivery slip records 11 and the invoice charges for 12. SupplyProof highlights the difference. If the documents use different units, the operator confirms the conversion before a claim is prepared.

## Build status

Run locally with Node.js 22 or later.

```sh
node --test
node server.mjs
```

Open http://127.0.0.1:3000. The sample compares 12 billed boxes with 11 received at ₹250 each. For a matching delivery, enter 2 received and a conversion factor of 6.

Copy `.env.example` to `.env` and set `SARVAM_API_KEY` for document, model and speech requests. Restart the server after changing configuration. The case activity list records successful requests and elapsed time. Review extracted text and confirm quantities manually before drafting a claim.

Voice Agents requires a configured agent and separate credentials. The server can request a session at `/api/voice-agent`. A browser audio client is still needed. Cowork requires a configured connector pointing to the reachable `/api/mcp` endpoint. Its comparison tool accepts confirmed quantities in the same unit. Dubbing requires permission from the recording owner.

The local calculator and MCP comparison have automated tests. The hosted sample comparison has been verified. The synthetic invoice was read by Document AI and Token Factory, classified by Prism and reviewed by Sarvam 105B. Saaras and Dictate transcribed generated speech. Translate, Bulbul and Content Studio produced a translated message, speech and a Telugu audio export. The leaderboard update is subject to review.

## Privacy

Use synthetic documents in public demos. Keep API keys on the server in environment variables. Never commit customer documents or credentials.

## Resources

- [Sarvam API documentation](https://docs.sarvam.ai/)
- [Document AI](https://docs.sarvam.ai/doc-ai/extract/overview)
- [Hackathon rules](https://www.sarvam.ai/year-end-hackathon)


