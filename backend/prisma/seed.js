"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database...');
    const passwordHash = await bcryptjs_1.default.hash('password123', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@vitalbytes.com' },
        update: {},
        create: {
            email: 'admin@vitalbytes.com',
            passwordHash,
            fullName: 'VitalBytes Admin',
            role: client_1.UserRole.vitalbytes_staff,
            isVerified: true,
        },
    });
    console.log('✅ Created admin:', admin.email);
    const customer = await prisma.user.upsert({
        where: { email: 'patient@example.com' },
        update: {},
        create: {
            email: 'patient@example.com',
            passwordHash,
            fullName: 'John Doe',
            phone: '+1-555-0101',
            role: client_1.UserRole.customer,
            isVerified: true,
        },
    });
    console.log('✅ Created customer:', customer.email);
    const hospital = await prisma.hospital.upsert({
        where: { licenseNumber: 'HOSP-001' },
        update: {},
        create: {
            name: 'City General Hospital',
            address: '123 Medical Center Dr',
            city: 'San Francisco',
            state: 'CA',
            phone: '+1-555-1000',
            email: 'info@citygeneral.com',
            licenseNumber: 'HOSP-001',
            verificationStatus: client_1.VerificationStatus.approved,
            description: 'Leading multi-specialty hospital in the Bay Area',
        },
    });
    console.log('✅ Created hospital:', hospital.name);
    const hospitalStaff = await prisma.user.upsert({
        where: { email: 'staff@citygeneral.com' },
        update: {},
        create: {
            email: 'staff@citygeneral.com',
            passwordHash,
            fullName: 'Dr. Sarah Mitchell',
            phone: '+1-555-1001',
            role: client_1.UserRole.hospital_staff,
            isVerified: true,
            hospitalId: hospital.id,
        },
    });
    console.log('✅ Created hospital staff:', hospitalStaff.email);
    const doctors = await Promise.all([
        prisma.doctor.upsert({
            where: { id: 'doc-1' },
            update: {},
            create: {
                id: 'doc-1',
                hospitalId: hospital.id,
                userId: hospitalStaff.id,
                fullName: 'Dr. Sarah Mitchell',
                specialty: 'Cardiology',
                qualification: 'MD, FACC',
                experienceYears: 15,
                consultationFee: 250,
                availableSlots: [
                    { dayOfWeek: 1, startTime: '09:00', endTime: '12:00', isAvailable: true },
                    { dayOfWeek: 3, startTime: '14:00', endTime: '17:00', isAvailable: true },
                    { dayOfWeek: 5, startTime: '09:00', endTime: '12:00', isAvailable: true },
                ],
                bio: 'Board-certified cardiologist with expertise in preventive cardiology and heart failure management.',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
            },
        }),
        prisma.doctor.upsert({
            where: { id: 'doc-2' },
            update: {},
            create: {
                id: 'doc-2',
                hospitalId: hospital.id,
                fullName: 'Dr. James Chen',
                specialty: 'Dermatology',
                qualification: 'MD, FAAD',
                experienceYears: 10,
                consultationFee: 200,
                availableSlots: [
                    { dayOfWeek: 2, startTime: '10:00', endTime: '13:00', isAvailable: true },
                    { dayOfWeek: 4, startTime: '10:00', endTime: '13:00', isAvailable: true },
                ],
                bio: 'Dermatologist specializing in medical, surgical, and cosmetic dermatology.',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
            },
        }),
        prisma.doctor.upsert({
            where: { id: 'doc-3' },
            update: {},
            create: {
                id: 'doc-3',
                hospitalId: hospital.id,
                fullName: 'Dr. Emily Rodriguez',
                specialty: 'Pediatrics',
                qualification: 'MD, FAAP',
                experienceYears: 12,
                consultationFee: 180,
                availableSlots: [
                    { dayOfWeek: 1, startTime: '08:00', endTime: '12:00', isAvailable: true },
                    { dayOfWeek: 2, startTime: '08:00', endTime: '12:00', isAvailable: true },
                    { dayOfWeek: 3, startTime: '08:00', endTime: '12:00', isAvailable: true },
                    { dayOfWeek: 4, startTime: '08:00', endTime: '12:00', isAvailable: true },
                    { dayOfWeek: 5, startTime: '08:00', endTime: '12:00', isAvailable: true },
                ],
                bio: 'Pediatrician with focus on child development and preventive care.',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
            },
        }),
        prisma.doctor.upsert({
            where: { id: 'doc-4' },
            update: {},
            create: {
                id: 'doc-4',
                hospitalId: hospital.id,
                fullName: 'Dr. Michael Thompson',
                specialty: 'Orthopedics',
                qualification: 'MD, FAOA',
                experienceYears: 18,
                consultationFee: 300,
                availableSlots: [
                    { dayOfWeek: 1, startTime: '13:00', endTime: '16:00', isAvailable: true },
                    { dayOfWeek: 4, startTime: '13:00', endTime: '16:00', isAvailable: true },
                ],
                bio: 'Orthopedic surgeon specializing in sports medicine and joint replacement.',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
            },
        }),
        prisma.doctor.upsert({
            where: { id: 'doc-5' },
            update: {},
            create: {
                id: 'doc-5',
                hospitalId: hospital.id,
                fullName: 'Dr. Lisa Park',
                specialty: 'Neurology',
                qualification: 'MD, FAAN',
                experienceYears: 14,
                consultationFee: 280,
                availableSlots: [
                    { dayOfWeek: 2, startTime: '14:00', endTime: '17:00', isAvailable: true },
                    { dayOfWeek: 5, startTime: '14:00', endTime: '17:00', isAvailable: true },
                ],
                bio: 'Neurologist with expertise in headache disorders, epilepsy, and neurodegenerative diseases.',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa',
            },
        }),
    ]);
    console.log('✅ Created doctors:', doctors.map(d => d.fullName).join(', '));
    const advisor = await prisma.user.upsert({
        where: { email: 'advisor@vitalbytes.com' },
        update: {},
        create: {
            email: 'advisor@vitalbytes.com',
            passwordHash,
            fullName: 'Health Advisor Jane',
            role: client_1.UserRole.vitalbytes_staff,
            isVerified: true,
        },
    });
    console.log('✅ Created advisor:', advisor.email);
    console.log('🎉 Seeding completed!');
}
main()
    .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
