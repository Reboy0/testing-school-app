import { PrismaService } from "@src/prisma/prisma.service";
import { getService } from "@test/api/setup/app";

// native: the app has no way to delete an account. Deleting the user cascades to its tokens, addresses, cart and
// reports (schema.prisma, onDelete: Cascade). deleteMany keeps the undo step idempotent.
export async function deleteUser(id: string): Promise<void> {
  await getService(PrismaService).user.deleteMany({ where: { id } });
}
