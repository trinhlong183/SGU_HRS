import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { Pool } from 'pg';
import { UserRole } from '@sgu-hrs/shared';
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not defined');
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function seedOrgUnits() {
  const school = await prisma.orgUnit.upsert({
    where: { code: 'SGU' },
    update: {
      name: 'Trường Đại học Sài Gòn',
      unitType: 'SCHOOL',
      isActive: true,
      displayOrder: 1,
    },
    create: {
      code: 'SGU',
      name: 'Trường Đại học Sài Gòn',
      unitType: 'SCHOOL',
      isActive: true,
      displayOrder: 1,
    },
  });

  const childUnits = [
    {
      code: 'PHONG_TCCB',
      name: 'Phòng Tổ chức Cán bộ',
      unitType: 'DEPARTMENT',
      displayOrder: 2,
    },
    {
      code: 'PHONG_HC_TH',
      name: 'Phòng Hành chính - Tổng hợp',
      unitType: 'DEPARTMENT',
      displayOrder: 3,
    },
    {
      code: 'KHOA_CNTT',
      name: 'Khoa Công nghệ Thông tin',
      unitType: 'FACULTY',
      displayOrder: 4,
    },
    {
      code: 'KHOA_TOAN_UD',
      name: 'Khoa Toán - Ứng dụng',
      unitType: 'FACULTY',
      displayOrder: 5,
    },
    {
      code: 'TRUNG_TAM_CNTT',
      name: 'Trung tâm Công nghệ Thông tin',
      unitType: 'CENTER',
      displayOrder: 6,
    },
  ];

  for (const unit of childUnits) {
    await prisma.orgUnit.upsert({
      where: { code: unit.code },
      update: {
        name: unit.name,
        unitType: unit.unitType,
        parentId: school.id,
        isActive: true,
        displayOrder: unit.displayOrder,
      },
      create: {
        code: unit.code,
        name: unit.name,
        unitType: unit.unitType,
        parentId: school.id,
        isActive: true,
        displayOrder: unit.displayOrder,
      },
    });
  }

  return school;
}

async function seedAdminUser(orgUnitId: number) {
  const passwordHash = await bcrypt.hash('Admin@123', 10);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      fullName: 'Quản trị hệ thống',
      role: UserRole.ADMIN,
      orgUnitId,
      isActive: true,
    },
    create: {
      username: 'admin',
      passwordHash,
      fullName: 'Quản trị hệ thống',
      role: UserRole.ADMIN,
      orgUnitId,
      isActive: true,
    },
  });
}

async function main() {
  const school = await seedOrgUnits();
  await seedAdminUser(school.id);
  console.log('Seeded org_units and default admin user successfully.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
