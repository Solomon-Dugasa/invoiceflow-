-- Tenant lifecycle for Super Admin control.
-- Default ACTIVE keeps all existing tenants usable (no login/API breakage).

CREATE TYPE "TenantStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED');

ALTER TABLE "Tenant"
ADD COLUMN "status" "TenantStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN "approvedAt" TIMESTAMP(3),
ADD COLUMN "suspendedAt" TIMESTAMP(3);

-- Platform Super Admin (not tied to any tenant)
CREATE TABLE "PlatformAdmin" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformAdmin_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlatformAdmin_email_key" ON "PlatformAdmin"("email");
