import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const query = (text, params) => pool.query(text, params);

export const ensureDatabaseExists = async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured");
  }

  const targetUrl = new URL(databaseUrl);
  const targetDatabase = targetUrl.pathname.replace("/", "");

  if (!targetDatabase) {
    throw new Error("DATABASE_URL is missing a database name");
  }

  const adminUrl = new URL(databaseUrl);
  adminUrl.pathname = "/postgres";

  const adminClient = new pg.Client({
    connectionString: adminUrl.toString(),
  });

  await adminClient.connect();

  try {
    const existsResult = await adminClient.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [targetDatabase],
    );

    if (existsResult.rowCount === 0) {
      const escapedName = targetDatabase.replace(/"/g, '""');
      await adminClient.query(`CREATE DATABASE "${escapedName}"`);
      console.log(`Created database: ${targetDatabase}`);
    }
  } finally {
    await adminClient.end();
  }
};
