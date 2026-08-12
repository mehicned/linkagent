// Read on the server only, but kept out of plans.ts so callers that just need
// the flag do not drag the database layer along with it.
export function billingEnforced(): boolean {
  return process.env.BILLING_ENFORCED === "1";
}
