import path from "path";
import dotenv from "dotenv";
import { hashPassword } from "../lib/auth/password";
import { createServiceClient } from "../lib/supabase/server";

dotenv.config({ path: path.join(__dirname, "..", ".env.local") });

async function seedAccount(
  username: string | undefined,
  password: string | undefined,
  displayName: string,
) {
  if (!username || !password) return;
  const supabase = createServiceClient();
  const password_hash = await hashPassword(password);
  const { error } = await supabase
    .from("staff_users")
    .upsert(
      { username, password_hash, display_name: displayName, is_active: true },
      { onConflict: "username" },
    );
  if (error) {
    console.error(`Failed to seed ${username}:`, error.message);
  } else {
    console.log(`Seeded staff account: ${username}`);
  }
}

async function main() {
  await seedAccount(process.env.STAFF_SEED_USERNAME_1, process.env.STAFF_SEED_PASSWORD_1, "Staff 1");
  await seedAccount(process.env.STAFF_SEED_USERNAME_2, process.env.STAFF_SEED_PASSWORD_2, "Staff 2");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
