import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const createMockContext = (role: "admin" | "doctor" | "receptionist" | "pharmacist") => {
  const ctx: TrpcContext = {
    user: {
      id: 1,
      openId: `user-${role}`,
      email: `${role}@hospital.com`,
      name: `Test ${role}`,
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
  return ctx;
};

describe("Hospital Management System - Core Tests", () => {
  describe("Authentication & RBAC", () => {
    it("should return current admin user info", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);
      const user = await caller.auth.me();

      expect(user).toBeDefined();
      expect(user?.role).toBe("admin");
    });

    it("should return doctor user info", async () => {
      const ctx = createMockContext("doctor");
      const caller = appRouter.createCaller(ctx);
      const user = await caller.auth.me();

      expect(user?.role).toBe("doctor");
    });

    it("should return receptionist user info", async () => {
      const ctx = createMockContext("receptionist");
      const caller = appRouter.createCaller(ctx);
      const user = await caller.auth.me();

      expect(user?.role).toBe("receptionist");
    });

    it("should return pharmacist user info", async () => {
      const ctx = createMockContext("pharmacist");
      const caller = appRouter.createCaller(ctx);
      const user = await caller.auth.me();

      expect(user?.role).toBe("pharmacist");
    });
  });

  describe("Patient Management", () => {
    it("should create a new patient as receptionist", async () => {
      const ctx = createMockContext("receptionist");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.patients.create({
        patientId: "P-001",
        firstName: "John",
        lastName: "Doe",
        dateOfBirth: new Date("1990-01-15"),
        gender: "Male" as const,
        phone: "555-0123",
      });

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
    });

    it("should list all patients", async () => {
      const ctx = createMockContext("doctor");
      const caller = appRouter.createCaller(ctx);

      const patients = await caller.patients.list({});
      expect(Array.isArray(patients)).toBe(true);
    });
  });

  describe("Appointment Management", () => {
    it("should create an appointment", async () => {
      const ctx = createMockContext("receptionist");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.appointments.create({
        patientId: 1,
        doctorId: 1,
        appointmentDate: new Date(Date.now() + 86400000),
        appointmentTime: "10:00",
        reason: "General checkup",
        status: "scheduled" as const,
      });

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.status).toBe("scheduled");
    });
  });

  describe("Billing & Invoicing", () => {
    it("should create an invoice with pending status", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.billing.create({
        patientId: 1,
        invoiceDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 86400000),
        totalAmount: "150.00",
        paymentStatus: "pending" as const,
        description: "Consultation",
      });

      expect(result).toBeDefined();
      expect(result.paymentStatus).toBe("pending");
    });

    it("should update invoice to paid status", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const invoice = await caller.billing.create({
        patientId: 1,
        invoiceDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 86400000),
        totalAmount: "200.00",
        paymentStatus: "pending" as const,
        description: "Services",
      });

      const updated = await caller.billing.update({
        id: invoice.id,
        paymentStatus: "paid" as const,
      });

      expect(updated.paymentStatus).toBe("paid");
    });

    it("should track overdue invoices", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const invoice = await caller.billing.create({
        patientId: 1,
        invoiceDate: new Date(Date.now() - 60 * 86400000),
        dueDate: new Date(Date.now() - 30 * 86400000),
        totalAmount: "300.00",
        paymentStatus: "pending" as const,
        description: "Overdue",
      });

      const updated = await caller.billing.update({
        id: invoice.id,
        paymentStatus: "overdue" as const,
      });

      expect(updated.paymentStatus).toBe("overdue");
    });
  });

  describe("Pharmacy & Inventory", () => {
    it("should create medicine inventory", async () => {
      const ctx = createMockContext("pharmacist");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.pharmacy.create({
        name: "Aspirin",
        genericName: "Acetylsalicylic Acid",
        dosage: "500mg",
        quantity: 100,
        unitPrice: "5.00",
        expiryDate: new Date(Date.now() + 365 * 86400000),
        supplier: "PharmaCorp",
        batchNumber: "BATCH-001",
      });

      expect(result).toBeDefined();
      expect(result.quantity).toBe(100);
    });

    it("should list all medicines", async () => {
      const ctx = createMockContext("pharmacist");
      const caller = appRouter.createCaller(ctx);

      const medicines = await caller.pharmacy.list({});
      expect(Array.isArray(medicines)).toBe(true);
    });
  });

  describe("Dashboard KPIs", () => {
    it("should calculate and return KPIs", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const kpis = await caller.dashboard.getKPIs();
      expect(kpis).toBeDefined();
      expect(typeof kpis.totalPatients).toBe("number");
      expect(typeof kpis.todayAppointments).toBe("number");
    });
  });

  describe("Doctor Management", () => {
    it("should create a doctor profile", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.doctors.create({
        firstName: "Michael",
        lastName: "Brown",
        email: "michael@hospital.com",
        phone: "555-1234",
        specialization: "Cardiology",
        licenseNumber: "MD-12345",
        departmentId: 1,
        yearsOfExperience: 10,
      });

      expect(result).toBeDefined();
      expect(result.specialization).toBe("Cardiology");
    });

    it("should list all doctors", async () => {
      const ctx = createMockContext("receptionist");
      const caller = appRouter.createCaller(ctx);

      const doctors = await caller.doctors.list({});
      expect(Array.isArray(doctors)).toBe(true);
    });
  });

  describe("Medical Records", () => {
    it("should create a medical record", async () => {
      const ctx = createMockContext("doctor");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.medicalRecords.create({
        patientId: 1,
        doctorId: 1,
        visitDate: new Date(),
        chiefComplaint: "Headache",
        diagnosis: "Migraine",
        treatment: "Ibuprofen",
        notes: "Follow up in one week",
      });

      expect(result).toBeDefined();
      expect(result.diagnosis).toBe("Migraine");
    });
  });

  describe("Prescriptions", () => {
    it("should create a prescription", async () => {
      const ctx = createMockContext("doctor");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.prescriptions.create({
        patientId: 1,
        doctorId: 1,
        medicineId: 1,
        dosage: "500mg",
        frequency: "Twice daily",
        duration: "7 days",
        instructions: "Take with food",
      });

      expect(result).toBeDefined();
      expect(result.dosage).toBe("500mg");
    });
  });

  describe("Lab Results", () => {
    it("should create a lab result", async () => {
      const ctx = createMockContext("doctor");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.labResults.create({
        patientId: 1,
        testName: "Blood Test",
        testDate: new Date(),
        result: "Normal",
        normalRange: "4.5-11.0",
        value: "7.2",
        unit: "WBC",
      });

      expect(result).toBeDefined();
      expect(result.result).toBe("Normal");
    });
  });
});
