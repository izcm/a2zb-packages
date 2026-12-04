import type { AuthSession, AuthSessionPort } from "@a2zb/types";

import type { GenerateId } from "../../id.js";

type Deps = {
  storage: AuthSessionPort;
  generateId: GenerateId;
  ttlMs?: number;
};

export const makeSessionStore = ({
  storage,
  generateId,
  ttlMs = 60 * 60 * 1000, // 1 hour
}: Deps) => {
  async function create(subject: string): Promise<AuthSession<string>> {
    const session: AuthSession<string> = {
      id: generateId(),
      subject,
      expiresAt: new Date(Date.now() + ttlMs),
    };

    await storage.save(session);

    return session;
  }

  async function get(id: string): Promise<AuthSession<string> | null> {
    const session = await storage.get(id);

    if (!session) return null;

    if (session.expiresAt < new Date()) {
      await storage.delete(id);
      return null;
    }

    return session;
  }

  async function destroy(id: string): Promise<void> {
    await storage.delete(id);
  }

  return { create, get, destroy };
};
