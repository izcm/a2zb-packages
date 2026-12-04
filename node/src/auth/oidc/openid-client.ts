import * as client from "openid-client";

import type { OidcIdentity } from "@a2zb/types";

import { readEnvOrThrow } from "../../config/env.js";

type ReadEnv = (name: string) => string;

// reads `${provider}_OIDC_ISSUER`, `${provider}_CLIENT_ID` and
// `${provider}_CLIENT_SECRET`, eg. MSFT_OIDC_ISSUER
export async function getOidcConfig(
  provider: string,
  readEnv: ReadEnv = readEnvOrThrow,
) {
  const server = new URL(readEnv(`${provider}_OIDC_ISSUER`));
  const clientId = readEnv(`${provider}_CLIENT_ID`);
  const clientSecret = readEnv(`${provider}_CLIENT_SECRET`);

  return client.discovery(server, clientId, clientSecret);
}

export async function createOidcAuthRequest(
  provider: string,
  redirectUri: string,
  {
    scope = "openid email",
    readEnv = readEnvOrThrow,
  }: { scope?: string; readEnv?: ReadEnv } = {},
) {
  const config = await getOidcConfig(provider, readEnv);

  const codeVerifier = client.randomPKCECodeVerifier();

  const codeChallenge = await client.calculatePKCECodeChallenge(codeVerifier);

  const state = client.randomState();

  const parameters = {
    redirect_uri: redirectUri,
    scope,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    state,
  };

  const redirectTo = client.buildAuthorizationUrl(config, parameters);

  return {
    redirectTo,
    codeVerifier,
    state,
  };
}

export async function handleOidcCallback(
  provider: string,
  receivedCallback: URL,
  codeVerifier: string,
  expectedState: string,
  { readEnv = readEnvOrThrow }: { readEnv?: ReadEnv } = {},
): Promise<OidcIdentity> {
  const config = await getOidcConfig(provider, readEnv);

  const tokens = await client.authorizationCodeGrant(config, receivedCallback, {
    pkceCodeVerifier: codeVerifier,
    expectedState,
  });

  const claims = tokens.claims();

  if (!claims) {
    throw new Error("OIDC provider did not return ID token claims");
  }

  return {
    subject: claims.sub,
    email: typeof claims.email === "string" ? claims.email : undefined,
  };
}
