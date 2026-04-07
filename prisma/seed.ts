import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10)

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@plataforma.edu' },
    update: {},
    create: {
      nombre: 'Administrador',
      email: 'admin@plataforma.edu',
      passwordHash,
      rol: 'ADMIN',
    },
  })

  console.log(`Admin creado: ${admin.email}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
