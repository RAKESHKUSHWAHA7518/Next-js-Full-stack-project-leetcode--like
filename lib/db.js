// import { PrismaClient } from "@prisma/client";


// const globalForPrisma = globalThis;

// export const db =
//   globalForPrisma.prisma || new PrismaClient();

// if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

// Initialize the database connection pool using your env variable
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
});

// Pass the pool to the Prisma adapter
const adapter = new PrismaPg(pool);

const globalForPrisma = global;

// Initialize the Prisma Client WITH the adapter
export const db =
  globalForPrisma.prisma ||
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}