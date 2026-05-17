import mysql from "mysql2/promise";
import { config } from "dotenv";

config();

const pool = mysql.createPool({
  connectionLimit: 1,
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "hospital_db",
});

async function seed() {
  const connection = await pool.getConnection();

  try {
    console.log("🌱 Starting database seeding...");

    // Clear existing data
    await connection.query("SET FOREIGN_KEY_CHECKS=0");
    const tables = [
      "activityLog",
      "invoiceItems",
      "invoices",
      "prescriptions",
      "labResults",
      "medicalRecords",
      "appointments",
      "doctorSchedules",
      "doctors",
      "beds",
      "medicines",
      "patients",
      "departments",
    ];

    for (const table of tables) {
      try {
        await connection.query(`TRUNCATE TABLE ${table}`);
        console.log(`✓ Cleared ${table}`);
      } catch (e) {
        console.log(`⚠ Could not clear ${table}`);
      }
    }
    await connection.query("SET FOREIGN_KEY_CHECKS=1");

    // Seed Departments
    const departments = [
      { name: "Cardiology", description: "Heart and cardiovascular diseases" },
      { name: "Neurology", description: "Nervous system disorders" },
      { name: "Orthopedics", description: "Bone and joint disorders" },
      { name: "Pediatrics", description: "Children's health" },
      { name: "General Surgery", description: "Surgical procedures" },
      { name: "Emergency", description: "Emergency care" },
    ];

    const deptResults = [];
    for (const dept of departments) {
      const [result] = await connection.query("INSERT INTO departments (name, description) VALUES (?, ?)", [
        dept.name,
        dept.description,
      ]);
      deptResults.push(result.insertId);
      console.log(`✓ Created department: ${dept.name}`);
    }

    // Seed Medicines
    const medicines = [
      {
        name: "Aspirin",
        genericName: "Acetylsalicylic acid",
        manufacturer: "Bayer",
        price: 5.99,
        quantity: 500,
        minStockLevel: 50,
        unit: "tablet",
      },
      {
        name: "Amoxicillin",
        genericName: "Amoxicillin",
        manufacturer: "GSK",
        price: 8.5,
        quantity: 300,
        minStockLevel: 50,
        unit: "tablet",
      },
      {
        name: "Metformin",
        genericName: "Metformin",
        manufacturer: "Merck",
        price: 12.0,
        quantity: 200,
        minStockLevel: 30,
        unit: "tablet",
      },
      {
        name: "Lisinopril",
        genericName: "Lisinopril",
        manufacturer: "Pfizer",
        price: 15.0,
        quantity: 150,
        minStockLevel: 25,
        unit: "tablet",
      },
      {
        name: "Ibuprofen",
        genericName: "Ibuprofen",
        manufacturer: "Advil",
        price: 6.5,
        quantity: 400,
        minStockLevel: 50,
        unit: "tablet",
      },
      {
        name: "Atorvastatin",
        genericName: "Atorvastatin",
        manufacturer: "Pfizer",
        price: 18.0,
        quantity: 100,
        minStockLevel: 20,
        unit: "tablet",
      },
      {
        name: "Omeprazole",
        genericName: "Omeprazole",
        manufacturer: "AstraZeneca",
        price: 10.0,
        quantity: 250,
        minStockLevel: 40,
        unit: "capsule",
      },
      {
        name: "Ciprofloxacin",
        genericName: "Ciprofloxacin",
        manufacturer: "Cipla",
        price: 9.5,
        quantity: 180,
        minStockLevel: 30,
        unit: "tablet",
      },
    ];

    const medIds = [];
    for (const med of medicines) {
      const [result] = await connection.query(
        "INSERT INTO medicines (name, genericName, manufacturer, price, quantity, minStockLevel, unit) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [med.name, med.genericName, med.manufacturer, med.price, med.quantity, med.minStockLevel, med.unit]
      );
      medIds.push(result.insertId);
      console.log(`✓ Created medicine: ${med.name}`);
    }

    // Seed Patients
    const patients = [
      {
        patientId: "PAT001",
        firstName: "John",
        lastName: "Smith",
        dateOfBirth: "1975-05-15",
        gender: "Male",
        phone: "555-0101",
        email: "john.smith@email.com",
        address: "123 Main St",
        city: "New York",
        state: "NY",
        zipCode: "10001",
        emergencyContactName: "Jane Smith",
        emergencyContactPhone: "555-0102",
        emergencyContactRelation: "Spouse",
        insuranceProvider: "Blue Cross",
        insurancePolicyNumber: "BC123456",
        bloodType: "O+",
        status: "Active",
      },
      {
        patientId: "PAT002",
        firstName: "Mary",
        lastName: "Johnson",
        dateOfBirth: "1982-03-22",
        gender: "Female",
        phone: "555-0201",
        email: "mary.johnson@email.com",
        address: "456 Oak Ave",
        city: "Boston",
        state: "MA",
        zipCode: "02101",
        emergencyContactName: "Robert Johnson",
        emergencyContactPhone: "555-0202",
        emergencyContactRelation: "Brother",
        insuranceProvider: "Aetna",
        insurancePolicyNumber: "AET789012",
        bloodType: "A+",
        status: "Active",
      },
      {
        patientId: "PAT003",
        firstName: "Michael",
        lastName: "Brown",
        dateOfBirth: "1990-07-10",
        gender: "Male",
        phone: "555-0301",
        email: "michael.brown@email.com",
        address: "789 Pine Rd",
        city: "Chicago",
        state: "IL",
        zipCode: "60601",
        emergencyContactName: "Sarah Brown",
        emergencyContactPhone: "555-0302",
        emergencyContactRelation: "Sister",
        insuranceProvider: "United Health",
        insurancePolicyNumber: "UH345678",
        bloodType: "B+",
        status: "Active",
      },
      {
        patientId: "PAT004",
        firstName: "Jennifer",
        lastName: "Davis",
        dateOfBirth: "1988-11-30",
        gender: "Female",
        phone: "555-0401",
        email: "jennifer.davis@email.com",
        address: "321 Elm St",
        city: "Los Angeles",
        state: "CA",
        zipCode: "90001",
        emergencyContactName: "David Davis",
        emergencyContactPhone: "555-0402",
        emergencyContactRelation: "Husband",
        insuranceProvider: "Cigna",
        insurancePolicyNumber: "CIG901234",
        bloodType: "AB-",
        status: "Active",
      },
      {
        patientId: "PAT005",
        firstName: "Robert",
        lastName: "Wilson",
        dateOfBirth: "1965-02-14",
        gender: "Male",
        phone: "555-0501",
        email: "robert.wilson@email.com",
        address: "654 Maple Dr",
        city: "Houston",
        state: "TX",
        zipCode: "77001",
        emergencyContactName: "Patricia Wilson",
        emergencyContactPhone: "555-0502",
        emergencyContactRelation: "Spouse",
        insuranceProvider: "Humana",
        insurancePolicyNumber: "HUM567890",
        bloodType: "O-",
        status: "Active",
      },
    ];

    const patientIds = [];
    for (const patient of patients) {
      const [result] = await connection.query(
        "INSERT INTO patients (patientId, firstName, lastName, dateOfBirth, gender, phone, email, address, city, state, zipCode, emergencyContactName, emergencyContactPhone, emergencyContactRelation, insuranceProvider, insurancePolicyNumber, bloodType, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          patient.patientId,
          patient.firstName,
          patient.lastName,
          patient.dateOfBirth,
          patient.gender,
          patient.phone,
          patient.email,
          patient.address,
          patient.city,
          patient.state,
          patient.zipCode,
          patient.emergencyContactName,
          patient.emergencyContactPhone,
          patient.emergencyContactRelation,
          patient.insuranceProvider,
          patient.insurancePolicyNumber,
          patient.bloodType,
          patient.status,
        ]
      );
      patientIds.push(result.insertId);
      console.log(`✓ Created patient: ${patient.firstName} ${patient.lastName}`);
    }

    // Seed Beds
    const bedTypes = ["General", "ICU", "Private"];
    let bedCount = 0;
    for (let i = 0; i < deptResults.length; i++) {
      const deptId = deptResults[i];
      const bedsPerDept = 10;
      for (let j = 1; j <= bedsPerDept; j++) {
        const bedType = bedTypes[Math.floor(Math.random() * bedTypes.length)];
        const bedNumber = `${deptId}-${j}`;
        await connection.query("INSERT INTO beds (bedNumber, departmentId, bedType, isOccupied) VALUES (?, ?, ?, ?)", [
          bedNumber,
          deptId,
          bedType,
          false,
        ]);
        bedCount++;
      }
    }
    console.log(`✓ Created ${bedCount} beds`);

    // Seed Appointments
    const appointmentStatuses = ["Scheduled", "Completed", "In Progress"];
    for (let i = 0; i < 10; i++) {
      const patientId = patientIds[Math.floor(Math.random() * patientIds.length)];
      const deptId = deptResults[Math.floor(Math.random() * deptResults.length)];
      const appointmentDate = new Date();
      appointmentDate.setDate(appointmentDate.getDate() + Math.floor(Math.random() * 30));
      appointmentDate.setHours(Math.floor(Math.random() * 8) + 9, 0, 0, 0);

      const status = appointmentStatuses[Math.floor(Math.random() * appointmentStatuses.length)];

      await connection.query(
        "INSERT INTO appointments (patientId, doctorId, departmentId, appointmentDate, reason, status) VALUES (?, ?, ?, ?, ?, ?)",
        [patientId, 1, deptId, appointmentDate, "Regular checkup", status]
      );
    }
    console.log("✓ Created 10 appointments");

    // Seed Invoices
    for (let i = 0; i < 15; i++) {
      const patientId = patientIds[Math.floor(Math.random() * patientIds.length)];
      const invoiceNumber = `INV-2024-${String(i + 1).padStart(5, "0")}`;
      const invoiceDate = new Date();
      invoiceDate.setDate(invoiceDate.getDate() - Math.floor(Math.random() * 60));

      const subtotal = Math.floor(Math.random() * 1000) + 100;
      const tax = Math.floor(subtotal * 0.1);
      const total = subtotal + tax;

      const statuses = ["paid", "pending", "overdue"];
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      const [result] = await connection.query(
        "INSERT INTO invoices (invoiceNumber, patientId, invoiceDate, subtotal, tax, total, paymentStatus) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [invoiceNumber, patientId, invoiceDate, subtotal, tax, total, status]
      );

      const invoiceId = result.insertId;

      // Add invoice items
      const itemCount = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < itemCount; j++) {
        const itemPrice = Math.floor(Math.random() * 500) + 50;
        const itemQuantity = Math.floor(Math.random() * 3) + 1;
        const itemAmount = itemPrice * itemQuantity;

        await connection.query(
          "INSERT INTO invoiceItems (invoiceId, description, quantity, unitPrice, amount) VALUES (?, ?, ?, ?, ?)",
          [invoiceId, `Service/Item ${j + 1}`, itemQuantity, itemPrice, itemAmount]
        );
      }
    }
    console.log("✓ Created 15 invoices with items");

    // Seed Activity Log
    const actions = [
      "patient_admitted",
      "appointment_created",
      "prescription_issued",
      "invoice_generated",
      "medicine_restocked",
    ];
    const entityTypes = ["patient", "appointment", "prescription", "invoice", "medicine"];

    for (let i = 0; i < 20; i++) {
      const action = actions[Math.floor(Math.random() * actions.length)];
      const entityType = entityTypes[Math.floor(Math.random() * entityTypes.length)];
      const createdAt = new Date();
      createdAt.setHours(createdAt.getHours() - Math.floor(Math.random() * 72));

      await connection.query(
        "INSERT INTO activityLog (action, entityType, description, createdAt) VALUES (?, ?, ?, ?)",
        [action, entityType, `${action} event`, createdAt]
      );
    }
    console.log("✓ Created 20 activity log entries");

    console.log("\n✅ Database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    throw error;
  } finally {
    await connection.end();
    await pool.end();
  }
}

seed().catch(console.error);
