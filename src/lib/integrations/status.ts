import "server-only";

export type LiveSourceState = "live" | "needs-credentials" | "needs-agreement" | "unsupported" | "error";

export interface LiveSourceStatus {
  id: string;
  name: string;
  state: LiveSourceState;
  detail: string;
  credentials: string[];
}

function present(name: string) {
  return Boolean(process.env[name]?.trim());
}

export function ebayConfigured() {
  return present("EBAY_MOTORS_CLIENT_ID") && present("EBAY_MOTORS_CLIENT_SECRET");
}

export function autotraderConfigured() {
  return present("AUTOTRADER_API_KEY") && present("AUTOTRADER_API_SECRET");
}

export function dvlaConfigured() {
  return present("DVLA_VES_API_KEY");
}

export function motConfigured() {
  return (
    present("DVSA_MOT_API_KEY") &&
    present("DVSA_MOT_CLIENT_ID") &&
    present("DVSA_MOT_CLIENT_SECRET") &&
    present("DVSA_MOT_TOKEN_URL")
  );
}

export function liveSourceStatuses(): LiveSourceStatus[] {
  return [
    {
      id: "ebay-motors",
      name: "eBay Motors",
      state: ebayConfigured() ? "live" : "needs-credentials",
      detail: ebayConfigured()
        ? "Official eBay Browse API is configured for EBAY_GB vehicle search."
        : "Live eBay Motors search needs an eBay developer application and production Browse API access.",
      credentials: ["EBAY_MOTORS_CLIENT_ID", "EBAY_MOTORS_CLIENT_SECRET"],
    },
    {
      id: "autotrader",
      name: "AutoTrader",
      state: autotraderConfigured() ? "live" : "needs-agreement",
      detail: autotraderConfigured()
        ? "AutoTrader Connect credentials are configured."
        : "Live AutoTrader adverts need an AutoTrader Connect agreement, API key, and secret.",
      credentials: ["AUTOTRADER_API_KEY", "AUTOTRADER_API_SECRET"],
    },
    {
      id: "copart",
      name: "Copart",
      state: "needs-agreement",
      detail: "Copart UK has no public catalogue API. Live lots need a commercial agreement. Public pages are not scraped.",
      credentials: ["COPART_API_CLIENT_ID", "COPART_API_CLIENT_SECRET"],
    },
    {
      id: "bca",
      name: "BCA",
      state: "needs-agreement",
      detail: "BCA catalogue access needs a buyer agreement. Public pages are not scraped.",
      credentials: ["BCA_API_CLIENT_ID", "BCA_API_CLIENT_SECRET"],
    },
    {
      id: "iaa",
      name: "IAA",
      state: "needs-agreement",
      detail: "IAA UK access needs a commercial agreement. Public pages are not scraped.",
      credentials: ["IAA_API_CLIENT_ID", "IAA_API_CLIENT_SECRET"],
    },
    {
      id: "synetiq",
      name: "SYNETIQ",
      state: "needs-agreement",
      detail: "SYNETIQ access needs a commercial agreement. Public pages are not scraped.",
      credentials: [],
    },
    {
      id: "facebook",
      name: "Facebook Marketplace",
      state: "unsupported",
      detail: "Facebook Marketplace has no supported third-party listing API. Use the original listing link or a user-submitted URL.",
      credentials: [],
    },
    {
      id: "motors",
      name: "Motors.co.uk",
      state: "unsupported",
      detail: "No supported integration. Use original listing links, user-submitted URLs, or manual import.",
      credentials: [],
    },
    {
      id: "gumtree",
      name: "Gumtree",
      state: "unsupported",
      detail: "No supported integration. Do not scrape behind login, CAPTCHA, or anti-bot controls.",
      credentials: [],
    },
    {
      id: "cargurus",
      name: "CarGurus",
      state: "needs-agreement",
      detail: "CarGurus data access needs a commercial agreement.",
      credentials: [],
    },
    {
      id: "pistonheads",
      name: "PistonHeads",
      state: "unsupported",
      detail: "No supported integration. Use original listing links or user-submitted URLs.",
      credentials: [],
    },
    {
      id: "rac-cars",
      name: "RAC Cars",
      state: "unsupported",
      detail: "No supported public listing API. Use original listing links or user-submitted URLs.",
      credentials: [],
    },
    {
      id: "aa-cars",
      name: "AA Cars",
      state: "unsupported",
      detail: "No supported public listing API. Use original listing links or user-submitted URLs.",
      credentials: [],
    },
    {
      id: "carwow",
      name: "Carwow",
      state: "needs-agreement",
      detail: "Carwow data access needs a partnership.",
      credentials: [],
    },
    {
      id: "exchange-mart",
      name: "Exchange and Mart",
      state: "unsupported",
      detail: "No supported integration. Use original listing links or user-submitted URLs.",
      credentials: [],
    },
  ];
}
