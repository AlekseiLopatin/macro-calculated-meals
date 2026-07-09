// No official TypeScript types are published for the "omise" npm package,
// so this declares the minimal shape actually used by src/app/api/checkout.
declare module "omise" {
  interface OmiseCharge {
    id: string;
    status: "successful" | "failed" | "pending" | "expired";
    source?: {
      scannable_code?: {
        image?: {
          download_uri?: string;
        };
      };
    };
  }

  interface OmiseSource {
    id: string;
  }

  interface OmiseClient {
    charges: {
      create(params: {
        amount: number;
        currency: string;
        card?: string;
        source?: string;
      }): Promise<OmiseCharge>;
    };
    sources: {
      create(params: { amount: number; currency: string; type: string }): Promise<OmiseSource>;
    };
  }

  function Omise(config: { secretKey: string }): OmiseClient;
  export = Omise;
}
