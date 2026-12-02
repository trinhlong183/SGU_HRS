-- CreateTable
CREATE TABLE "org_units" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(30),
    "name" VARCHAR(255) NOT NULL,
    "unit_type" VARCHAR(30) NOT NULL,
    "parent_id" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "org_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_positions" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(30),
    "name" VARCHAR(255) NOT NULL,
    "category" VARCHAR(50) NOT NULL,

    CONSTRAINT "job_positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "professional_titles" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(30) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "rank_group" VARCHAR(20),
    "short_group" VARCHAR(30),
    "is_lecturer" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "professional_titles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_majors" (
    "id" SERIAL NOT NULL,
    "moet_code" VARCHAR(30),
    "name" VARCHAR(255) NOT NULL,
    "level4_group" VARCHAR(150),
    "field_group" VARCHAR(30),

    CONSTRAINT "training_majors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employees" (
    "id" UUID NOT NULL,
    "staff_code" VARCHAR(30) NOT NULL,
    "new_card_code" VARCHAR(30),
    "last_name" VARCHAR(100) NOT NULL,
    "first_name" VARCHAR(50) NOT NULL,
    "gender" VARCHAR(10) NOT NULL,
    "date_of_birth" DATE NOT NULL,
    "place_of_birth" VARCHAR(255),
    "hometown" VARCHAR(255),
    "ethnicity" VARCHAR(50) NOT NULL DEFAULT 'Kinh',
    "religion" VARCHAR(50) NOT NULL DEFAULT 'Không',
    "education_general" VARCHAR(20) NOT NULL DEFAULT '12/12',
    "cccd_number" VARCHAR(20),
    "cccd_issue_date" DATE,
    "cccd_issue_place" VARCHAR(255),
    "bhxh_number" VARCHAR(20),
    "phone" VARCHAR(20),
    "work_email" VARCHAR(150),
    "personal_email" VARCHAR(150),
    "permanent_address_street" VARCHAR(255),
    "permanent_address_ward" VARCHAR(100),
    "permanent_address_district" VARCHAR(100),
    "current_address" TEXT,
    "party_probation_date" DATE,
    "party_official_date" DATE,
    "first_work_date" DATE,
    "joined_sector_year" SMALLINT,
    "joined_school_date" DATE,
    "official_recruitment_date" DATE,
    "employment_status" VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employment_contracts" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "labor_type" VARCHAR(20) NOT NULL,
    "is_tenured" BOOLEAN NOT NULL DEFAULT false,
    "contract_number" VARCHAR(100),
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "is_current" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,

    CONSTRAINT "employment_contracts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_assignments" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "org_unit_id" INTEGER NOT NULL,
    "subject_group_id" INTEGER,
    "job_position_id" INTEGER,
    "assignment_type" VARCHAR(30) NOT NULL,
    "position_title" VARCHAR(255) NOT NULL,
    "position_code" SMALLINT,
    "decision_number" VARCHAR(100),
    "appointment_date" DATE,
    "term_end_date" DATE,
    "is_current" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "employee_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_cddn_history" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "professional_title_id" INTEGER NOT NULL,
    "decision_number" VARCHAR(100),
    "effective_date" DATE,
    "salary_grade" SMALLINT,
    "salary_coefficient" DECIMAL(5,2),
    "next_raise_date" DATE,
    "is_current" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "employee_cddn_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "political_union_roles" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "organization_type" VARCHAR(20) NOT NULL,
    "role_title" VARCHAR(255) NOT NULL,
    "term_period" VARCHAR(30),
    "start_date" DATE,
    "end_date" DATE,
    "is_current" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "political_union_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_degrees" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "degree_level" VARCHAR(30) NOT NULL,
    "degree_code" SMALLINT,
    "major_id" INTEGER,
    "major_name_raw" VARCHAR(255) NOT NULL,
    "graduation_year" SMALLINT,
    "issued_date" DATE,
    "institution" VARCHAR(255),
    "issuing_country" VARCHAR(100) NOT NULL DEFAULT 'Việt Nam',
    "study_mode" VARCHAR(30) NOT NULL DEFAULT 'DOMESTIC',
    "is_highest" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "employee_degrees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "academic_titles" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "title" VARCHAR(10) NOT NULL,
    "conferred_year" SMALLINT,
    "field_name" VARCHAR(150),
    "is_highest" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "academic_titles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_certificates" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "cert_category" VARCHAR(30) NOT NULL,
    "language_name" VARCHAR(50),
    "level_or_name" VARCHAR(150) NOT NULL,
    "score_value" DECIMAL(5,2),
    "cefr_level" VARCHAR(10),
    "is_international_cert" BOOLEAN NOT NULL DEFAULT false,
    "issued_year" SMALLINT,
    "issued_date" DATE,
    "issuing_org" VARCHAR(255),
    "details" TEXT,

    CONSTRAINT "employee_certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_status_history" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "event_type" VARCHAR(30) NOT NULL,
    "effective_date" DATE NOT NULL,
    "decision_number" VARCHAR(100),
    "reason" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "employee_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "monthly_snapshots" (
    "id" SERIAL NOT NULL,
    "report_month" DATE NOT NULL,
    "total_active" INTEGER NOT NULL,
    "summary_stats" JSONB NOT NULL,
    "locked_by" UUID,
    "locked_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "monthly_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "export_templates" (
    "id" SERIAL NOT NULL,
    "template_name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "selected_columns" JSONB NOT NULL,
    "default_filters" JSONB,
    "created_by" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "export_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" VARCHAR(150) NOT NULL,
    "role" VARCHAR(30) NOT NULL,
    "org_unit_id" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" BIGSERIAL NOT NULL,
    "user_id" UUID,
    "batch_id" UUID,
    "table_name" VARCHAR(50) NOT NULL,
    "record_id" VARCHAR(50) NOT NULL,
    "action" VARCHAR(20) NOT NULL,
    "old_data" JSONB,
    "new_data" JSONB,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_batches" (
    "id" UUID NOT NULL,
    "batch_code" VARCHAR(50) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "stored_file_path" TEXT NOT NULL,
    "total_rows" INTEGER NOT NULL,
    "updated_rows" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'COMPLETED',
    "imported_by" UUID,
    "imported_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rolled_back_at" TIMESTAMPTZ,

    CONSTRAINT "import_batches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "org_units_code_key" ON "org_units"("code");

-- CreateIndex
CREATE UNIQUE INDEX "job_positions_code_key" ON "job_positions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "professional_titles_code_key" ON "professional_titles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "training_majors_moet_code_key" ON "training_majors"("moet_code");

-- CreateIndex
CREATE UNIQUE INDEX "employees_staff_code_key" ON "employees"("staff_code");

-- CreateIndex
CREATE UNIQUE INDEX "employees_new_card_code_key" ON "employees"("new_card_code");

-- CreateIndex
CREATE UNIQUE INDEX "employees_cccd_number_key" ON "employees"("cccd_number");

-- CreateIndex
CREATE UNIQUE INDEX "employees_bhxh_number_key" ON "employees"("bhxh_number");

-- CreateIndex
CREATE INDEX "employees_employment_status_idx" ON "employees"("employment_status");

-- CreateIndex
CREATE INDEX "employees_first_name_last_name_idx" ON "employees"("first_name", "last_name");

-- CreateIndex
CREATE INDEX "employment_contracts_employee_id_is_current_idx" ON "employment_contracts"("employee_id", "is_current");

-- CreateIndex
CREATE INDEX "employment_contracts_end_date_idx" ON "employment_contracts"("end_date");

-- CreateIndex
CREATE INDEX "employee_assignments_org_unit_id_assignment_type_is_current_idx" ON "employee_assignments"("org_unit_id", "assignment_type", "is_current");

-- CreateIndex
CREATE INDEX "employee_assignments_term_end_date_idx" ON "employee_assignments"("term_end_date");

-- CreateIndex
CREATE INDEX "employee_cddn_history_employee_id_is_current_idx" ON "employee_cddn_history"("employee_id", "is_current");

-- CreateIndex
CREATE INDEX "political_union_roles_employee_id_is_current_idx" ON "political_union_roles"("employee_id", "is_current");

-- CreateIndex
CREATE INDEX "employee_degrees_employee_id_degree_level_is_highest_idx" ON "employee_degrees"("employee_id", "degree_level", "is_highest");

-- CreateIndex
CREATE INDEX "academic_titles_employee_id_is_highest_idx" ON "academic_titles"("employee_id", "is_highest");

-- CreateIndex
CREATE INDEX "employee_certificates_employee_id_cert_category_idx" ON "employee_certificates"("employee_id", "cert_category");

-- CreateIndex
CREATE INDEX "employee_certificates_cefr_level_is_international_cert_idx" ON "employee_certificates"("cefr_level", "is_international_cert");

-- CreateIndex
CREATE INDEX "employee_status_history_employee_id_effective_date_idx" ON "employee_status_history"("employee_id", "effective_date");

-- CreateIndex
CREATE UNIQUE INDEX "monthly_snapshots_report_month_key" ON "monthly_snapshots"("report_month");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "audit_logs_batch_id_idx" ON "audit_logs"("batch_id");

-- CreateIndex
CREATE INDEX "audit_logs_table_name_record_id_idx" ON "audit_logs"("table_name", "record_id");

-- CreateIndex
CREATE UNIQUE INDEX "import_batches_batch_code_key" ON "import_batches"("batch_code");

-- AddForeignKey
ALTER TABLE "org_units" ADD CONSTRAINT "org_units_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "org_units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employment_contracts" ADD CONSTRAINT "employment_contracts_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_assignments" ADD CONSTRAINT "employee_assignments_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_assignments" ADD CONSTRAINT "employee_assignments_org_unit_id_fkey" FOREIGN KEY ("org_unit_id") REFERENCES "org_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_assignments" ADD CONSTRAINT "employee_assignments_subject_group_id_fkey" FOREIGN KEY ("subject_group_id") REFERENCES "org_units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_assignments" ADD CONSTRAINT "employee_assignments_job_position_id_fkey" FOREIGN KEY ("job_position_id") REFERENCES "job_positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_cddn_history" ADD CONSTRAINT "employee_cddn_history_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_cddn_history" ADD CONSTRAINT "employee_cddn_history_professional_title_id_fkey" FOREIGN KEY ("professional_title_id") REFERENCES "professional_titles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "political_union_roles" ADD CONSTRAINT "political_union_roles_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_degrees" ADD CONSTRAINT "employee_degrees_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_degrees" ADD CONSTRAINT "employee_degrees_major_id_fkey" FOREIGN KEY ("major_id") REFERENCES "training_majors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "academic_titles" ADD CONSTRAINT "academic_titles_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_certificates" ADD CONSTRAINT "employee_certificates_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_status_history" ADD CONSTRAINT "employee_status_history_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_snapshots" ADD CONSTRAINT "monthly_snapshots_locked_by_fkey" FOREIGN KEY ("locked_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "export_templates" ADD CONSTRAINT "export_templates_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_org_unit_id_fkey" FOREIGN KEY ("org_unit_id") REFERENCES "org_units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "import_batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_batches" ADD CONSTRAINT "import_batches_imported_by_fkey" FOREIGN KEY ("imported_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Đảm bảo mỗi nhân sự chỉ có tối đa 1 hợp đồng hiện hành
CREATE UNIQUE INDEX uq_one_current_contract 
ON employment_contracts(employee_id) WHERE is_current = true;

-- Đảm bảo mỗi nhân sự chỉ có tối đa 1 phân công chính hiện hành
CREATE UNIQUE INDEX uq_one_current_primary_assignment 
ON employee_assignments(employee_id) WHERE is_current = true AND assignment_type = 'PRIMARY';