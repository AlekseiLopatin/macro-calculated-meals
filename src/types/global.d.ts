// Omise.js (https://cdn.omise.co/omise.js) attaches itself to window rather
// than shipping an npm package — this is the minimal client-side shape used
// by CheckoutView for card tokenization.
interface OmiseCardParams {
  name: string;
  number: string;
  expiration_month: string;
  expiration_year: string;
  security_code: string;
}

interface OmiseTokenResponse {
  id: string;
  message?: string;
}

interface OmiseClientSDK {
  setPublicKey(key: string): void;
  createToken(
    type: "card",
    params: OmiseCardParams,
    callback: (statusCode: number, response: OmiseTokenResponse) => void
  ): void;
}

declare global {
  interface Window {
    Omise?: OmiseClientSDK;
  }
}

export {};
