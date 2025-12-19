/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `ForgotPassword` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ForgotPassword_code_key" ON "ForgotPassword"("code");
