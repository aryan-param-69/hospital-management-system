import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  datetime,
  date,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow with role-based access control.
 * Roles: Admin, Doctor, Receptionist, Pharmacist
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["Admin", "Doctor", "Receptionist", "Pharmacist"]).default("Receptionist").notNull(),
  departmentId: int("departmentId"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Hospital departments
 */
export const departments = mysqlTable("departments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  headId: int("headId"), // References users table
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Department = typeof departments.$inferSelect;
export type InsertDepartment = typeof departments.$inferInsert;

/**
 * Doctor profiles with specializations and schedules
 */
export const doctors = mysqlTable("doctors", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // References users table
  specialization: varchar("specialization", { length: 100 }).notNull(),
  licenseNumber: varchar("licenseNumber", { length: 50 }).notNull().unique(),
  departmentId: int("departmentId").notNull(), // References departments table
  bio: text("bio"),
  photo: varchar("photo", { length: 500 }), // S3 URL
  consultationFee: decimal("consultationFee", { precision: 10, scale: 2 }).default("0"),
  isAvailable: boolean("isAvailable").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Doctor = typeof doctors.$inferSelect;
export type InsertDoctor = typeof doctors.$inferInsert;

/**
 * Doctor availability schedule
 */
export const doctorSchedules = mysqlTable("doctorSchedules", {
  id: int("id").autoincrement().primaryKey(),
  doctorId: int("doctorId").notNull(), // References doctors table
  dayOfWeek: mysqlEnum("dayOfWeek", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]).notNull(),
  startTime: varchar("startTime", { length: 8 }).notNull(), // HH:MM format
  endTime: varchar("endTime", { length: 8 }).notNull(), // HH:MM format
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DoctorSchedule = typeof doctorSchedules.$inferSelect;
export type InsertDoctorSchedule = typeof doctorSchedules.$inferInsert;

/**
 * Patient records
 */
export const patients = mysqlTable("patients", {
  id: int("id").autoincrement().primaryKey(),
  patientId: varchar("patientId", { length: 20 }).notNull().unique(), // Hospital patient ID
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  dateOfBirth: date("dateOfBirth").notNull(),
  gender: mysqlEnum("gender", ["Male", "Female", "Other"]).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 320 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zipCode: varchar("zipCode", { length: 10 }),
  emergencyContactName: varchar("emergencyContactName", { length: 100 }),
  emergencyContactPhone: varchar("emergencyContactPhone", { length: 20 }),
  emergencyContactRelation: varchar("emergencyContactRelation", { length: 50 }),
  insuranceProvider: varchar("insuranceProvider", { length: 100 }),
  insurancePolicyNumber: varchar("insurancePolicyNumber", { length: 50 }),
  bloodType: mysqlEnum("bloodType", ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  allergies: text("allergies"),
  status: mysqlEnum("status", ["Active", "Discharged", "Admitted"]).default("Active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Patient = typeof patients.$inferSelect;
export type InsertPatient = typeof patients.$inferInsert;

/**
 * Appointments
 */
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(), // References patients table
  doctorId: int("doctorId").notNull(), // References doctors table
  departmentId: int("departmentId").notNull(), // References departments table
  appointmentDate: datetime("appointmentDate").notNull(),
  reason: text("reason"),
  notes: text("notes"),
  status: mysqlEnum("status", ["Scheduled", "In Progress", "Completed", "Cancelled"]).default("Scheduled").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

/**
 * Medical records (EHR) - visit notes and clinical data
 */
export const medicalRecords = mysqlTable("medicalRecords", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(), // References patients table
  doctorId: int("doctorId").notNull(), // References doctors table
  appointmentId: int("appointmentId"), // References appointments table
  visitDate: datetime("visitDate").notNull(),
  diagnosis: text("diagnosis"),
  symptoms: text("symptoms"),
  physicalExamination: text("physicalExamination"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MedicalRecord = typeof medicalRecords.$inferSelect;
export type InsertMedicalRecord = typeof medicalRecords.$inferInsert;

/**
 * Prescriptions linked to medical records
 */
export const prescriptions = mysqlTable("prescriptions", {
  id: int("id").autoincrement().primaryKey(),
  medicalRecordId: int("medicalRecordId").notNull(), // References medicalRecords table
  medicineId: int("medicineId").notNull(), // References medicines table
  dosage: varchar("dosage", { length: 100 }).notNull(),
  frequency: varchar("frequency", { length: 100 }).notNull(), // e.g., "3 times daily"
  duration: varchar("duration", { length: 100 }).notNull(), // e.g., "7 days"
  instructions: text("instructions"),
  isDispensed: boolean("isDispensed").default(false).notNull(),
  dispensedDate: datetime("dispensedDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = typeof prescriptions.$inferInsert;

/**
 * Lab results linked to medical records
 */
export const labResults = mysqlTable("labResults", {
  id: int("id").autoincrement().primaryKey(),
  medicalRecordId: int("medicalRecordId").notNull(), // References medicalRecords table
  testName: varchar("testName", { length: 200 }).notNull(),
  testDate: datetime("testDate").notNull(),
  result: text("result"),
  normalRange: varchar("normalRange", { length: 100 }),
  status: mysqlEnum("status", ["Normal", "Abnormal", "Pending"]).default("Pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LabResult = typeof labResults.$inferSelect;
export type InsertLabResult = typeof labResults.$inferInsert;

/**
 * Pharmacy inventory - medicines and stock
 */
export const medicines = mysqlTable("medicines", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  genericName: varchar("genericName", { length: 200 }),
  manufacturer: varchar("manufacturer", { length: 200 }),
  batchNumber: varchar("batchNumber", { length: 50 }),
  expiryDate: date("expiryDate"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull().default("0"),
  quantity: int("quantity").notNull().default(0),
  minStockLevel: int("minStockLevel").notNull().default(10),
  unit: varchar("unit", { length: 50 }).notNull(), // e.g., "tablet", "ml", "vial"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Medicine = typeof medicines.$inferSelect;
export type InsertMedicine = typeof medicines.$inferInsert;

/**
 * Invoices for billing
 */
export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull().unique(),
  patientId: int("patientId").notNull(), // References patients table
  appointmentId: int("appointmentId"), // References appointments table
  invoiceDate: datetime("invoiceDate").notNull(),
  dueDate: date("dueDate"),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull().default("0"),
  tax: decimal("tax", { precision: 12, scale: 2 }).default("0"),
  total: decimal("total", { precision: 12, scale: 2 }).notNull().default("0"),
  paymentStatus: mysqlEnum("paymentStatus", ["paid", "pending", "overdue"]).default("pending").notNull(),
  paymentDate: datetime("paymentDate"),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;

/**
 * Invoice line items
 */
export const invoiceItems = mysqlTable("invoiceItems", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").notNull(), // References invoices table
  description: varchar("description", { length: 255 }).notNull(),
  quantity: int("quantity").notNull().default(1),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull().default("0"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InvoiceItem = typeof invoiceItems.$inferSelect;
export type InsertInvoiceItem = typeof invoiceItems.$inferInsert;

/**
 * Hospital beds and occupancy
 */
export const beds = mysqlTable("beds", {
  id: int("id").autoincrement().primaryKey(),
  bedNumber: varchar("bedNumber", { length: 20 }).notNull().unique(),
  departmentId: int("departmentId").notNull(), // References departments table
  bedType: varchar("bedType", { length: 50 }).notNull(), // e.g., "General", "ICU", "Private"
  isOccupied: boolean("isOccupied").default(false).notNull(),
  currentPatientId: int("currentPatientId"), // References patients table
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Bed = typeof beds.$inferSelect;
export type InsertBed = typeof beds.$inferInsert;

/**
 * Activity log for dashboard feed
 */
export const activityLog = mysqlTable("activityLog", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"), // References users table
  action: varchar("action", { length: 100 }).notNull(), // e.g., "patient_admitted", "appointment_created"
  entityType: varchar("entityType", { length: 50 }).notNull(), // e.g., "patient", "appointment"
  entityId: int("entityId"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLog.$inferSelect;
export type InsertActivityLog = typeof activityLog.$inferInsert;

/**
 * Relations for type safety
 */
export const usersRelations = relations(users, ({ many, one }) => ({
  doctor: one(doctors, {
    fields: [users.id],
    references: [doctors.userId],
  }),
  department: one(departments, {
    fields: [users.departmentId],
    references: [departments.id],
  }),
  activityLogs: many(activityLog),
}));

export const departmentsRelations = relations(departments, ({ many, one }) => ({
  users: many(users),
  doctors: many(doctors),
  beds: many(beds),
  head: one(users, {
    fields: [departments.headId],
    references: [users.id],
  }),
}));

export const doctorsRelations = relations(doctors, ({ many, one }) => ({
  user: one(users, {
    fields: [doctors.userId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [doctors.departmentId],
    references: [departments.id],
  }),
  schedules: many(doctorSchedules),
  appointments: many(appointments),
  medicalRecords: many(medicalRecords),
}));

export const doctorSchedulesRelations = relations(doctorSchedules, ({ one }) => ({
  doctor: one(doctors, {
    fields: [doctorSchedules.doctorId],
    references: [doctors.id],
  }),
}));

export const patientsRelations = relations(patients, ({ many, one }) => ({
  appointments: many(appointments),
  medicalRecords: many(medicalRecords),
  invoices: many(invoices),
  beds: many(beds),
}));

export const appointmentsRelations = relations(appointments, ({ many, one }) => ({
  patient: one(patients, {
    fields: [appointments.patientId],
    references: [patients.id],
  }),
  doctor: one(doctors, {
    fields: [appointments.doctorId],
    references: [doctors.id],
  }),
  department: one(departments, {
    fields: [appointments.departmentId],
    references: [departments.id],
  }),
  medicalRecords: many(medicalRecords),
  invoices: many(invoices),
}));

export const medicalRecordsRelations = relations(medicalRecords, ({ many, one }) => ({
  patient: one(patients, {
    fields: [medicalRecords.patientId],
    references: [patients.id],
  }),
  doctor: one(doctors, {
    fields: [medicalRecords.doctorId],
    references: [doctors.id],
  }),
  appointment: one(appointments, {
    fields: [medicalRecords.appointmentId],
    references: [appointments.id],
  }),
  prescriptions: many(prescriptions),
  labResults: many(labResults),
}));

export const prescriptionsRelations = relations(prescriptions, ({ one }) => ({
  medicalRecord: one(medicalRecords, {
    fields: [prescriptions.medicalRecordId],
    references: [medicalRecords.id],
  }),
  medicine: one(medicines, {
    fields: [prescriptions.medicineId],
    references: [medicines.id],
  }),
}));

export const labResultsRelations = relations(labResults, ({ one }) => ({
  medicalRecord: one(medicalRecords, {
    fields: [labResults.medicalRecordId],
    references: [medicalRecords.id],
  }),
}));

export const invoicesRelations = relations(invoices, ({ many, one }) => ({
  patient: one(patients, {
    fields: [invoices.patientId],
    references: [patients.id],
  }),
  appointment: one(appointments, {
    fields: [invoices.appointmentId],
    references: [appointments.id],
  }),
  items: many(invoiceItems),
}));

export const invoiceItemsRelations = relations(invoiceItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceItems.invoiceId],
    references: [invoices.id],
  }),
}));

export const bedsRelations = relations(beds, ({ one }) => ({
  department: one(departments, {
    fields: [beds.departmentId],
    references: [departments.id],
  }),
  currentPatient: one(patients, {
    fields: [beds.currentPatientId],
    references: [patients.id],
  }),
}));

export const activityLogRelations = relations(activityLog, ({ one }) => ({
  user: one(users, {
    fields: [activityLog.userId],
    references: [users.id],
  }),
}));
