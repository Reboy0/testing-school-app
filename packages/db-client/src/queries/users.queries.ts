import type { Db } from "#client/db";

// The app has no endpoint that deletes an account, so suites remove the users they registered here. Deleting a user
// cascades to its sessions, addresses, cart and reports (apps/api/prisma/schema.prisma, onDelete: Cascade).
export async function deleteUserById(db: Db, id: string): Promise<void> {
  await db.query(`DELETE FROM "User" WHERE id = $1`, [id]);
}
