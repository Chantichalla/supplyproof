# SupplyProof

**Check supplier bills against what actually arrived.**

SupplyProof helps a shopkeeper compare a purchase order, delivery slip and invoice. If a supplier bills for 12 boxes and delivers 11, the app shows the matching evidence and prepares a dispute for the shopkeeper to review.

Repository: https://github.com/Chantichalla/supplyproof

## Sarvam products

The following integrations are planned. The repository currently contains the project specification and ignore rules. No API calls or leaderboard product credits have been verified yet.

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

Initial repository setup. The application, live deployment, demo and API integrations are pending. Product usage will be documented with actual request results as features are implemented.

## Privacy

Use synthetic documents in public demos. Keep API keys on the server in environment variables. Never commit customer documents or credentials.

## Resources

- [Sarvam API documentation](https://docs.sarvam.ai/)
- [Document AI](https://docs.sarvam.ai/doc-ai/extract/overview)
- [Hackathon rules](https://www.sarvam.ai/year-end-hackathon)
