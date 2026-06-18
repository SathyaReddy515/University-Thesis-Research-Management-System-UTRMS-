import { PrismaClient, Role, ThesisStatus, AssignmentType, MilestoneName, MilestoneStatus, ProposalStatus } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import * as crypto from "crypto";

function getPrismaClient() {
  const urlString = process.env.DATABASE_URL;
  if (!urlString) {
    throw new Error("DATABASE_URL env variable is not set");
  }
  const url = new URL(urlString);
  const user = url.username;
  const password = decodeURIComponent(url.password);
  const host = url.hostname;
  const port = url.port ? parseInt(url.port) : 3306;
  const database = url.pathname.replace(/^\//, "");

  const adapter = new PrismaMariaDb({
    host,
    port,
    user,
    password,
    database,
  });

  return new PrismaClient({ adapter });
}

const prisma = getPrismaClient();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function main() {
  console.log("Seeding database...");

  // 1. Clean existing records (due to cascade, deleting users and departments cleans most tables)
  await prisma.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 0;");
  await prisma.auditLog.deleteMany();
  await prisma.evaluation.deleteMany();
  await prisma.vivaPanel.deleteMany();
  await prisma.viva.deleteMany();
  await prisma.review.deleteMany();
  await prisma.document.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.proposal.deleteMany();
  await prisma.reviewerAssignment.deleteMany();
  await prisma.supervisorAssignment.deleteMany();
  await prisma.thesisMember.deleteMany();
  await prisma.thesis.deleteMany();
  await prisma.student.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 1;");

  console.log("Existing data cleared.");

  // 2. Create Departments
  const cs = await prisma.department.create({
    data: { name: "Computer Science and Engineering", code: "CSE" },
  });
  const ee = await prisma.department.create({
    data: { name: "Electrical and Electronics Engineering", code: "EEE" },
  });
  const me = await prisma.department.create({
    data: { name: "Mechanical Engineering", code: "ME" },
  });
  console.log("Departments created.");

  // 3. Create Admin User
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@utrms.edu",
      password: hashPassword("admin123"),
      name: "System Administrator",
      role: Role.ADMIN,
    },
  });
  console.log("Admin user created.");

  // 4. Create Faculty Users & Profiles
  const f1User = await prisma.user.create({
    data: {
      email: "faculty1@utrms.edu",
      password: hashPassword("faculty123"),
      name: "Dr. Alice Smith",
      role: Role.FACULTY,
    },
  });
  const faculty1 = await prisma.faculty.create({
    data: {
      designation: "Professor",
      specialization: "Artificial Intelligence & ML",
      departmentId: cs.id,
      userId: f1User.id,
    },
  });

  const f2User = await prisma.user.create({
    data: {
      email: "faculty2@utrms.edu",
      password: hashPassword("faculty123"),
      name: "Dr. Bob Jones",
      role: Role.FACULTY,
    },
  });
  const faculty2 = await prisma.faculty.create({
    data: {
      designation: "Associate Professor",
      specialization: "Distributed Systems & Cloud",
      departmentId: cs.id,
      userId: f2User.id,
    },
  });

  const f3User = await prisma.user.create({
    data: {
      email: "faculty3@utrms.edu",
      password: hashPassword("faculty123"),
      name: "Dr. Charlie Green",
      role: Role.FACULTY,
    },
  });
  const faculty3 = await prisma.faculty.create({
    data: {
      designation: "Professor",
      specialization: "Smart Grid Technologies",
      departmentId: ee.id,
      userId: f3User.id,
    },
  });
  console.log("Faculty profiles created.");

  // 5. Create Student Users & Profiles
  const s1User = await prisma.user.create({
    data: {
      email: "student1@utrms.edu",
      password: hashPassword("student123"),
      name: "John Doe",
      role: Role.STUDENT,
    },
  });
  const student1 = await prisma.student.create({
    data: {
      rollNumber: "CS-2023-001",
      cgpa: 9.25,
      departmentId: cs.id,
      userId: s1User.id,
    },
  });

  const s2User = await prisma.user.create({
    data: {
      email: "student2@utrms.edu",
      password: hashPassword("student123"),
      name: "Jane Miller",
      role: Role.STUDENT,
    },
  });
  const student2 = await prisma.student.create({
    data: {
      rollNumber: "CS-2023-002",
      cgpa: 8.70,
      departmentId: cs.id,
      userId: s2User.id,
    },
  });

  const s3User = await prisma.user.create({
    data: {
      email: "student3@utrms.edu",
      password: hashPassword("student123"),
      name: "Alex Taylor",
      role: Role.STUDENT,
    },
  });
  const student3 = await prisma.student.create({
    data: {
      rollNumber: "EE-2023-001",
      cgpa: 7.80,
      departmentId: ee.id,
      userId: s3User.id,
    },
  });
  console.log("Student profiles created.");

  // 6. Create Thesis 1 (Group Project - Approved)
  const thesis1 = await prisma.thesis.create({
    data: {
      title: "Deep Learning for Smart Grid Optimization",
      description: "This project explores convolutional and recurrent architectures for optimizing power distribution grids.",
      status: ThesisStatus.IN_PROGRESS,
    },
  });

  // Assign Students to Thesis 1
  await prisma.thesisMember.createMany({
    data: [
      { thesisId: thesis1.id, studentId: student1.id },
      { thesisId: thesis1.id, studentId: student2.id },
    ],
  });

  // Assign Supervisor & Reviewer to Thesis 1
  await prisma.supervisorAssignment.create({
    data: {
      thesisId: thesis1.id,
      facultyId: faculty1.id,
      assignmentType: AssignmentType.SUPERVISOR,
    },
  });
  await prisma.reviewerAssignment.create({
    data: {
      thesisId: thesis1.id,
      facultyId: faculty2.id,
    },
  });

  // Create Proposal for Thesis 1 (Approved)
  await prisma.proposal.create({
    data: {
      thesisId: thesis1.id,
      title: "Deep Learning for Smart Grid Optimization",
      description: "Using GNNs and RL to balance electrical loads in real-time.",
      status: ProposalStatus.APPROVED,
      comments: "Excellent topic proposal, approved for research.",
      processedAt: new Date(),
    },
  });

  // Create Milestones for Thesis 1
  await prisma.milestone.createMany({
    data: [
      { thesisId: thesis1.id, name: MilestoneName.PROPOSAL, status: MilestoneStatus.COMPLETED, completedAt: new Date() },
      { thesisId: thesis1.id, name: MilestoneName.LITERATURE_REVIEW, status: MilestoneStatus.COMPLETED, completedAt: new Date() },
      { thesisId: thesis1.id, name: MilestoneName.MID_REVIEW, status: MilestoneStatus.PENDING },
      { thesisId: thesis1.id, name: MilestoneName.DRAFT_SUBMISSION, status: MilestoneStatus.PENDING },
      { thesisId: thesis1.id, name: MilestoneName.FINAL_SUBMISSION, status: MilestoneStatus.PENDING },
    ],
  });

  // 7. Create Thesis 2 (Single Student - Pending Proposal)
  const thesis2 = await prisma.thesis.create({
    data: {
      title: "Blockchain-Based Academic Credential Verification",
      description: "Designing a decentralized ledger system for verifying university degrees and research achievements.",
      status: ThesisStatus.PROPOSAL_PENDING,
    },
  });

  // Assign Student to Thesis 2
  await prisma.thesisMember.create({
    data: { thesisId: thesis2.id, studentId: student3.id },
  });

  // Create Proposal for Thesis 2 (Pending)
  await prisma.proposal.create({
    data: {
      thesisId: thesis2.id,
      title: "Blockchain-Based Academic Credential Verification",
      description: "Implementing verification using Ethereum smart contracts.",
      status: ProposalStatus.PENDING,
    },
  });

  // Create Milestones for Thesis 2 (All pending)
  await prisma.milestone.createMany({
    data: [
      { thesisId: thesis2.id, name: MilestoneName.PROPOSAL, status: MilestoneStatus.PENDING },
      { thesisId: thesis2.id, name: MilestoneName.LITERATURE_REVIEW, status: MilestoneStatus.PENDING },
      { thesisId: thesis2.id, name: MilestoneName.MID_REVIEW, status: MilestoneStatus.PENDING },
      { thesisId: thesis2.id, name: MilestoneName.DRAFT_SUBMISSION, status: MilestoneStatus.PENDING },
      { thesisId: thesis2.id, name: MilestoneName.FINAL_SUBMISSION, status: MilestoneStatus.PENDING },
    ],
  });

  // 8. Insert initial Audit logs to verify DB capability
  await prisma.auditLog.createMany({
    data: [
      { tableName: "Thesis", action: "INSERT", recordId: thesis1.id, newValues: `title: ${thesis1.title}`, performedBy: "SYSTEM" },
      { tableName: "Thesis", action: "INSERT", recordId: thesis2.id, newValues: `title: ${thesis2.title}`, performedBy: "SYSTEM" },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
