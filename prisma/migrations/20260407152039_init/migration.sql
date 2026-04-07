-- CreateEnum
CREATE TYPE "RolUsuario" AS ENUM ('DOCENTE', 'ADMIN');

-- CreateEnum
CREATE TYPE "TipoEvaluacion" AS ENUM ('NUMERICA', 'CUALITATIVA', 'MIXTA');

-- CreateEnum
CREATE TYPE "TipoItem" AS ENUM ('NUMERICO', 'CUALITATIVO');

-- CreateEnum
CREATE TYPE "EstadoEntrega" AS ENUM ('PENDIENTE', 'EN_CORRECCION', 'CORREGIDA', 'APROBADA');

-- CreateEnum
CREATE TYPE "EstadoCorreccion" AS ENUM ('BORRADOR', 'PENDIENTE_REVISION', 'APROBADA', 'REQUIERE_CAMBIOS');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "rol" "RolUsuario" NOT NULL DEFAULT 'DOCENTE',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tps" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "semana" DATE NOT NULL,
    "tipo_evaluacion" "TipoEvaluacion" NOT NULL,
    "nota_maxima" DECIMAL(5,2),
    "rubrica_id" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rubricas" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "creada_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rubricas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "items_rubrica" (
    "id" TEXT NOT NULL,
    "rubrica_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipo" "TipoItem" NOT NULL,
    "peso" DECIMAL(4,3) NOT NULL,
    "opciones_cualitativas" TEXT[],
    "puntaje_maximo" DECIMAL(5,2),
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "items_rubrica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alumnos" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "legajo" TEXT NOT NULL,
    "email" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "alumnos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entregas" (
    "id" TEXT NOT NULL,
    "alumno_id" TEXT NOT NULL,
    "tp_id" TEXT NOT NULL,
    "url_mr" TEXT NOT NULL,
    "fecha_entrega" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" "EstadoEntrega" NOT NULL DEFAULT 'PENDIENTE',
    "notas_internas" TEXT,

    CONSTRAINT "entregas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignaciones" (
    "id" TEXT NOT NULL,
    "entrega_id" TEXT NOT NULL,
    "docente_id" TEXT NOT NULL,
    "semana" DATE NOT NULL,
    "asignado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivada" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "asignaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "correcciones" (
    "id" TEXT NOT NULL,
    "asignacion_id" TEXT NOT NULL,
    "estado" "EstadoCorreccion" NOT NULL DEFAULT 'BORRADOR',
    "comentario_general" TEXT,
    "nota_final" DECIMAL(5,2),
    "aprobada_por" TEXT,
    "aprobada_en" TIMESTAMP(3),
    "comentario_revisor" TEXT,
    "creada_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizada_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "correcciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "items_correccion" (
    "id" TEXT NOT NULL,
    "correccion_id" TEXT NOT NULL,
    "item_rubrica_id" TEXT NOT NULL,
    "puntaje" DECIMAL(5,2),
    "valor_cualitativo" TEXT,
    "comentario" TEXT,

    CONSTRAINT "items_correccion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "semanas_revision" (
    "id" TEXT NOT NULL,
    "semana" DATE NOT NULL,
    "revisor_id" TEXT NOT NULL,
    "asignado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "semanas_revision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" TEXT NOT NULL,
    "correccion_id" TEXT NOT NULL,
    "accion" TEXT NOT NULL,
    "detalle" TEXT,
    "usuario_id" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracion" (
    "clave" TEXT NOT NULL,
    "valor" TEXT NOT NULL,
    "actualizada_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "configuracion_pkey" PRIMARY KEY ("clave")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "alumnos_legajo_key" ON "alumnos"("legajo");

-- CreateIndex
CREATE UNIQUE INDEX "semanas_revision_semana_key" ON "semanas_revision"("semana");

-- AddForeignKey
ALTER TABLE "tps" ADD CONSTRAINT "tps_rubrica_id_fkey" FOREIGN KEY ("rubrica_id") REFERENCES "rubricas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items_rubrica" ADD CONSTRAINT "items_rubrica_rubrica_id_fkey" FOREIGN KEY ("rubrica_id") REFERENCES "rubricas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_alumno_id_fkey" FOREIGN KEY ("alumno_id") REFERENCES "alumnos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_tp_id_fkey" FOREIGN KEY ("tp_id") REFERENCES "tps"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones" ADD CONSTRAINT "asignaciones_entrega_id_fkey" FOREIGN KEY ("entrega_id") REFERENCES "entregas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones" ADD CONSTRAINT "asignaciones_docente_id_fkey" FOREIGN KEY ("docente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "correcciones" ADD CONSTRAINT "correcciones_asignacion_id_fkey" FOREIGN KEY ("asignacion_id") REFERENCES "asignaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "correcciones" ADD CONSTRAINT "correcciones_aprobada_por_fkey" FOREIGN KEY ("aprobada_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items_correccion" ADD CONSTRAINT "items_correccion_correccion_id_fkey" FOREIGN KEY ("correccion_id") REFERENCES "correcciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items_correccion" ADD CONSTRAINT "items_correccion_item_rubrica_id_fkey" FOREIGN KEY ("item_rubrica_id") REFERENCES "items_rubrica"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "semanas_revision" ADD CONSTRAINT "semanas_revision_revisor_id_fkey" FOREIGN KEY ("revisor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_correccion_id_fkey" FOREIGN KEY ("correccion_id") REFERENCES "correcciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;
