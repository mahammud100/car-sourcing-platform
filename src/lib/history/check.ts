import "server-only";

import { dvlaConfigured, motConfigured } from "../integrations/status";
import { sql } from "../db";

export interface HistoryField {
  label: string;
  value: string;
  kind: "verified" | "unavailable" | "sample";
  source: string;
}

export interface HistoryReport {
  registration: string;
  checkedAt: string;
  verified: boolean;
  summary: string;
  fields: HistoryField[];
}

function unavailable(label: string, reason: string): HistoryField {
  return { label, value: reason, kind: "unavailable", source: "Not connected" };
}

async function dvlaLookup(registration: string) {
  const response = await fetch("https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles", {
    method: "POST",
    headers: {
      "x-api-key": process.env.DVLA_VES_API_KEY!.trim(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ registrationNumber: registration }),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`DVLA enquiry failed (${response.status})`);
  return (await response.json()) as Record<string, unknown>;
}

async function motToken() {
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: process.env.DVSA_MOT_CLIENT_ID!.trim(),
    client_secret: process.env.DVSA_MOT_CLIENT_SECRET!.trim(),
    scope: "https://tapi.dvsa.gov.uk/.default",
  });
  const response = await fetch(process.env.DVSA_MOT_TOKEN_URL!.trim(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) throw new Error(`MOT token request failed (${response.status})`);
  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) throw new Error("MOT token response did not include an access token");
  return payload.access_token;
}

async function motLookup(registration: string) {
  const token = await motToken();
  const response = await fetch(
    `https://history.mot.api.gov.uk/v1/trade/vehicles/registration/${encodeURIComponent(registration)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-API-Key": process.env.DVSA_MOT_API_KEY!.trim(),
        Accept: "application/json",
      },
    },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`MOT history request failed (${response.status})`);
  return (await response.json()) as Record<string, unknown>;
}

export async function runHistoryCheck(registration: string, listingId?: string): Promise<HistoryReport> {
  const vrm = registration.replace(/\s+/g, "").toUpperCase();
  const fields: HistoryField[] = [];
  let verified = false;

  if (dvlaConfigured() && vrm && vrm !== "UNAVAILABLE") {
    const vehicle = await dvlaLookup(vrm);
    if (vehicle) {
      verified = true;
      fields.push(
        { label: "Make", value: String(vehicle.make ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
        { label: "Colour", value: String(vehicle.colour ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
        { label: "Fuel type", value: String(vehicle.fuelType ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
        { label: "Year of manufacture", value: String(vehicle.yearOfManufacture ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
        { label: "Tax status", value: String(vehicle.taxStatus ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
        { label: "MOT status", value: String(vehicle.motStatus ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
        { label: "MOT expiry", value: String(vehicle.motExpiryDate ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
        { label: "Export marked", value: vehicle.markedForExport ? "Yes" : "No", kind: "verified", source: "DVLA VES" },
        { label: "Engine capacity", value: String(vehicle.engineCapacity ?? "Unavailable"), kind: "verified", source: "DVLA VES" },
      );
    } else {
      fields.push(unavailable("DVLA record", "DVLA returned no vehicle for this registration."));
    }
  } else {
    fields.push(
      unavailable("Tax status", "DVLA Vehicle Enquiry Service is not connected."),
      unavailable("MOT expiry", "DVLA Vehicle Enquiry Service is not connected."),
      unavailable("Export status", "DVLA Vehicle Enquiry Service is not connected."),
      unavailable("Vehicle specifications", "DVLA Vehicle Enquiry Service is not connected."),
    );
  }

  if (motConfigured() && vrm && vrm !== "UNAVAILABLE") {
    const history = await motLookup(vrm);
    verified = verified || Boolean(history);
    const tests = Array.isArray(history?.motTests) ? history?.motTests.length : 0;
    fields.push({
      label: "MOT history",
      value: history ? `${tests} official MOT test records returned` : "DVSA returned no MOT history for this registration.",
      kind: history ? "verified" : "unavailable",
      source: "DVSA MOT History API",
    });
    fields.push({
      label: "Mileage history",
      value: history ? "Official MOT mileages are included in the DVSA response." : "Unavailable",
      kind: history ? "verified" : "unavailable",
      source: "DVSA MOT History API",
    });
  } else {
    fields.push(
      unavailable("MOT history", "DVSA MOT History API is not connected."),
      unavailable("Mileage history", "DVSA MOT History API is not connected."),
      unavailable("Mileage discrepancies", "DVSA MOT History API is not connected."),
    );
  }

  fields.push(
    unavailable("Outstanding finance", "A licensed provider such as HPI or MotorCheck is required."),
    unavailable("Stolen marker", "A licensed provider such as HPI or MotorCheck is required."),
    unavailable("Write-off category", "A licensed provider such as HPI or MotorCheck is required."),
    unavailable("Previous keepers", "Keeper history is only shown where a licensed provider supplies it."),
    unavailable("Previous owners", "Owner counts are only shown where a licensed provider supplies them."),
    unavailable("Plate changes", "A licensed history provider is required."),
    unavailable("VIN", "VIN is shown only when the listing or a licensed provider supplies it."),
    unavailable("Outstanding recalls", "Recall data is shown only when an authorised source supplies it."),
  );

  const report: HistoryReport = {
    registration: vrm,
    checkedAt: new Date().toISOString(),
    verified,
    summary: verified
      ? "Verified fields come only from connected official or licensed providers. Unavailable fields are not guessed."
      : "No official history provider is connected, so this report does not present sample data as verified.",
    fields,
  };

  await sql(
    "insert into history_checks (id, listing_id, registration, payload) values ($1, $2, $3, $4::jsonb)",
    [`hc-${Date.now()}`, listingId ?? null, vrm, JSON.stringify(report)],
  );
  return report;
}
