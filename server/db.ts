import { eq, and, or, gte, lte, like, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  patients,
  doctors,
  appointments,
  medicalRecords,
  prescriptions,
  invoices,
  medicines,
  departments,
  doctorSchedules,
  beds,
  labResults,
  activityLog,
  invoiceItems,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  console.log("[Database] getDb called. DATABASE_URL is:", !!process.env.DATABASE_URL);
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
      console.log("[Database] drizzle() succeeded");
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "Admin";
      updateSet.role = "Admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Patient queries
export async function createPatient(data: typeof patients.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(patients).values(data);
  return result;
}

export async function getPatientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(patients)
    .where(eq(patients.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPatientByPatientId(patientId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(patients)
    .where(eq(patients.patientId, patientId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function searchPatients(query: string, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  const searchTerm = `%${query}%`;
  return await db
    .select()
    .from(patients)
    .where(
      or(
        like(patients.firstName, searchTerm),
        like(patients.lastName, searchTerm),
        like(patients.patientId, searchTerm),
        like(patients.phone, searchTerm),
        like(patients.email, searchTerm)
      )
    )
    .limit(limit);
}

export async function getAllPatients(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(patients)
    .orderBy(desc(patients.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updatePatient(id: number, data: Partial<typeof patients.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(patients).set(data).where(eq(patients.id, id));
}

// Doctor queries
export async function getDoctorById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(doctors).where(eq(doctors.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getDoctorByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(doctors)
    .where(eq(doctors.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllDoctors(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(doctors)
    .orderBy(desc(doctors.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getDoctorsByDepartment(departmentId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(doctors)
    .where(eq(doctors.departmentId, departmentId));
}

export async function createDoctor(data: typeof doctors.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(doctors).values(data);
}

export async function updateDoctor(id: number, data: Partial<typeof doctors.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(doctors).set(data).where(eq(doctors.id, id));
}

// Appointment queries
export async function createAppointment(data: typeof appointments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(appointments).values(data);
}

export async function getAppointmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAppointmentsByPatient(patientId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(appointments)
    .where(eq(appointments.patientId, patientId))
    .orderBy(desc(appointments.appointmentDate));
}

export async function getAppointmentsByDoctor(doctorId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(appointments)
    .where(eq(appointments.doctorId, doctorId))
    .orderBy(desc(appointments.appointmentDate));
}

export async function getAppointmentsByDate(date: Date) {
  const db = await getDb();
  if (!db) return [];

  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return await db
    .select()
    .from(appointments)
    .where(
      and(
        gte(appointments.appointmentDate, startOfDay),
        lte(appointments.appointmentDate, endOfDay)
      )
    );
}

export async function updateAppointment(
  id: number,
  data: Partial<typeof appointments.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(appointments).set(data).where(eq(appointments.id, id));
}

// Medical Records queries
export async function createMedicalRecord(data: typeof medicalRecords.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(medicalRecords).values(data);
}

export async function getMedicalRecordsByPatient(patientId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(medicalRecords)
    .where(eq(medicalRecords.patientId, patientId))
    .orderBy(desc(medicalRecords.visitDate));
}

export async function getMedicalRecordById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(medicalRecords)
    .where(eq(medicalRecords.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Prescription queries
export async function createPrescription(data: typeof prescriptions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(prescriptions).values(data);
}

export async function getPrescriptionsByMedicalRecord(medicalRecordId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(prescriptions)
    .where(eq(prescriptions.medicalRecordId, medicalRecordId));
}

export async function getPrescriptionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(prescriptions)
    .where(eq(prescriptions.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePrescription(
  id: number,
  data: Partial<typeof prescriptions.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(prescriptions).set(data).where(eq(prescriptions.id, id));
}

// Medicine/Pharmacy queries
export async function getMedicineById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(medicines)
    .where(eq(medicines.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllMedicines(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(medicines)
    .orderBy(desc(medicines.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function searchMedicines(query: string) {
  const db = await getDb();
  if (!db) return [];

  const searchTerm = `%${query}%`;
  return await db
    .select()
    .from(medicines)
    .where(
      or(
        like(medicines.name, searchTerm),
        like(medicines.genericName, searchTerm),
        like(medicines.manufacturer, searchTerm)
      )
    );
}

export async function getLowStockMedicines(minStockLevel?: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(medicines)
    .where(lte(medicines.quantity, minStockLevel ? minStockLevel : medicines.minStockLevel));
}

export async function createMedicine(data: typeof medicines.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(medicines).values(data);
}

export async function updateMedicine(id: number, data: Partial<typeof medicines.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(medicines).set(data).where(eq(medicines.id, id));
}

// Invoice queries
export async function createInvoice(data: typeof invoices.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(invoices).values(data);
}

export async function getInvoiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getInvoicesByPatient(patientId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(invoices)
    .where(eq(invoices.patientId, patientId))
    .orderBy(desc(invoices.invoiceDate));
}

export async function getInvoicesByStatus(status: "paid" | "pending" | "overdue") {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(invoices)
    .where(eq(invoices.paymentStatus, status));
}

export async function updateInvoice(id: number, data: Partial<typeof invoices.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(invoices).set(data).where(eq(invoices.id, id));
}

// Invoice Items queries
export async function createInvoiceItem(data: typeof invoiceItems.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(invoiceItems).values(data);
}

export async function getInvoiceItems(invoiceId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(invoiceItems)
    .where(eq(invoiceItems.invoiceId, invoiceId));
}

// Department queries
export async function getDepartmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(departments)
    .where(eq(departments.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllDepartments() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(departments).orderBy(asc(departments.name));
}

export async function createDepartment(data: typeof departments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(departments).values(data);
}

// Doctor Schedule queries
export async function getDoctorSchedules(doctorId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(doctorSchedules)
    .where(eq(doctorSchedules.doctorId, doctorId));
}

export async function createDoctorSchedule(data: typeof doctorSchedules.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(doctorSchedules).values(data);
}

// Bed queries
export async function getBedById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(beds).where(eq(beds.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getBedsByDepartment(departmentId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(beds).where(eq(beds.departmentId, departmentId));
}

export async function getOccupiedBedCount() {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select()
    .from(beds)
    .where(eq(beds.isOccupied, true));
  return result.length;
}

export async function getTotalBedCount() {
  const db = await getDb();
  if (!db) return 0;

  const result = await db.select().from(beds);
  return result.length;
}

export async function updateBed(id: number, data: Partial<typeof beds.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(beds).set(data).where(eq(beds.id, id));
}

// Lab Results queries
export async function createLabResult(data: typeof labResults.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(labResults).values(data);
}

export async function getLabResultsByMedicalRecord(medicalRecordId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(labResults)
    .where(eq(labResults.medicalRecordId, medicalRecordId));
}

// Activity Log queries
export async function createActivityLog(data: typeof activityLog.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(activityLog).values(data);
}

export async function getRecentActivity(limit = 20) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(activityLog)
    .orderBy(desc(activityLog.createdAt))
    .limit(limit);
}

// Dashboard KPI queries
export async function getTotalPatientCount() {
  const db = await getDb();
  if (!db) return 0;

  const result = await db.select().from(patients);
  return result.length;
}

export async function getTodayAppointmentCount() {
  const db = await getDb();
  if (!db) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const result = await db
    .select()
    .from(appointments)
    .where(
      and(
        gte(appointments.appointmentDate, today),
        lte(appointments.appointmentDate, tomorrow)
      )
    );
  return result.length;
}

export async function getRevenueSummary() {
  const db = await getDb();
  if (!db) return { total: 0, paid: 0, pending: 0, overdue: 0 };

  const paidInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.paymentStatus, "paid"));

  const pendingInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.paymentStatus, "pending"));

  const overdueInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.paymentStatus, "overdue"));

  const totalPaid = paidInvoices.reduce((sum, inv) => sum + parseFloat(inv.total.toString()), 0);
  const totalPending = pendingInvoices.reduce(
    (sum, inv) => sum + parseFloat(inv.total.toString()),
    0
  );
  const totalOverdue = overdueInvoices.reduce(
    (sum, inv) => sum + parseFloat(inv.total.toString()),
    0
  );

  return {
    total: totalPaid + totalPending + totalOverdue,
    paid: totalPaid,
    pending: totalPending,
    overdue: totalOverdue,
  };
}

// User management queries
export async function getAllUsers(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateUserRole(userId: number, role: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(users).set({ role: role as any }).where(eq(users.id, userId));
}

export async function updateUserDepartment(userId: number, departmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(users).set({ departmentId }).where(eq(users.id, userId));
}

export async function deactivateUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(users).set({ isActive: false }).where(eq(users.id, userId));
}

// Hospital profile queries
export async function getHospitalStats() {
  const db = await getDb();
  if (!db) return null;

  const totalPatients = await getTotalPatientCount();
  const totalDoctors = await db.select().from(doctors);
  const totalStaff = await db.select().from(users);
  const totalDepartments = await db.select().from(departments);
  const totalBeds = await getTotalBedCount();
  const occupiedBeds = await getOccupiedBedCount();

  return {
    totalPatients,
    totalDoctors: totalDoctors.length,
    totalStaff: totalStaff.length,
    totalDepartments: totalDepartments.length,
    totalBeds,
    occupiedBeds,
  };
}
