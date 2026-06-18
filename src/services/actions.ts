"use server";

import { prisma } from "@/lib/prisma";
import { DBService } from "./dbService";
import { Role, ThesisStatus, MilestoneName, MilestoneStatus, ProposalStatus } from "@prisma/client";
import * as crypto from "crypto";
import { revalidatePath } from "next/cache";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// ----------------------------------------------------
// 1. DEPARTMENT MANAGEMENT
// ----------------------------------------------------
export async function getDepartments() {
  return await prisma.department.findMany({
    orderBy: { name: "asc" },
  });
}

export async function createDepartment(name: string, code: string) {
  try {
    const dept = await prisma.department.create({
      data: { name, code },
    });
    revalidatePath("/admin/departments");
    return { success: true, data: dept };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create department" };
  }
}

export async function updateDepartment(id: number, name: string, code: string) {
  try {
    const dept = await prisma.department.update({
      where: { id },
      data: { name, code },
    });
    revalidatePath("/admin/departments");
    return { success: true, data: dept };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update department" };
  }
}

export async function deleteDepartment(id: number) {
  try {
    await prisma.department.delete({ where: { id } });
    revalidatePath("/admin/departments");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete department" };
  }
}

// ----------------------------------------------------
// 2. STUDENT MANAGEMENT
// ----------------------------------------------------
export async function getStudents() {
  return await prisma.student.findMany({
    include: {
      user: true,
      department: true,
    },
    orderBy: { rollNumber: "asc" },
  });
}

export async function createStudent(data: any) {
  try {
    const { email, password, name, rollNumber, cgpa, departmentId } = data;
    
    // Create student user and profile in a transaction
    const student = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashPassword(password),
          name,
          role: Role.STUDENT,
        },
      });

      return await tx.student.create({
        data: {
          rollNumber,
          cgpa: parseFloat(cgpa),
          departmentId: parseInt(departmentId),
          userId: user.id,
        },
      });
    });

    revalidatePath("/admin/students");
    return { success: true, data: student };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create student" };
  }
}

export async function updateStudent(id: number, data: any) {
  try {
    const { name, rollNumber, cgpa, departmentId } = data;

    await prisma.$transaction(async (tx) => {
      const student = await tx.student.update({
        where: { id },
        data: {
          rollNumber,
          cgpa: parseFloat(cgpa),
          departmentId: parseInt(departmentId),
        },
      });

      await tx.user.update({
        where: { id: student.userId },
        data: { name },
      });
    });

    revalidatePath("/admin/students");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update student" };
  }
}

export async function deleteStudent(id: number) {
  try {
    const student = await prisma.student.findUnique({ where: { id } });
    if (student) {
      await prisma.user.delete({ where: { id: student.userId } });
    }
    revalidatePath("/admin/students");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete student" };
  }
}

// ----------------------------------------------------
// 3. FACULTY MANAGEMENT
// ----------------------------------------------------
export async function getFaculty() {
  return await prisma.faculty.findMany({
    include: {
      user: true,
      department: true,
    },
    orderBy: { id: "asc" },
  });
}

export async function createFaculty(data: any) {
  try {
    const { email, password, name, designation, specialization, departmentId } = data;

    const faculty = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashPassword(password),
          name,
          role: Role.FACULTY,
        },
      });

      return await tx.faculty.create({
        data: {
          designation,
          specialization,
          departmentId: parseInt(departmentId),
          userId: user.id,
        },
      });
    });

    revalidatePath("/admin/faculty");
    return { success: true, data: faculty };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create faculty" };
  }
}

export async function updateFaculty(id: number, data: any) {
  try {
    const { name, designation, specialization, departmentId } = data;

    await prisma.$transaction(async (tx) => {
      const faculty = await tx.faculty.update({
        where: { id },
        data: {
          designation,
          specialization,
          departmentId: parseInt(departmentId),
        },
      });

      await tx.user.update({
        where: { id: faculty.userId },
        data: { name },
      });
    });

    revalidatePath("/admin/faculty");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update faculty" };
  }
}

export async function deleteFaculty(id: number) {
  try {
    const faculty = await prisma.faculty.findUnique({ where: { id } });
    if (faculty) {
      await prisma.user.delete({ where: { id: faculty.userId } });
    }
    revalidatePath("/admin/faculty");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete faculty" };
  }
}

// ----------------------------------------------------
// 4. THESIS MANAGEMENT & PROPOSALS
// ----------------------------------------------------
export async function getTheses() {
  return await prisma.thesis.findMany({
    include: {
      members: { include: { student: { include: { user: true, department: true } } } },
      supervisors: { include: { faculty: { include: { user: true, department: true } } } },
      reviewers: { include: { faculty: { include: { user: true, department: true } } } },
      proposal: true,
      milestones: true,
      documents: { orderBy: { versionNo: "desc" } },
      reviews: { include: { faculty: { include: { user: true } }, document: true } },
      viva: { include: { panels: { include: { faculty: { include: { user: true } } } } } },
      evaluation: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getStudentThesis(userId: number) {
  const student = await prisma.student.findUnique({
    where: { userId },
  });

  if (!student) return null;

  return await prisma.thesis.findFirst({
    where: {
      members: {
        some: { studentId: student.id },
      },
    },
    include: {
      members: { include: { student: { include: { user: true, department: true } } } },
      supervisors: { include: { faculty: { include: { user: true, department: true } } } },
      reviewers: { include: { faculty: { include: { user: true, department: true } } } },
      proposal: true,
      milestones: true,
      documents: { orderBy: { versionNo: "desc" } },
      reviews: { include: { faculty: { include: { user: true } }, document: true } },
      viva: { include: { panels: { include: { faculty: { include: { user: true } } } } } },
      evaluation: true,
    },
  });
}

export async function getFacultyAssignedTheses(userId: number) {
  const faculty = await prisma.faculty.findUnique({
    where: { userId },
  });

  if (!faculty) return [];

  return await prisma.thesis.findMany({
    where: {
      OR: [
        { supervisors: { some: { facultyId: faculty.id } } },
        { reviewers: { some: { facultyId: faculty.id } } },
      ],
    },
    include: {
      members: { include: { student: { include: { user: true, department: true } } } },
      supervisors: { include: { faculty: { include: { user: true, department: true } } } },
      reviewers: { include: { faculty: { include: { user: true, department: true } } } },
      proposal: true,
      milestones: true,
      documents: { orderBy: { versionNo: "desc" } },
      reviews: true,
      viva: true,
      evaluation: true,
    },
  });
}

export async function submitProposal(data: any) {
  try {
    const { title, description, studentUserId, studentIds } = data;

    // 1. Create a Thesis record with status PROPOSAL_PENDING
    const thesis = await prisma.thesis.create({
      data: {
        title,
        description,
        status: ThesisStatus.PROPOSAL_PENDING,
      },
    });

    // 2. Associate students (group project support)
    const membersData = studentIds.map((sid: number) => ({
      thesisId: thesis.id,
      studentId: sid,
    }));
    await prisma.thesisMember.createMany({ data: membersData });

    // 3. Create Proposal record
    const proposal = await prisma.proposal.create({
      data: {
        thesisId: thesis.id,
        title,
        description,
        status: ProposalStatus.PENDING,
      },
    });

    // 4. Initialize Milestones
    const milestones = [
      MilestoneName.PROPOSAL,
      MilestoneName.LITERATURE_REVIEW,
      MilestoneName.MID_REVIEW,
      MilestoneName.DRAFT_SUBMISSION,
      MilestoneName.FINAL_SUBMISSION,
    ].map((name) => ({
      thesisId: thesis.id,
      name,
      status: MilestoneStatus.PENDING,
    }));
    await prisma.milestone.createMany({ data: milestones });

    revalidatePath("/dashboard/student");
    return { success: true, data: proposal };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to submit proposal" };
  }
}

// TRANSACTION CALL: Proposal Approval / Rejection
export async function processProposal(proposalId: number, thesisId: number, status: "APPROVED" | "REJECTED", comments: string, adminEmail: string) {
  try {
    const result = await DBService.processProposal(proposalId, thesisId, status, comments, adminEmail);
    
    // If approved, mark the Proposal milestone as completed
    if (status === "APPROVED") {
      await prisma.milestone.update({
        where: { thesisId_name: { thesisId, name: MilestoneName.PROPOSAL } },
        data: { status: MilestoneStatus.COMPLETED, completedAt: new Date() },
      });
    }

    revalidatePath("/admin/supervisors");
    revalidatePath("/dashboard/admin");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to process proposal" };
  }
}

// STORED PROCEDURE CALL: Assign Supervisor
export async function assignSupervisor(thesisId: number, facultyId: number, assignmentType: "SUPERVISOR" | "CO_SUPERVISOR") {
  try {
    await DBService.assignSupervisor(thesisId, facultyId, assignmentType);
    revalidatePath("/admin/supervisors");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to assign supervisor" };
  }
}

export async function assignReviewer(thesisId: number, facultyId: number) {
  try {
    await prisma.reviewerAssignment.upsert({
      where: { thesisId_facultyId: { thesisId, facultyId } },
      create: { thesisId, facultyId },
      update: {},
    });
    
    // Log audit
    await prisma.auditLog.create({
      data: {
        tableName: "ReviewerAssignment",
        action: "INSERT",
        recordId: thesisId,
        newValues: `facultyId: ${facultyId}`,
        performedBy: "ADMIN",
      },
    });

    revalidatePath("/admin/reviewers");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to assign reviewer" };
  }
}

// ----------------------------------------------------
// 5. MILESTONES & DOCUMENTS & REVIEWS
// ----------------------------------------------------
export async function completeMilestone(thesisId: number, milestoneName: MilestoneName) {
  try {
    const milestone = await prisma.milestone.update({
      where: { thesisId_name: { thesisId, name: milestoneName } },
      data: { status: MilestoneStatus.COMPLETED, completedAt: new Date() },
    });
    revalidatePath("/dashboard/student");
    return { success: true, data: milestone };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to complete milestone" };
  }
}

// DOCUMENT UPLOAD WITH VERSIONING TRIGGER
export async function uploadDocument(thesisId: number, fileName: string, filePath: string) {
  try {
    // 1. Fetch current max version using raw SQL (trigger will also double check this!)
    const currentDocs = await prisma.document.findMany({
      where: { thesisId },
      orderBy: { versionNo: "desc" },
      take: 1,
    });
    const nextVersion = currentDocs.length > 0 ? currentDocs[0].versionNo + 1 : 1;

    // 2. Perform insert. This will fire the MySQL trigger: Document_Before_Insert
    // If the version is not incremented correctly, the trigger will fail and roll back!
    await prisma.document.create({
      data: {
        thesisId,
        fileName,
        filePath,
        versionNo: nextVersion,
      },
    });

    revalidatePath("/student/upload");
    revalidatePath("/dashboard/student");
    return { success: true };
  } catch (error: any) {
    console.error("Upload error details:", error);
    return { success: false, error: error.message || "Failed to upload document (Trigger rejected the version)" };
  }
}

export async function submitReview(data: any) {
  try {
    const { thesisId, documentId, facultyId, score, comments } = data;

    const review = await prisma.review.create({
      data: {
        thesisId,
        documentId,
        facultyId,
        score: parseInt(score),
        comments,
      },
    });

    // Automatically check milestones
    // E.g., if a draft or final review is done, it will advance milestones.
    // For simplicity, we can let user advance or do it here.

    revalidatePath("/dashboard/faculty");
    revalidatePath("/faculty/review");
    return { success: true, data: review };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to submit review" };
  }
}

// ----------------------------------------------------
// 6. VIVA MANAGEMENT & FINAL EVALUATION
// ----------------------------------------------------

// TRANSACTION CALL: Schedule Viva
export async function scheduleViva(thesisId: number, vivaDate: string, venue: string, panelFacultyIds: number[], adminEmail: string) {
  try {
    await DBService.scheduleViva(thesisId, vivaDate, venue, panelFacultyIds, adminEmail);
    revalidatePath("/admin/viva");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to schedule viva" };
  }
}

// TRANSACTION & STORED PROCEDURE CALL: Final Evaluation
export async function evaluateThesis(thesisId: number, presentationMarks: number, reportMarks: number, vivaMarks: number, adminEmail: string) {
  try {
    const result = await DBService.evaluateThesis(
      thesisId,
      parseFloat(presentationMarks as any),
      parseFloat(reportMarks as any),
      parseFloat(vivaMarks as any),
      adminEmail
    );
    
    // Complete the final submission/evaluation milestones
    await prisma.milestone.update({
      where: { thesisId_name: { thesisId, name: MilestoneName.FINAL_SUBMISSION } },
      data: { status: MilestoneStatus.COMPLETED, completedAt: new Date() },
    });

    revalidatePath("/admin/reports");
    revalidatePath("/dashboard/admin");
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to finalize evaluation" };
  }
}

// ----------------------------------------------------
// 7. VIEWS & REPORTS
// ----------------------------------------------------
export async function getAdminDashboardStats() {
  const totalStudents = await prisma.student.count();
  const totalFaculty = await prisma.faculty.count();
  const activeThesis = await prisma.thesis.count({
    where: {
      status: {
        in: [ThesisStatus.IN_PROGRESS, ThesisStatus.UNDER_REVIEW, ThesisStatus.VIVA_SCHEDULED],
      },
    },
  });
  
  const pendingReviews = await prisma.$queryRawUnsafe("SELECT COUNT(*) as count FROM `PendingReviewView`") as any[];
  const pendingReviewsCount = pendingReviews.length > 0 ? Number(pendingReviews[0].count || 0) : 0;

  const upcomingVivas = await prisma.viva.count({
    where: { status: "SCHEDULED" },
  });

  const departmentStats = await prisma.department.findMany({
    select: {
      code: true,
      name: true,
      _count: {
        select: { students: true, faculty: true },
      },
    },
  });

  return {
    totalStudents,
    totalFaculty,
    activeThesis,
    pendingReviewsCount,
    upcomingVivas,
    departmentStats,
  };
}

export async function getReportsData() {
  const studentProgress = await DBService.getStudentProgressView();
  const facultyWorkload = await DBService.getFacultyWorkloadView();
  const pendingReviews = await DBService.getPendingReviewView();
  const upcomingVivas = await DBService.getUpcomingVivaView();
  
  const auditLogs = await prisma.auditLog.findMany({
    orderBy: { performedAt: "desc" },
    take: 50,
  });

  return {
    studentProgress,
    facultyWorkload,
    pendingReviews,
    upcomingVivas,
    auditLogs,
  };
}
