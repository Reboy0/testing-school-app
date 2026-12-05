import type { Db } from "#client/db";

// A guest cart belongs to no user, so deleting the test's user never removes it. Suites delete the guest cart their
// browser started by its token (the `cart_token` cookie). Its lines go with it (onDelete: Cascade). Idempotent: a cart
// that signing in already moved onto an account, or merged and deleted, matches nothing.
export async function deleteGuestCartByToken(db: Db, token: string): Promise<void> {
  await db.query(`DELETE FROM "Cart" WHERE token = $1 AND "userId" IS NULL`, [token]);
}
