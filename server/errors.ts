import type { ApiErrorCode } from "../lib/api/types";
export class BackendError extends Error {
  constructor(
    public code: ApiErrorCode,
    message: string,
    public status = 400,
    public retryable = false,
  ) {
    super(message);
  }
}
export function requireValue(
  condition: unknown,
  code: ApiErrorCode,
  message: string,
  status = 400,
  retryable = false,
): asserts condition {
  if (!condition) throw new BackendError(code, message, status, retryable);
}

export function checkSpeakerCount(count: number, maximum = 4) {
  requireValue(
    count <= maximum,
    "INVALID_REQUEST",
    `Detected ${count} speakers. Choose a clip with ${maximum === 1 ? "one speaker" : `at most ${maximum} speakers`}.`,
    422,
  );
}
