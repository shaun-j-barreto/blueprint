import { PrismaClient } from "./generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL ?? "";

/**
 * Extracts the host so TLS can be decided without string-matching the whole
 * URL (which would also match a password containing "localhost", for example).
 */
const readHostname = (connectionString: string): string => {
  try {
    return new URL(connectionString).hostname.replace(/^\[|\]$/g, "");
  } catch {
    return "";
  }
};

const databaseHost = readHostname(databaseUrl);

// Loopback never uses TLS, and neither does Compose, where the database is
// reached over the private network via the `db` service name.
const isLocalDatabase = ["localhost", "127.0.0.1", "::1", "db"].includes(
  databaseHost,
);

// RDS commonly presents a certificate chain the default store does not trust.
const isRDS = /(^|\.)rds\.amazonaws\.com$/.test(databaseHost);

// Managed providers (Neon included) require TLS. Setting it explicitly means a
// connection string without `sslmode` still cannot fall back to plaintext.
const ssl = isLocalDatabase ? false : { rejectUnauthorized: !isRDS };

const pool = new pg.Pool({ connectionString: databaseUrl, ssl });
const adapter = new PrismaPg(pool);

// Instantiate the client with the required adapter option
export const prisma = new PrismaClient({ adapter });
