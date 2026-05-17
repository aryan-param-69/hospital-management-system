import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { users, departments, doctors } from "./drizzle/schema";

async function seed() {
  const url = process.env.DATABASE_URL || 'mysql://Ng5u3564NWebaKv.root:6sJqL2P1I8i8iMHd8hym@gateway06.us-east-1.prod.aws.tidbcloud.com:4000/dG5jpYM6x2CxDWBSeGpTHM?ssl={"rejectUnauthorized":true}';
  const connection = await mysql.createConnection(url);
  const db = drizzle(connection);

  // 1. Create a User (for the doctor)
  const [userResult] = await db.insert(users).values({
    openId: "DOC-001",
    name: "Dr. Gregory House",
    email: "house@hospital.local",
    role: "Doctor",
  });
  const userId = (userResult as any).insertId;

  // 2. Create a Department
  const [deptResult] = await db.insert(departments).values({
    name: "Diagnostics",
    description: "Diagnostic Medicine",
  });
  const departmentId = (deptResult as any).insertId;

  // 3. Create a Doctor
  await db.insert(doctors).values({
    userId,
    specialization: "Diagnostic Medicine",
    licenseNumber: "LIC-12345",
    departmentId,
    consultationFee: "500.00",
  });

  console.log("Seeded successfully: 1 Doctor, 1 Department");
  await connection.end();
}

seed().catch(console.error);
