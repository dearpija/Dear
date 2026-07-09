import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

// A pre-computed hash of an arbitrary string, used only to keep bcrypt's timing constant
// when the username doesn't exist — otherwise a nonexistent-user request returns near-
// instantly while a real-user wrong-password request takes ~100ms, letting an attacker
// enumerate valid usernames by measuring response time.
const DUMMY_HASH = "$2b$12$J.eG46j589GDF6ocQVRSKuvDI.ddI3KiGpDFItwXzeboxQTYADT0K";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Same as verifyPassword, but always takes the same amount of time even when there's no
 * real hash to check against (pass null for a nonexistent username). */
export async function verifyPasswordTimingSafe(
  password: string,
  hash: string | null | undefined,
): Promise<boolean> {
  const result = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return hash ? result : false;
}
