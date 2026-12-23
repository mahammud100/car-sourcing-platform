# Activating real integrations

Never store marketplace passwords. Never bypass authentication, CAPTCHAs, paywalls, or anti-bot controls. A DEMO connection is sample data, not a live account.

## Official API or OAuth — architecture prepared

| Source | What is required |
| --- | --- |
| AutoTrader | Partner / Connect API commercial agreement and API key |
| eBay Motors | Developer application, OAuth consent, production keys |
| DVSA MOT History | Approved MOT History API credentials |
| MotorCheck / HPI | Licensed history contract and API key |

Set the matching variables in `.env.example`. Until they exist, the UI shows sample MOT extracts and marks finance/stolen checks unavailable.

## Commercial agreement required

Copart, BCA, IAA, SYNETIQ, Manheim, Aston Barclay, Carwow, and CarGurus need a commercial agreement before live catalogue, fee, or bidding access.

Live bidding additionally needs:

- Explicit user confirmation
- Authorised marketplace account
- Marketplace bidding rules

The demo only records simulated bids.

## No supported integration

Motors.co.uk, Gumtree, PistonHeads, and Exchange and Mart use:

- Public listing discovery where permitted
- User-submitted URLs
- Manual import
- Links to the original listing

## Fee schedules

Calculator defaults use labelled DEMO fee assumptions. Replace them with marketplace-published or user-supplied figures before treating a max bid as operational.
