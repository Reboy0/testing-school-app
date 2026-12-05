import { onTestFinished } from "vitest";

/**
 * Registers an undo step for state the current test created. Steps run last-in-first-out after the test, also when it
 * fails, and a failing step fails the test. Undo steps must be idempotent: the action under test may already have
 * removed the entity.
 */
export function registerCleanup(label: string, undo: () => Promise<unknown>): void {
  onTestFinished(async () => {
    try {
      await undo();
    } catch (error) {
      throw new Error(`cleanup "${label}" failed: ${(error as Error).message}`, { cause: error });
    }
  });
}
