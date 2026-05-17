import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Dashboard endpoints
  dashboard: router({
    getKPIs: protectedProcedure.query(async () => {
      const totalPatients = await db.getTotalPatientCount();
      const todayAppointments = await db.getTodayAppointmentCount();
      const revenueSummary = await db.getRevenueSummary();
      const totalBeds = await db.getTotalBedCount();
      const occupiedBeds = await db.getOccupiedBedCount();
      const recentActivity = await db.getRecentActivity(10);

      return {
        totalPatients,
        todayAppointments,
        revenueSummary,
        bedOccupancy: {
          occupied: occupiedBeds,
          total: totalBeds,
          percentage: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
        },
        recentActivityFeed: recentActivity,
      };
    }),
  }),

  // Patient endpoints
  patients: router({
    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "receptionist"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          patientId: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          dateOfBirth: z.date(),
          gender: z.enum(["Male", "Female", "Other"]),
          phone: z.string(),
          email: z.string().optional(),
          address: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          zipCode: z.string().optional(),
          emergencyContactName: z.string().optional(),
          emergencyContactPhone: z.string().optional(),
          emergencyContactRelation: z.string().optional(),
          insuranceProvider: z.string().optional(),
          insurancePolicyNumber: z.string().optional(),
          bloodType: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional(),
          allergies: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createPatient(input);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getPatientById(input.id);
      }),

    search: protectedProcedure
      .input(z.object({ query: z.string(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.searchPatients(input.query, input.limit);
      }),

    list: protectedProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getAllPatients(input.limit, input.offset);
      }),

    update: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "receptionist", "doctor"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          id: z.number(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
          phone: z.string().optional(),
          email: z.string().optional(),
          address: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          zipCode: z.string().optional(),
          emergencyContactName: z.string().optional(),
          emergencyContactPhone: z.string().optional(),
          emergencyContactRelation: z.string().optional(),
          insuranceProvider: z.string().optional(),
          insurancePolicyNumber: z.string().optional(),
          allergies: z.string().optional(),
          status: z.enum(["Active", "Discharged", "Admitted"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updatePatient(id, data);
      }),
  }),

  // Doctor endpoints
  doctors: router({
    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          userId: z.number(),
          specialization: z.string(),
          licenseNumber: z.string(),
          departmentId: z.number(),
          bio: z.string().optional(),
          photo: z.string().optional(),
          consultationFee: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createDoctor(input);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getDoctorById(input.id);
      }),

    list: protectedProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getAllDoctors(input.limit, input.offset);
      }),

    listByDepartment: protectedProcedure
      .input(z.object({ departmentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getDoctorsByDepartment(input.departmentId);
      }),

    update: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "doctor"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          id: z.number(),
          specialization: z.string().optional(),
          bio: z.string().optional(),
          photo: z.string().optional(),
          consultationFee: z.number().optional(),
          isAvailable: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateDoctor(id, data);
      }),

    getSchedule: protectedProcedure
      .input(z.object({ doctorId: z.number() }))
      .query(async ({ input }) => {
        return await db.getDoctorSchedules(input.doctorId);
      }),

    addSchedule: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "doctor"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          doctorId: z.number(),
          dayOfWeek: z.enum([
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ]),
          startTime: z.string(),
          endTime: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createDoctorSchedule(input);
      }),
  }),

  // Appointment endpoints
  appointments: router({
    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "receptionist", "doctor"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          patientId: z.number(),
          doctorId: z.number(),
          departmentId: z.number(),
          appointmentDate: z.date(),
          reason: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createAppointment(input);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getAppointmentById(input.id);
      }),

    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return await db.getAppointmentsByPatient(input.patientId);
      }),

    listByDoctor: protectedProcedure
      .input(z.object({ doctorId: z.number() }))
      .query(async ({ input }) => {
        return await db.getAppointmentsByDoctor(input.doctorId);
      }),

    listByDate: protectedProcedure
      .input(z.object({ date: z.date() }))
      .query(async ({ input }) => {
        return await db.getAppointmentsByDate(input.date);
      }),

    update: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "receptionist", "doctor"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["Scheduled", "In Progress", "Completed", "Cancelled"]).optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateAppointment(id, data);
      }),
  }),

  // Medical Records endpoints
  medicalRecords: router({
    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "doctor") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          patientId: z.number(),
          doctorId: z.number(),
          appointmentId: z.number().optional(),
          visitDate: z.date(),
          diagnosis: z.string().optional(),
          symptoms: z.string().optional(),
          physicalExamination: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createMedicalRecord(input);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getMedicalRecordById(input.id);
      }),

    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return await db.getMedicalRecordsByPatient(input.patientId);
      }),
  }),

  // Prescription endpoints
  prescriptions: router({
    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "doctor") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          medicalRecordId: z.number(),
          medicineId: z.number(),
          dosage: z.string(),
          frequency: z.string(),
          duration: z.string(),
          instructions: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createPrescription(input);
      }),

    listByMedicalRecord: protectedProcedure
      .input(z.object({ medicalRecordId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPrescriptionsByMedicalRecord(input.medicalRecordId);
      }),

    dispense: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["pharmacist", "doctor"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const prescription = await db.getPrescriptionById(input.id);
        if (!prescription) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Prescription not found" });
        }

        const medicine = await db.getMedicineById(prescription.medicineId);
        if (!medicine || medicine.quantity < 1) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Insufficient medicine stock" });
        }

        await db.updateMedicine(prescription.medicineId, {
          quantity: medicine.quantity - 1,
        });

        return await db.updatePrescription(input.id, {
          isDispensed: true,
          dispensedDate: new Date(),
        });
      }),
  }),

  // Lab Results endpoints
  labResults: router({
    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "doctor") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          medicalRecordId: z.number(),
          testName: z.string(),
          testDate: z.date(),
          result: z.string().optional(),
          normalRange: z.string().optional(),
          status: z.enum(["Normal", "Abnormal", "Pending"]),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createLabResult(input);
      }),

    listByMedicalRecord: protectedProcedure
      .input(z.object({ medicalRecordId: z.number() }))
      .query(async ({ input }) => {
        return await db.getLabResultsByMedicalRecord(input.medicalRecordId);
      }),
  }),

  // Pharmacy endpoints
  pharmacy: router({
    getMedicineById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getMedicineById(input.id);
      }),

    listMedicines: protectedProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getAllMedicines(input.limit, input.offset);
      }),

    searchMedicines: protectedProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchMedicines(input.query);
      }),

    getLowStockMedicines: protectedProcedure
      .input(z.object({ minStockLevel: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getLowStockMedicines(input.minStockLevel);
      }),

    createMedicine: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "pharmacist"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          name: z.string(),
          genericName: z.string().optional(),
          manufacturer: z.string().optional(),
          batchNumber: z.string().optional(),
          expiryDate: z.date().optional(),
          price: z.number(),
          quantity: z.number(),
          minStockLevel: z.number(),
          unit: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createMedicine(input);
      }),

    updateMedicine: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "pharmacist"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          id: z.number(),
          quantity: z.number().optional(),
          price: z.number().optional(),
          minStockLevel: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateMedicine(id, data);
      }),
  }),

  // Invoice endpoints
  invoices: router({
    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "receptionist"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          invoiceNumber: z.string(),
          patientId: z.number(),
          appointmentId: z.number().optional(),
          invoiceDate: z.date(),
          dueDate: z.date().optional(),
          subtotal: z.number(),
          tax: z.number().optional(),
          total: z.number(),
          items: z.array(
            z.object({
              description: z.string(),
              quantity: z.number(),
              unitPrice: z.number(),
              amount: z.number(),
            })
          ),
        })
      )
      .mutation(async ({ input }) => {
        const { items, ...invoiceData } = input;
        const result = await db.createInvoice(invoiceData);
        const invoiceId = (result as any).insertId;

        for (const item of items) {
          await db.createInvoiceItem({
            invoiceId,
            ...item,
          });
        }

        return { id: invoiceId, ...invoiceData };
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const invoice = await db.getInvoiceById(input.id);
        if (!invoice) return null;

        const items = await db.getInvoiceItems(input.id);
        return { ...invoice, items };
      }),

    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return await db.getInvoicesByPatient(input.patientId);
      }),

    listByStatus: protectedProcedure
      .input(z.object({ status: z.enum(["paid", "pending", "overdue"]) }))
      .query(async ({ input }) => {
        return await db.getInvoicesByStatus(input.status);
      }),

    updatePaymentStatus: protectedProcedure
      .use(({ ctx, next }) => {
        if (!["admin", "receptionist"].includes(ctx.user?.role?.toLowerCase())) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          id: z.number(),
          paymentStatus: z.enum(["paid", "pending", "overdue"]),
          paymentMethod: z.string().optional(),
          paymentDate: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateInvoice(id, data);
      }),
  }),

  // Department endpoints
  departments: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllDepartments();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getDepartmentById(input.id);
      }),

    create: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          name: z.string(),
          description: z.string().optional(),
          headId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createDepartment(input);
      }),
  }),

  // Settings endpoints
  settings: router({
    listUsers: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getAllUsers(input.limit, input.offset);
      }),

    updateUserRole: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          userId: z.number(),
          role: z.enum(["Admin", "Doctor", "Receptionist", "Pharmacist"]),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateUserRole(input.userId, input.role);
      }),

    updateUserDepartment: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          userId: z.number(),
          departmentId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateUserDepartment(input.userId, input.departmentId);
      }),

    deactivateUser: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deactivateUser(input.userId);
      }),

    getHospitalStats: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user?.role?.toLowerCase() !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return next({ ctx });
      })
      .query(async () => {
        return await db.getHospitalStats();
      }),
  }),
});

export type AppRouter = typeof appRouter;
