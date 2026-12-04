import type { ProfileDto } from "@school/api-client";

// Bodies exactly as the API answers them, for suites that fake the backend (frontend MSW tests) or compare a real
// response against its documented shape.

export function profileDto(overrides: Partial<ProfileDto> = {}): ProfileDto {
  return {
    id: "usr_1",
    email: "dana@example.com",
    name: "Dana",
    phone: null,
    role: "USER",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

export function emptyCartDto() {
  return { id: null, itemCount: 0, lines: [], subtotalCents: 0, discountCents: 0, payableCents: 0 };
}

/** The error body every API error carries (NFR-ERR-01). */
export function errorDto(code: string, message: string, fieldErrors: Record<string, string[]> | null = null) {
  return { code, message, fieldErrors };
}
