# Activating real integrations

Never store marketplace passwords. Never bypass authentication, CAPTCHAs, paywalls, or anti-bot controls. A DEMO connection is sample data, not a live account.

## Official API or OAuth — architecture prepared

| Source | What is required |
| --- | --- |
| AutoTrader | AutoTrader Connect agreement, `AUTOTRADER_API_KEY`, and `AUTOTRADER_API_SECRET` |
| eBay Motors | Developer application, `EBAY_MOTORS_CLIENT_ID`, `EBAY_MOTORS_CLIENT_SECRET`, and production Browse API access |
| DVLA Vehicle Enquiry | `DVLA_VES_API_KEY` from the DVLA developer portal |
| DVSA MOT History | Approved MOT History API credentials, including `DVSA_MOT_TOKEN_URL` |
| MotorCheck / HPI | Licensed history contract and API key |

Set the matching variables in `.env.example`. Until they exist, search continues to show labelled sample listings, live genuine counts stay at zero, and history checks mark official fields unavailable rather than inventing a report.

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
