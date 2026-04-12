/*
  Warnings:

  - A unique constraint covering the columns `[canvas_id]` on the table `alumnos` will be added. If there are existing duplicate values, this will fail.
  - Made the column `legajo` on table `alumnos` changed from required to nullable.

*/
-- AlterTable
ALTER TABLE "alumnos"
  ALTER COLUMN "legajo" DROP NOT NULL,
  ADD COLUMN "canvas_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "alumnos_canvas_id_key" ON "alumnos"("canvas_id");
