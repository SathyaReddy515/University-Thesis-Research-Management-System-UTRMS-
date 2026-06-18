import { prisma } from "@/lib/prisma";

export class DBService {
  /**
   * TRANSACTION: Proposal Approval
   * Start transaction:
   * 1. Update proposal status and comments
   * 2. Update thesis status to IN_PROGRESS (if approved) or PROPOSAL_REJECTED (if rejected)
   * 3. Insert audit log record
   * Uses raw SQL transaction statements to demonstrate transaction control.
   */
  static async processProposal(
    proposalId: number,
    thesisId: number,
    status: "APPROVED" | "REJECTED",
    comments: string,
    performedBy: string
  ) {
    const thesisStatus = status === "APPROVED" ? "IN_PROGRESS" : "PROPOSAL_REJECTED";
    const proposalStatus = status;

    return await prisma.$transaction(async (tx) => {
      // 1. Update Proposal
      await tx.$executeRawUnsafe(
        "UPDATE `Proposal` SET `status` = ?, `comments` = ?, `processedAt` = NOW() WHERE `id` = ?",
        proposalStatus,
        comments,
        proposalId
      );

      // 2. Update Thesis
      await tx.$executeRawUnsafe(
        "UPDATE `Thesis` SET `status` = ? WHERE `id` = ?",
        thesisStatus,
        thesisId
      );

      // 3. Create Audit Log
      await tx.$executeRawUnsafe(
        "INSERT INTO `AuditLog` (`tableName`, `action`, `recordId`, `oldValues`, `newValues`, `performedBy`, `performedAt`) VALUES (?, ?, ?, ?, ?, ?, NOW())",
        "Proposal",
        "UPDATE",
        proposalId,
        "status: PENDING",
        `status: ${proposalStatus}, comments: ${comments}`,
        performedBy
      );

      return { success: true };
    });
  }

  /**
   * STORED PROCEDURE: Assign Supervisor
   * Calls MySQL stored procedure AssignSupervisor(thesis_id, faculty_id, assignment_type)
   */
  static async assignSupervisor(
    thesisId: number,
    facultyId: number,
    assignmentType: "SUPERVISOR" | "CO_SUPERVISOR"
  ) {
    // Call the stored procedure
    await prisma.$executeRawUnsafe(
      "CALL `AssignSupervisor`(?, ?, ?)",
      thesisId,
      facultyId,
      assignmentType
    );
    return { success: true };
  }

  /**
   * STORED PROCEDURE: ThesisProgress
   * Calls ThesisProgress(thesis_id, @percentage) to fetch completed milestones percentage
   */
  static async getThesisProgress(thesisId: number): Promise<number> {
    try {
      // Execute the procedure and output parameter
      await prisma.$executeRawUnsafe("CALL `ThesisProgress`(?, @p_completion_percentage)", thesisId);
      const result = (await prisma.$queryRawUnsafe(
        "SELECT @p_completion_percentage AS percentage"
      )) as any[];
      
      if (result && result.length > 0 && result[0].percentage !== null) {
        return parseInt(result[0].percentage);
      }
      return 0;
    } catch (error) {
      console.error("Error in ThesisProgress stored procedure:", error);
      return 0;
    }
  }

  /**
   * TRANSACTION: Final Evaluation
   * Start transaction:
   * 1. Insert Evaluation record
   * 2. Call Stored Procedure: CalculateGrade(thesis_id)
   * 3. Update Thesis status to COMPLETED
   * 4. Insert Audit Log record
   * Uses raw SQL transaction statements to demonstrate transaction control.
   */
  static async evaluateThesis(
    thesisId: number,
    presentationMarks: number,
    reportMarks: number,
    vivaMarks: number,
    performedBy: string
  ) {
    return await prisma.$transaction(async (tx) => {
      // 1. Insert Evaluation with placeholder total and grade
      await tx.$executeRawUnsafe(
        "INSERT INTO `Evaluation` (`thesisId`, `presentationMarks`, `reportMarks`, `vivaMarks`, `totalMarks`, `grade`, `evaluatedAt`) VALUES (?, ?, ?, ?, 0.00, 'F', NOW())",
        thesisId,
        presentationMarks,
        reportMarks,
        vivaMarks
      );

      // 2. Call Stored Procedure: CalculateGrade
      await tx.$executeRawUnsafe("CALL `CalculateGrade`(?)", thesisId);

      // 3. Update Thesis status to COMPLETED
      await tx.$executeRawUnsafe(
        "UPDATE `Thesis` SET `status` = 'COMPLETED' WHERE `id` = ?",
        thesisId
      );

      // Fetch the evaluation to log details
      const evalResult = (await tx.$queryRawUnsafe(
        "SELECT `id`, `totalMarks`, `grade` FROM `Evaluation` WHERE `thesisId` = ?",
        thesisId
      )) as any[];
      const evalId = evalResult[0]?.id || 0;
      const totalMarks = evalResult[0]?.totalMarks || 0;
      const grade = evalResult[0]?.grade || "F";

      // 4. Create Audit Log
      await tx.$executeRawUnsafe(
        "INSERT INTO `AuditLog` (`tableName`, `action`, `recordId`, `oldValues`, `newValues`, `performedBy`, `performedAt`) VALUES (?, ?, ?, ?, ?, ?, NOW())",
        "Evaluation",
        "INSERT",
        evalId,
        null,
        `thesisId: ${thesisId}, total: ${totalMarks}, grade: ${grade}`,
        performedBy
      );

      return { success: true, totalMarks, grade };
    });
  }

  /**
   * VIEW QUERIES: Fetch views directly from database
   */
  static async getStudentProgressView() {
    return (await prisma.$queryRawUnsafe("SELECT * FROM `StudentProgressView`")) as any[];
  }

  static async getFacultyWorkloadView() {
    return (await prisma.$queryRawUnsafe("SELECT * FROM `FacultyWorkloadView`")) as any[];
  }

  static async getPendingReviewView() {
    return (await prisma.$queryRawUnsafe("SELECT * FROM `PendingReviewView`")) as any[];
  }

  static async getUpcomingVivaView() {
    return (await prisma.$queryRawUnsafe("SELECT * FROM `UpcomingVivaView`")) as any[];
  }

  /**
   * TRANSACTION: Schedule Viva and Assign Panel
   */
  static async scheduleViva(
    thesisId: number,
    vivaDate: string,
    venue: string,
    panelFacultyIds: number[],
    performedBy: string
  ) {
    return await prisma.$transaction(async (tx) => {
      // 1. Insert Viva
      await tx.$executeRawUnsafe(
        "INSERT INTO `Viva` (`thesisId`, `vivaDate`, `venue`, `status`) VALUES (?, ?, ?, 'SCHEDULED')",
        thesisId,
        new Date(vivaDate),
        venue
      );

      const vivaResult = (await tx.$queryRawUnsafe(
        "SELECT `id` FROM `Viva` WHERE `thesisId` = ?",
        thesisId
      )) as any[];
      const vivaId = vivaResult[0]?.id;

      if (!vivaId) {
        throw new Error("Failed to insert Viva");
      }

      // 2. Insert Panel Members
      for (const facultyId of panelFacultyIds) {
        await tx.$executeRawUnsafe(
          "INSERT INTO `VivaPanel` (`vivaId`, `facultyId`) VALUES (?, ?)",
          vivaId,
          facultyId
        );
      }

      // 3. Update Thesis status
      await tx.$executeRawUnsafe(
        "UPDATE `Thesis` SET `status` = 'VIVA_SCHEDULED' WHERE `id` = ?",
        thesisId
      );

      // 4. Create Audit Log
      await tx.$executeRawUnsafe(
        "INSERT INTO `AuditLog` (`tableName`, `action`, `recordId`, `oldValues`, `newValues`, `performedBy`, `performedAt`) VALUES (?, ?, ?, ?, ?, ?, NOW())",
        "Viva",
        "INSERT",
        vivaId,
        null,
        `thesisId: ${thesisId}, date: ${vivaDate}, venue: ${venue}, panelMembersCount: ${panelFacultyIds.length}`,
        performedBy
      );

      return { success: true };
    });
  }
}
