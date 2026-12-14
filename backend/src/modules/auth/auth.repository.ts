import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { users } from '../../db/schema.js';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
}

export const authRepository = {
  findByEmail: async (email: string): Promise<UserRecord | null> => {
    const [row] = await db
      .select({ id: users.id, email: users.email, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return row ?? null;
  },

  create: async (email: string, passwordHash: string): Promise<{ id: string; email: string }> => {
    const [row] = await db
      .insert(users)
      .values({ email, passwordHash })
      .returning({ id: users.id, email: users.email });
    if (!row) {
      throw new Error('Insert into users returned no row.');
    }
    return row;
  },
};