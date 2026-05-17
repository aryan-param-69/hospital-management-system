# Hospital Management System

A comprehensive, full-stack hospital management application built with React 19, TypeScript, Node.js/Express, MySQL, and tRPC. The system provides role-based access control, real-time dashboards, patient management, appointment scheduling, medical records, billing, and pharmacy inventory management.

## 🎯 Key Features

### Authentication & Authorization
- **JWT-based Authentication**: Secure login with Manus OAuth integration
- **Role-Based Access Control (RBAC)**: Four distinct roles with granular permissions:
  - **Admin**: Full system access, user management, hospital settings
  - **Doctor**: Patient records, appointments, prescriptions, medical notes
  - **Receptionist**: Patient registration, appointment scheduling
  - **Pharmacist**: Inventory management, prescription dispensing

### Dashboard
- **Real-time KPIs**: Total patients, today's appointments, revenue summary, bed occupancy
- **Recent Activity Feed**: Track system-wide activities and events
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

### Patient Management
- **Patient Registration**: Complete patient profiles with demographics and medical history
- **Search & Filter**: Quick patient lookup by name, ID, or contact info
- **Medical History**: Track admission status, previous visits, and medical conditions
- **Emergency Contacts**: Store and manage emergency contact information

### Appointment Scheduling
- **Calendar View**: Visual appointment scheduling with date navigation
- **Doctor Availability**: Check doctor schedules and specializations
- **Appointment Status**: Track scheduled, completed, and cancelled appointments
- **Conflict Prevention**: Prevent double-booking of doctors and resources

### Doctor Management
- **Doctor Profiles**: Specialization, license, department, and experience
- **Schedule Management**: Define doctor availability and working hours
- **Department Assignment**: Organize doctors by departments
- **Availability Tracking**: Real-time doctor availability status

### Electronic Health Records (EHR)
- **Visit Notes**: Document patient consultations and findings
- **Diagnoses**: Record medical diagnoses with ICD codes
- **Prescriptions**: Create and manage prescriptions with dosage and frequency
- **Lab Results**: Track test results with normal ranges and status

### Billing & Invoicing
- **Invoice Generation**: Create invoices for consultations and procedures
- **Payment Status Tracking**: Monitor payment status as **paid**, **pending**, or **overdue**
- **Financial Reports**: Revenue tracking and billing analytics
- **Payment History**: Complete audit trail of all transactions

### Pharmacy & Inventory
- **Medicine Inventory**: Track stock levels, expiry dates, and suppliers
- **Low-Stock Alerts**: Automatic notifications when inventory falls below threshold
- **Prescription Dispensing**: Dispense medicines and update inventory
- **Batch Management**: Track medicine batches and expiry dates

### Settings & Administration
- **Hospital Profile**: Manage hospital information and contact details
- **Department Management**: Create and organize hospital departments
- **User Management**: Create accounts and assign roles
- **System Configuration**: Configure hospital-wide settings

## 🏗️ Technology Stack

### Frontend
- **React 19**: Modern UI library with hooks and concurrent features
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Utility-first CSS framework
- **shadcn/ui**: High-quality React components
- **tRPC**: End-to-end type-safe API communication
- **Wouter**: Lightweight client-side routing

### Backend
- **Node.js & Express**: Fast, scalable server
- **tRPC 11**: Type-safe RPC framework
- **Drizzle ORM**: Type-safe database access
- **MySQL/TiDB**: Reliable relational database

### Development
- **Vite**: Lightning-fast build tool
- **Vitest**: Unit testing framework
- **TypeScript**: Type checking and development

## 📁 Project Structure

```
hospital-management-system/
├── client/
│   ├── src/
│   │   ├── pages/           # Feature pages (Dashboard, Patients, Appointments, etc.)
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utilities and helpers
│   │   ├── App.tsx          # Main app component with routing
│   │   ├── index.css        # Global styles with medical blue theme
│   │   └── main.tsx         # Entry point
│   ├── public/              # Static assets
│   └── index.html           # HTML template
├── server/
│   ├── routers.ts           # tRPC procedure definitions
│   ├── db.ts                # Database query helpers
│   ├── storage.ts           # S3 file storage helpers
│   ├── _core/               # Framework infrastructure
│   └── *.test.ts            # Unit tests
├── drizzle/
│   ├── schema.ts            # Database schema definitions
│   └── migrations/          # SQL migration files
├── shared/                  # Shared types and constants
└── package.json             # Dependencies and scripts
```

## 🚀 Getting Started

### Prerequisites
- Node.js 22+
- MySQL 8.0+ or TiDB
- pnpm package manager

### Installation

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Set up environment variables**
   The system automatically injects required environment variables:
   - `DATABASE_URL`: MySQL connection string
   - `JWT_SECRET`: Session signing secret
   - `VITE_APP_ID`: Manus OAuth application ID
   - `OAUTH_SERVER_URL`: OAuth backend URL

3. **Run database migrations**
   ```bash
   pnpm db:push
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Run tests**
   ```bash
   pnpm test
   ```

## 📊 Database Schema

The system includes 14 core tables:

- **users**: User accounts with roles (admin, doctor, receptionist, pharmacist)
- **patients**: Patient demographics and contact information
- **doctors**: Doctor profiles with specializations and departments
- **appointments**: Appointment scheduling and tracking
- **medical_records**: Visit notes and clinical documentation
- **prescriptions**: Medicine prescriptions with dosage
- **lab_results**: Laboratory test results and values
- **invoices**: Billing records with payment status (paid, pending, overdue)
- **medicines**: Pharmacy inventory with stock levels
- **departments**: Hospital departments and organization
- **doctor_schedules**: Doctor availability and working hours
- **admissions**: Patient admission and bed tracking
- **activity_log**: System-wide activity tracking
- **hospital_settings**: Configuration and system settings

## 🔐 Authentication & Authorization

### Login Flow
1. User clicks "Sign In" button
2. Redirected to Manus OAuth portal
3. After authentication, callback returns JWT token
4. Token stored in secure HTTP-only cookie
5. User logged in with role-based access

### Role Permissions

| Feature | Admin | Doctor | Receptionist | Pharmacist |
|---------|-------|--------|--------------|-----------|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Patient Management | ✅ | ✅ | ✅ | ❌ |
| Appointments | ✅ | ✅ | ✅ | ❌ |
| Medical Records | ✅ | ✅ | ❌ | ❌ |
| Prescriptions | ✅ | ✅ | ❌ | ❌ |
| Billing | ✅ | ❌ | ❌ | ❌ |
| Pharmacy | ✅ | ❌ | ❌ | ✅ |
| Settings | ✅ | ❌ | ❌ | ❌ |

## 🎨 Design System

### Color Palette
- **Primary Blue**: `#0077B6` - Medical professional blue
- **Light Blue**: `#90E0EF` - Accent and highlights
- **Dark Background**: `#0A0E27` - Dark mode background
- **Light Background**: `#F8FAFC` - Light mode background
- **Success**: `#10B981` - Positive actions
- **Warning**: `#F59E0B` - Alerts and warnings
- **Error**: `#EF4444` - Errors and destructive actions

### Typography
- **Headings**: Semibold weights for hierarchy
- **Body**: Regular weight for readability
- **Mono**: Code and technical information

### Components
- Elegant card-based layouts
- Smooth animations and transitions
- Responsive grid system
- Accessible form controls
- Status badges with color coding

## 📝 API Documentation

### tRPC Routers

#### Dashboard
- `dashboard.getKPIs()` - Fetch KPI data (total patients, appointments, revenue, bed occupancy)

#### Patients
- `patients.create(data)` - Register new patient
- `patients.getById(id)` - Retrieve patient profile
- `patients.search(query)` - Search patients by name
- `patients.list(options)` - List all patients with pagination
- `patients.update(id, data)` - Update patient information

#### Appointments
- `appointments.create(data)` - Schedule appointment
- `appointments.getById(id)` - Get appointment details
- `appointments.update(id, data)` - Update appointment
- `appointments.list(options)` - List appointments with filtering

#### Doctors
- `doctors.create(data)` - Add doctor profile
- `doctors.getById(id)` - Get doctor details
- `doctors.list(options)` - List all doctors
- `doctors.update(id, data)` - Update doctor information

#### Medical Records
- `medicalRecords.create(data)` - Create visit note
- `medicalRecords.getById(id)` - Get medical record
- `medicalRecords.list(options)` - List patient records

#### Prescriptions
- `prescriptions.create(data)` - Create prescription
- `prescriptions.getById(id)` - Get prescription details
- `prescriptions.dispense(data)` - Dispense medicine

#### Lab Results
- `labResults.create(data)` - Record lab test result
- `labResults.getById(id)` - Get lab result
- `labResults.list(options)` - List lab results

#### Billing
- `billing.create(data)` - Generate invoice
- `billing.getById(id)` - Get invoice details
- `billing.update(id, data)` - Update payment status
- `billing.list(options)` - List invoices

#### Pharmacy
- `pharmacy.create(data)` - Add medicine to inventory
- `pharmacy.getById(id)` - Get medicine details
- `pharmacy.list(options)` - List all medicines
- `pharmacy.update(id, data)` - Update medicine stock

#### Settings
- `settings.getHospitalSettings()` - Get hospital configuration
- `settings.updateHospitalProfile(data)` - Update hospital info
- `settings.createDepartment(data)` - Add department
- `settings.createUser(data)` - Create user account

## 🧪 Testing

The project includes comprehensive unit tests covering:
- Authentication and RBAC
- Patient management operations
- Appointment scheduling
- Billing calculations and payment status tracking
- Pharmacy inventory management
- Dashboard KPI calculations
- Doctor management
- Medical records creation

Run tests with:
```bash
pnpm test
```

## 📱 Responsive Design

The application is fully responsive and optimized for:
- **Desktop**: Full feature set with sidebar navigation
- **Tablet**: Optimized layout with collapsible menu
- **Mobile**: Touch-friendly interface with stacked layout

## 🔒 Security

- **JWT Authentication**: Secure token-based authentication
- **RBAC**: Role-based access control at API level
- **HTTPS**: All communications encrypted
- **SQL Injection Prevention**: Parameterized queries via Drizzle ORM
- **XSS Protection**: React's built-in XSS prevention
- **CSRF Protection**: Secure cookie handling

## 📈 Performance

- **Code Splitting**: Lazy-loaded routes for faster initial load
- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: Efficient data caching with tRPC
- **Image Optimization**: Responsive image loading
- **Bundle Size**: Optimized dependencies and tree-shaking

## 🚢 Deployment

The application is ready for deployment on:
- **Manus Platform**: Built-in hosting with custom domains
- **Cloud Run**: Containerized Node.js deployment
- **Traditional Servers**: Standard Node.js hosting

### Build for Production
```bash
pnpm build
pnpm start
```

## 📞 Support & Maintenance

### Common Tasks

**Add a new feature:**
1. Update schema in `drizzle/schema.ts`
2. Run `pnpm drizzle-kit generate` to create migration
3. Apply migration via `webdev_execute_sql`
4. Add query helpers in `server/db.ts`
5. Create tRPC procedures in `server/routers.ts`
6. Build UI components in `client/src/pages/`
7. Write tests in `server/*.test.ts`

**Update user roles:**
1. Modify role enum in `drizzle/schema.ts`
2. Update RBAC checks in `server/routers.ts`
3. Update frontend navigation in `client/src/components/DashboardLayout.tsx`

**Manage database:**
- View logs: Check `.manus-logs/devserver.log`
- Run migrations: `pnpm db:push`
- Reset database: Contact system administrator

## 📄 License

This project is built on the Manus platform with tRPC, React, and Drizzle ORM.

## 🎓 Learning Resources

- [tRPC Documentation](https://trpc.io)
- [React Documentation](https://react.dev)
- [Drizzle ORM](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)

---

**Built with ❤️ for healthcare professionals**

For questions or issues, please contact the development team.
