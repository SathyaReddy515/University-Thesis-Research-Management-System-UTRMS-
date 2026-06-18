-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `role` ENUM('STUDENT', 'FACULTY', 'ADMIN') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Department` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Department_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Student` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `rollNumber` VARCHAR(191) NOT NULL,
    `cgpa` DECIMAL(4, 2) NOT NULL,
    `departmentId` INTEGER NOT NULL,
    `userId` INTEGER NOT NULL,

    UNIQUE INDEX `Student_rollNumber_key`(`rollNumber`),
    UNIQUE INDEX `Student_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Faculty` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `designation` VARCHAR(191) NOT NULL,
    `specialization` VARCHAR(191) NOT NULL,
    `departmentId` INTEGER NOT NULL,
    `userId` INTEGER NOT NULL,

    UNIQUE INDEX `Faculty_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Thesis` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `status` ENUM('PROPOSAL_PENDING', 'PROPOSAL_APPROVED', 'PROPOSAL_REJECTED', 'IN_PROGRESS', 'UNDER_REVIEW', 'VIVA_SCHEDULED', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'PROPOSAL_PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ThesisMember` (
    `thesisId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,

    PRIMARY KEY (`thesisId`, `studentId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SupervisorAssignment` (
    `thesisId` INTEGER NOT NULL,
    `facultyId` INTEGER NOT NULL,
    `assignmentType` ENUM('SUPERVISOR', 'CO_SUPERVISOR') NOT NULL DEFAULT 'SUPERVISOR',

    PRIMARY KEY (`thesisId`, `facultyId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ReviewerAssignment` (
    `thesisId` INTEGER NOT NULL,
    `facultyId` INTEGER NOT NULL,

    PRIMARY KEY (`thesisId`, `facultyId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Proposal` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `thesisId` INTEGER NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `comments` TEXT NULL,
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `processedAt` DATETIME(3) NULL,

    UNIQUE INDEX `Proposal_thesisId_key`(`thesisId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Milestone` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `thesisId` INTEGER NOT NULL,
    `name` ENUM('PROPOSAL', 'LITERATURE_REVIEW', 'MID_REVIEW', 'DRAFT_SUBMISSION', 'FINAL_SUBMISSION') NOT NULL,
    `status` ENUM('PENDING', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    `completedAt` DATETIME(3) NULL,

    UNIQUE INDEX `Milestone_thesisId_name_key`(`thesisId`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Document` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `thesisId` INTEGER NOT NULL,
    `fileName` VARCHAR(191) NOT NULL,
    `filePath` VARCHAR(191) NOT NULL,
    `versionNo` INTEGER NOT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Document_thesisId_versionNo_key`(`thesisId`, `versionNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Review` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `thesisId` INTEGER NOT NULL,
    `documentId` INTEGER NOT NULL,
    `facultyId` INTEGER NOT NULL,
    `score` INTEGER NOT NULL,
    `comments` TEXT NOT NULL,
    `reviewDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Viva` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `thesisId` INTEGER NOT NULL,
    `vivaDate` DATETIME(3) NOT NULL,
    `venue` VARCHAR(191) NOT NULL,
    `status` ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',

    UNIQUE INDEX `Viva_thesisId_key`(`thesisId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VivaPanel` (
    `vivaId` INTEGER NOT NULL,
    `facultyId` INTEGER NOT NULL,

    PRIMARY KEY (`vivaId`, `facultyId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Evaluation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `thesisId` INTEGER NOT NULL,
    `presentationMarks` DECIMAL(5, 2) NOT NULL,
    `reportMarks` DECIMAL(5, 2) NOT NULL,
    `vivaMarks` DECIMAL(5, 2) NOT NULL,
    `totalMarks` DECIMAL(5, 2) NOT NULL,
    `grade` VARCHAR(2) NOT NULL,
    `evaluatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Evaluation_thesisId_key`(`thesisId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tableName` VARCHAR(191) NOT NULL,
    `action` ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    `recordId` INTEGER NOT NULL,
    `oldValues` TEXT NULL,
    `newValues` TEXT NULL,
    `performedBy` VARCHAR(191) NOT NULL,
    `performedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Student` ADD CONSTRAINT `Student_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `Department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Student` ADD CONSTRAINT `Student_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Faculty` ADD CONSTRAINT `Faculty_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `Department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Faculty` ADD CONSTRAINT `Faculty_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ThesisMember` ADD CONSTRAINT `ThesisMember_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ThesisMember` ADD CONSTRAINT `ThesisMember_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `Student`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SupervisorAssignment` ADD CONSTRAINT `SupervisorAssignment_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SupervisorAssignment` ADD CONSTRAINT `SupervisorAssignment_facultyId_fkey` FOREIGN KEY (`facultyId`) REFERENCES `Faculty`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ReviewerAssignment` ADD CONSTRAINT `ReviewerAssignment_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ReviewerAssignment` ADD CONSTRAINT `ReviewerAssignment_facultyId_fkey` FOREIGN KEY (`facultyId`) REFERENCES `Faculty`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Proposal` ADD CONSTRAINT `Proposal_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Milestone` ADD CONSTRAINT `Milestone_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Document` ADD CONSTRAINT `Document_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_documentId_fkey` FOREIGN KEY (`documentId`) REFERENCES `Document`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_facultyId_fkey` FOREIGN KEY (`facultyId`) REFERENCES `Faculty`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Viva` ADD CONSTRAINT `Viva_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VivaPanel` ADD CONSTRAINT `VivaPanel_vivaId_fkey` FOREIGN KEY (`vivaId`) REFERENCES `Viva`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VivaPanel` ADD CONSTRAINT `VivaPanel_facultyId_fkey` FOREIGN KEY (`facultyId`) REFERENCES `Faculty`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Evaluation` ADD CONSTRAINT `Evaluation_thesisId_fkey` FOREIGN KEY (`thesisId`) REFERENCES `Thesis`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Custom CHECK Constraints
ALTER TABLE `Student` ADD CONSTRAINT `chk_student_cgpa CHECK` CHECK (`cgpa` BETWEEN 0.0 AND 10.0);
ALTER TABLE `Evaluation` ADD CONSTRAINT `chk_evaluation_grade CHECK` CHECK (`grade` IN ('A', 'B', 'C', 'D', 'F'));

-- Custom Indexes
CREATE INDEX `idx_thesis_status` ON `Thesis`(`status`);
CREATE INDEX `idx_review_reviewDate` ON `Review`(`reviewDate`);
CREATE INDEX `idx_viva_vivaDate` ON `Viva`(`vivaDate`);

-- Custom Views
CREATE VIEW `StudentProgressView` AS
SELECT 
    s.`id` AS `student_id`,
    s.`rollNumber` AS `roll_number`,
    u.`name` AS `student_name`,
    t.`id` AS `thesis_id`,
    t.`title` AS `thesis_title`,
    IFNULL((SELECT COUNT(*) * 100 / 5 FROM `Milestone` m WHERE m.`thesisId` = t.`id` AND m.`status` = 'COMPLETED'), 0) AS `progress_percentage`
FROM `Student` s
JOIN `User` u ON s.`userId` = u.`id`
JOIN `ThesisMember` tm ON s.`id` = tm.`studentId`
JOIN `Thesis` t ON tm.`thesisId` = t.`id`;

CREATE VIEW `FacultyWorkloadView` AS
SELECT 
    f.`id` AS `faculty_id`,
    u.`name` AS `faculty_name`,
    u.`email` AS `email`,
    COUNT(sa.`thesisId`) AS `assigned_thesis_count`
FROM `Faculty` f
JOIN `User` u ON f.`userId` = u.`id`
LEFT JOIN `SupervisorAssignment` sa ON f.`id` = sa.`facultyId`
GROUP BY f.`id`, u.`name`, u.`email`;

CREATE VIEW `PendingReviewView` AS
SELECT 
    f.`id` AS `faculty_id`,
    u.`name` AS `faculty_name`,
    ra.`thesisId` AS `thesis_id`,
    t.`title` AS `thesis_title`,
    d.`id` AS `document_id`,
    d.`fileName` AS `file_name`,
    d.`versionNo` AS `version_no`
FROM `Faculty` f
JOIN `User` u ON f.`userId` = u.`id`
JOIN `ReviewerAssignment` ra ON f.`id` = ra.`facultyId`
JOIN `Thesis` t ON ra.`thesisId` = t.`id`
JOIN `Document` d ON t.`id` = d.`thesisId`
WHERE d.`versionNo` = (
    SELECT MAX(d2.`versionNo`) 
    FROM `Document` d2 
    WHERE d2.`thesisId` = t.`id`
)
AND NOT EXISTS (
    SELECT 1 
    FROM `Review` r 
    WHERE r.`documentId` = d.`id` AND r.`facultyId` = f.`id`
);

CREATE VIEW `UpcomingVivaView` AS
SELECT 
    v.`id` AS `viva_id`,
    v.`vivaDate` AS `viva_date`,
    v.`venue` AS `venue`,
    t.`id` AS `thesis_id`,
    t.`title` AS `thesis_title`,
    t.`status` AS `thesis_status`
FROM `Viva` v
JOIN `Thesis` t ON v.`thesisId` = t.`id`
WHERE v.`status` = 'SCHEDULED';

-- Custom Stored Procedures
CREATE PROCEDURE `CalculateGrade`(IN p_thesis_id INT)
BEGIN
    DECLARE v_presentation DECIMAL(5,2);
    DECLARE v_report DECIMAL(5,2);
    DECLARE v_viva DECIMAL(5,2);
    DECLARE v_total DECIMAL(5,2);
    DECLARE v_grade VARCHAR(2);
    
    SELECT `presentationMarks`, `reportMarks`, `vivaMarks` 
    INTO v_presentation, v_report, v_viva
    FROM `Evaluation`
    WHERE `thesisId` = p_thesis_id;
    
    IF v_presentation IS NOT NULL AND v_report IS NOT NULL AND v_viva IS NOT NULL THEN
        SET v_total = v_presentation + v_report + v_viva;
        
        IF v_total >= 85 THEN SET v_grade = 'A';
        ELSEIF v_total >= 70 THEN SET v_grade = 'B';
        ELSEIF v_total >= 55 THEN SET v_grade = 'C';
        ELSEIF v_total >= 40 THEN SET v_grade = 'D';
        ELSE SET v_grade = 'F';
        END IF;
        
        UPDATE `Evaluation`
        SET `totalMarks` = v_total, `grade` = v_grade
        WHERE `thesisId` = p_thesis_id;
    END IF;
END;

CREATE PROCEDURE `ThesisProgress`(IN p_thesis_id INT, OUT p_completion_percentage INT)
BEGIN
    DECLARE v_total_milestones INT DEFAULT 5;
    DECLARE v_completed_milestones INT DEFAULT 0;
    
    SELECT COUNT(*) INTO v_completed_milestones
    FROM `Milestone`
    WHERE `thesisId` = p_thesis_id AND `status` = 'COMPLETED';
    
    SET p_completion_percentage = (v_completed_milestones * 100) / v_total_milestones;
END;

CREATE PROCEDURE `AssignSupervisor`(
    IN p_thesis_id INT,
    IN p_faculty_id INT,
    IN p_assignment_type VARCHAR(50)
)
BEGIN
    INSERT INTO `SupervisorAssignment` (`thesisId`, `facultyId`, `assignmentType`)
    VALUES (p_thesis_id, p_faculty_id, p_assignment_type)
    ON DUPLICATE KEY UPDATE `assignmentType` = p_assignment_type;
    
    INSERT INTO `AuditLog` (`tableName`, `action`, `recordId`, `oldValues`, `newValues`, `performedBy`)
    VALUES ('SupervisorAssignment', 'INSERT', p_thesis_id, NULL, 
            CONCAT('facultyId: ', p_faculty_id, ', type: ', p_assignment_type), 'SYSTEM');
END;

-- Custom Triggers
CREATE TRIGGER `Thesis_After_Update`
AFTER UPDATE ON `Thesis`
FOR EACH ROW
BEGIN
    INSERT INTO `AuditLog` (`tableName`, `action`, `recordId`, `oldValues`, `newValues`, `performedBy`)
    VALUES (
        'Thesis', 
        'UPDATE', 
        NEW.`id`, 
        CONCAT('title: ', OLD.`title`, ', status: ', OLD.`status`), 
        CONCAT('title: ', NEW.`title`, ', status: ', NEW.`status`), 
        'SYSTEM'
    );
END;

CREATE TRIGGER `Thesis_Before_Update`
BEFORE UPDATE ON `Thesis`
FOR EACH ROW
BEGIN
    SET NEW.`updatedAt` = CURRENT_TIMESTAMP(3);
END;

CREATE TRIGGER `Document_Before_Insert`
BEFORE INSERT ON `Document`
FOR EACH ROW
BEGIN
    DECLARE v_max_version INT;
    SELECT IFNULL(MAX(`versionNo`), 0) INTO v_max_version
    FROM `Document`
    WHERE `thesisId` = NEW.`thesisId`;
    
    IF NEW.`versionNo` <> v_max_version + 1 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid document version progression. Version must be sequentially incremented by 1.';
    END IF;
END;

