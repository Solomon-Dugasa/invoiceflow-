# 🧾 InvoiceFlow
A multi-tenant invoicing and billing platform that enables businesses to manage 
clients, create and send professional invoices, and get paid online — all from 
their own isolated workspace.
Built as a full-stack SaaS application with a modern architecture separating 
frontend rendering, backend business logic, and payment infrastructure.
## ✨ Key Features
- 🏢 **Multi-tenant architecture** — complete data isolation between companies
- 👥 **Role-based access control** — Owner, Accountant, and Viewer permissions
- 📄 **Invoice management** — draft, send, and track invoices with auto-calculated totals
- 💳 **Stripe integration** — subscription billing and one-click invoice payments
- 📧 **Automated emails** — invoice delivery, payment confirmations, and overdue reminders
- 📊 **Analytics dashboard** — revenue tracking, overdue reports, and client insights
- 🔒 **Secure authentication** — JWT-based auth with hashed passwords
## 🛠️ Tech Stack
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend:** Express.js, TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **Payments:** Stripe (subscriptions + invoice payments)
- **Infrastructure:** Docker Compose
- **Email:** Nodemailer (Mailhog for local dev)
