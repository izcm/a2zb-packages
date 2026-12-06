import type { MessageRequest } from "../types.js";

// payload is opaque here — each use case's builder validates and extracts
// whatever fields it actually needs, throwing if the shape is wrong.
export type Builder<TPorts, TChannel extends string> = (
  ports: TPorts,
  args: { payload: Record<string, unknown>; channel: TChannel },
) => Promise<MessageRequest<TChannel>[]>;

// one builder per use case (eg. "eu-inspection-reminder")
export type Builders<
  TPorts,
  TUseCase extends string,
  TChannel extends string,
> = Record<TUseCase, Builder<TPorts, TChannel>>;

// TPorts = whatever the app's builders need to read (eg. vehicles, employees)
export function makeMessageBuilder<
  TPorts,
  TUseCase extends string,
  TChannel extends string,
>(ports: TPorts, builders: Builders<TPorts, TUseCase, TChannel>) {
  async function buildMessages(
    payload: Record<string, unknown>,
    channel: TChannel,
    useCase: TUseCase,
  ) {
    return builders[useCase](ports, { payload, channel });
  }

  return { buildMessages };
}
