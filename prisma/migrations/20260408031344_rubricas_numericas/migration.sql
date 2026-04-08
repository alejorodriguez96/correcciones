/*
  Warnings:

  - You are about to drop the column `creada_en` on the `correcciones` table. All the data in the column will be lost.
  - You are about to drop the column `nota_final` on the `correcciones` table. All the data in the column will be lost.
  - You are about to drop the column `valor_cualitativo` on the `items_correccion` table. All the data in the column will be lost.
  - You are about to drop the column `opciones_cualitativas` on the `items_rubrica` table. All the data in the column will be lost.
  - You are about to drop the column `peso` on the `items_rubrica` table. All the data in the column will be lost.
  - You are about to drop the column `puntaje_maximo` on the `items_rubrica` table. All the data in the column will be lost.
  - You are about to drop the column `tipo` on the `items_rubrica` table. All the data in the column will be lost.
  - You are about to drop the column `tipo_evaluacion` on the `tps` table. All the data in the column will be lost.
  - Added the required column `valor` to the `items_rubrica` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "correcciones" DROP COLUMN "creada_en",
DROP COLUMN "nota_final",
ADD COLUMN     "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "nota_calculada" DECIMAL(5,2),
ADD COLUMN     "nota_sugerida" DECIMAL(5,2);

-- AlterTable
ALTER TABLE "items_correccion" DROP COLUMN "valor_cualitativo";

-- AlterTable
ALTER TABLE "items_rubrica" DROP COLUMN "opciones_cualitativas",
DROP COLUMN "peso",
DROP COLUMN "puntaje_maximo",
DROP COLUMN "tipo",
ADD COLUMN     "valor" DECIMAL(5,2) NOT NULL;

-- AlterTable
ALTER TABLE "tps" DROP COLUMN "tipo_evaluacion";

-- DropEnum
DROP TYPE "TipoEvaluacion";

-- DropEnum
DROP TYPE "TipoItem";
