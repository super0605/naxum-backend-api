-- Step 1: Add phone column as nullable first
ALTER TABLE "User" ADD COLUMN "phone" TEXT;

-- Step 2: Update existing users with unique temporary phone numbers
-- Using a pattern that ensures uniqueness: temp_phone_{id}
UPDATE "User" SET "phone" = 'temp_phone_' || "id" WHERE "phone" IS NULL;

-- Step 3: Make phone required and unique
ALTER TABLE "User" ALTER COLUMN "phone" SET NOT NULL;
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- Step 4: Add inviteeUserId column to Invitation table
ALTER TABLE "Invitation" ADD COLUMN "inviteeUserId" TEXT;

-- Step 5: Add foreign key for inviteeUserId
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_inviteeUserId_fkey" FOREIGN KEY ("inviteeUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Step 6: Add index for inviteeUserId
CREATE INDEX "Invitation_inviteeUserId_idx" ON "Invitation"("inviteeUserId");

