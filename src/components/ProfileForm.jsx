import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import * as accountsApi from "../api/kmsAccounts";
import * as departmentsApi from "../api/kmsDepartments";
import * as userTypesApi from "../api/kmsUserTypes";
import * as usersApi from "../api/users";

const FILE_FIELDS = [
  ["passport_photo", "Passport Photo"],
  ["latest_cv", "Latest CV"],
  ["aadhar_card", "Aadhar Card"],
  ["pan_card", "PAN Card"],
  ["marksheet_10th", "10th Marksheet"],
  ["marksheet_12th", "12th Marksheet"],
  ["sem_1", "Semester 1"],
  ["sem_2", "Semester 2"],
  ["sem_3", "Semester 3"],
  ["sem_4", "Semester 4"],
  ["sem_5", "Semester 5"],
  ["sem_6", "Semester 6"],
  ["sem_7", "Semester 7"],
  ["sem_8", "Semester 8"],
  ["pg_sem_1", "PG Semester 1"],
  ["pg_sem_2", "PG Semester 2"],
  ["pg_sem_3", "PG Semester 3"],
  ["pg_sem_4", "PG Semester 4"],
  ["consolidated_marksheet", "Consolidated Marksheet"],
  ["pg_consolidated_marksheet", "PG Consolidated Marksheet"],
];

const ROLE_OPTIONS = [
  [1, "Admin"],
  [2, "HR"],
  [4, "Candidate"],
  [5, "Manager"],
  [6, "Team Member"],
  [7, "BU Head"],
];

const ROLE_LABEL_BY_ID = Object.fromEntries(ROLE_OPTIONS);
const MANAGER_ROLE_ID = 5;
const BU_HEAD_ROLE_ID = 7;

function Field({ label, name, value, onChange, type = "text", disabled }) {
  return (
    <div className="col-md-4">
      <label className="form-label small">{label}</label>
      <input
        type={type}
        className="form-control form-control-sm"
        value={value ?? ""}
        disabled={disabled}
        onChange={(e) => onChange(name, e.target.value)}
      />
    </div>
  );
}

function Section({ title, children, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="card mb-3">
      <div
        className="card-header d-flex justify-content-between align-items-center cursor-pointer"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="fw-semibold">{title}</span>
        <i className={`bi ${open ? "bi-chevron-up" : "bi-chevron-down"}`} />
      </div>
      {open && <div className="card-body row g-3">{children}</div>}
    </div>
  );
}

/**
 * Shared form for both self-service (UserController::updateProfile) and
 * admin/HR-facing (UserController::updateUserProfile) profile editing. `mode="admin"`
 * reveals role + training/onboarding + project-allocation fields that only Admin/HR
 * may set - self-service never exposes those, closing the privilege-escalation gap the
 * source app had (see user_service.py's ADMIN_ONLY_PROFILE_FIELDS).
 */
export default function ProfileForm({
  initialData,
  mode = "self",
  onSubmit,
  submitting,
  canEdit = true,
  reportingCandidates = [],
}) {
  const buHeads = reportingCandidates.filter((c) => c.role === BU_HEAD_ROLE_ID);
  const managers = reportingCandidates.filter((c) => c.role === MANAGER_ROLE_ID);
  const [data, setData] = useState(() => ({ ...initialData }));
  const [files, setFiles] = useState({});

  const { data: kmsDepartments } = useQuery({
    queryKey: ["kms-departments"],
    queryFn: departmentsApi.listDepartments,
    enabled: mode === "admin",
  });
  const { data: kmsAccounts } = useQuery({
    queryKey: ["kms-accounts"],
    queryFn: accountsApi.listAccounts,
    enabled: mode === "admin",
  });
  const { data: kmsUserTypes } = useQuery({
    queryKey: ["kms-user-types"],
    queryFn: userTypesApi.listUserTypes,
    enabled: mode === "admin",
  });
  const { data: workLocations } = useQuery({
    queryKey: ["work-locations"],
    queryFn: usersApi.listWorkLocations,
  });

  function set(name, value) {
    setData((d) => ({ ...d, [name]: value }));
  }

  function setFile(name, file) {
    setFiles((f) => ({ ...f, [name]: file }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(data, files);
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={!canEdit}>
        <Section title="Basic Information" defaultOpen>
          <Field label="Name" name="name" value={data.name} onChange={set} />
          <Field label="Email" name="email" type="email" value={data.email} onChange={set} />
          <Field label="Employee ID" name="employee_id" value={data.employee_id} onChange={set} disabled={mode !== "admin"} />
          <Field label="First Name" name="first_name" value={data.first_name} onChange={set} />
          <Field label="Middle Name" name="middle_name" value={data.middle_name} onChange={set} />
          <Field label="Last Name" name="last_name" value={data.last_name} onChange={set} />
          <Field label="Mobile Phone" name="mobile_phone" value={data.mobile_phone} onChange={set} />
          <Field label="Personal Email" name="personal_email" type="email" value={data.personal_email} onChange={set} />
          <Field label="Department" name="department" value={data.department} onChange={set} />
          <Field label="Job Title" name="job_title" value={data.job_title} onChange={set} />
          <Field label="Job Role" name="job_role" value={data.job_role} onChange={set} />
          <Field label="Band" name="band" value={data.band} onChange={set} />
          <Field label="Employee Type" name="employee_type" value={data.employee_type} onChange={set} />
          <Field label="Employee Status" name="employee_status" value={data.employee_status} onChange={set} />
          <div className="col-md-4">
            <label className="form-label small">Work Location</label>
            <select
              className="form-select form-select-sm"
              value={data.work_location ?? ""}
              onChange={(e) => set("work_location", e.target.value)}
            >
              <option value="">Select</option>
              {workLocations?.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
          <Field label="Work Phone" name="work_phone" value={data.work_phone} onChange={set} />
          <Field label="Extension" name="extension" value={data.extension} onChange={set} />
          <Field label="Source of Hire" name="source_of_hire" value={data.source_of_hire} onChange={set} />
          <Field label="Date of Joining" name="date_of_joining" type="date" value={data.date_of_joining} onChange={set} />
          <Field label="Project Name" name="project_name" value={data.project_name} onChange={set} />
        </Section>

        <Section title="Personal Information">
          <Field label="Father's Name" name="father_name" value={data.father_name} onChange={set} />
          <Field label="Birth Date" name="birth_date" type="date" value={data.birth_date} onChange={set} />
          <div className="col-md-4">
            <label className="form-label small">Gender</label>
            <select className="form-select form-select-sm" value={data.gender ?? ""} onChange={(e) => set("gender", e.target.value)}>
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <Field label="Marital Status" name="marital_status" value={data.marital_status} onChange={set} />
          <Field label="Wedding Day" name="wedding_day" type="date" value={data.wedding_day} onChange={set} />
          <Field label="Citizenship" name="citizenship" value={data.citizenship} onChange={set} />
          <Field label="Blood Group" name="blood_group" value={data.blood_group} onChange={set} />
          <Field label="Age" name="age" type="number" value={data.age} onChange={set} />
          <Field label="PAN Card Number" name="pan_card_number" value={data.pan_card_number} onChange={set} />
          <Field label="Aadhaar Card Number" name="aadhaar_card_number" value={data.aadhaar_card_number} onChange={set} />
          <Field label="Passport Number" name="passport_number" value={data.passport_number} onChange={set} />
          <Field label="UAN Number" name="uan_number" value={data.uan_number} onChange={set} />
          <Field label="Emergency Contact Name" name="emergency_contact_person_name" value={data.emergency_contact_person_name} onChange={set} />
          <Field label="Emergency Contact Number" name="emergency_contact_number" value={data.emergency_contact_number} onChange={set} />
          <Field label="Emergency Contact Relation" name="emergency_contact_person_relation" value={data.emergency_contact_person_relation} onChange={set} />
          <div className="col-md-6">
            <label className="form-label small">Present Address</label>
            <textarea className="form-control form-control-sm" rows={2} value={data.present_address ?? ""} onChange={(e) => set("present_address", e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label small">Permanent Address</label>
            <textarea className="form-control form-control-sm" rows={2} value={data.permanent_address ?? ""} onChange={(e) => set("permanent_address", e.target.value)} />
          </div>
        </Section>

        <Section title="Education">
          <Field label="10th School" name="tenth_school_name" value={data.tenth_school_name} onChange={set} />
          <Field label="10th Board" name="tenth_board" value={data.tenth_board} onChange={set} />
          <Field label="10th Field of Study" name="tenth_field_of_study" value={data.tenth_field_of_study} onChange={set} />
          <Field label="10th Completion Date" name="tenth_date_of_completion" type="date" value={data.tenth_date_of_completion} onChange={set} />
          <Field label="12th School" name="twelfth_school_name" value={data.twelfth_school_name} onChange={set} />
          <Field label="12th Board" name="twelfth_board" value={data.twelfth_board} onChange={set} />
          <Field label="12th Field of Study" name="twelfth_field_of_study" value={data.twelfth_field_of_study} onChange={set} />
          <Field label="12th Completion Date" name="twelfth_date_of_completion" type="date" value={data.twelfth_date_of_completion} onChange={set} />
          <Field label="Graduation School" name="graduation_school_name" value={data.graduation_school_name} onChange={set} />
          <Field label="Graduation Degree" name="graduation_degree" value={data.graduation_degree} onChange={set} />
          <Field label="Graduation Field of Study" name="graduation_field_of_study" value={data.graduation_field_of_study} onChange={set} />
          <Field label="Graduation Completion Date" name="graduation_date_of_completion" type="date" value={data.graduation_date_of_completion} onChange={set} />
          <Field label="Post Graduation School" name="post_graduation_school_name" value={data.post_graduation_school_name} onChange={set} />
          <Field label="Post Graduation Degree" name="post_graduation_degree" value={data.post_graduation_degree} onChange={set} />
          <Field label="Post Graduation Field of Study" name="post_graduation_field_of_study" value={data.post_graduation_field_of_study} onChange={set} />
          <Field label="Post Graduation Completion Date" name="post_graduation_date_of_completion" type="date" value={data.post_graduation_date_of_completion} onChange={set} />
        </Section>

        <Section title="Documents">
          {FILE_FIELDS.map(([name, label]) => (
            <div className="col-md-4" key={name}>
              <label className="form-label small">{label}</label>
              <input type="file" className="form-control form-control-sm" onChange={(e) => setFile(name, e.target.files[0])} />
              {data[name] && <div className="form-text text-truncate">Current: {data[name]}</div>}
            </div>
          ))}
        </Section>

        <Section title="Job Details">
          <div className="col-12">
            <label className="form-label small">Job Description</label>
            <textarea className="form-control form-control-sm" rows={2} value={data.job_description ?? ""} onChange={(e) => set("job_description", e.target.value)} />
          </div>
          <div className="col-12">
            <label className="form-label small">Ask Me About</label>
            <textarea className="form-control form-control-sm" rows={2} value={data.ask_me_about ?? ""} onChange={(e) => set("ask_me_about", e.target.value)} />
          </div>
          <div className="col-12">
            <label className="form-label small">About Me</label>
            <textarea className="form-control form-control-sm" rows={2} value={data.about_me ?? ""} onChange={(e) => set("about_me", e.target.value)} />
          </div>
        </Section>

        {mode === "admin" && (
          <>
            <Section title="Role & Employment (Admin/HR only)">
              <div className="col-md-4">
                <label className="form-label small">Role</label>
                <select className="form-select form-select-sm" value={data.role ?? ""} onChange={(e) => set("role", Number(e.target.value))}>
                  {ROLE_OPTIONS.map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <Field label="Total Experience" name="total_experience" value={data.total_experience} onChange={set} />
              <Field label="Relevant Experience" name="experience" value={data.experience} onChange={set} />
              <Field label="Employee Experience (yrs)" name="employee_experience" type="number" value={data.employee_experience} onChange={set} />
              <Field label="Probation End Date" name="probation_end_date" type="date" value={data.probation_end_date} onChange={set} />
              <Field label="Probation Status" name="probation_status" value={data.probation_status} onChange={set} />
              <Field label="Final Rating" name="final_rating" value={data.final_rating} onChange={set} />
              <div className="col-md-4">
                <label className="form-label small">Reporting To</label>
                <select
                  className="form-select form-select-sm"
                  value={data.reporting_to ?? ""}
                  onChange={(e) => set("reporting_to", e.target.value)}
                >
                  <option value="">Not set</option>
                  {reportingCandidates.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name} ({ROLE_LABEL_BY_ID[c.role] || "Unknown"})
                    </option>
                  ))}
                </select>
                <div className="form-text">
                  This is what drives the Skills module's manager-reportee visibility - not "Reporting Manager" below,
                  which is a separate, display-only field.
                </div>
              </div>
              <Field label="Onboarding Status" name="onboarding_status" value={data.onboarding_status} onChange={set} />
              <Field label="Candidate Type" name="candidate_type" value={data.candidate_type} onChange={set} />
            </Section>

            <Section title="KMS Access (Admin/HR only)">
              <div className="col-md-4">
                <label className="form-label small">Department</label>
                <select
                  className="form-select form-select-sm"
                  value={data.kms_department_id ?? ""}
                  onChange={(e) => set("kms_department_id", e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">Not set</option>
                  {kmsDepartments?.map((d) => (
                    <option key={d.departmentId} value={d.departmentId}>
                      {d.departmentName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small">Account</label>
                <select
                  className="form-select form-select-sm"
                  value={data.kms_account_id ?? ""}
                  onChange={(e) => set("kms_account_id", e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">Not set</option>
                  {kmsAccounts?.map((a) => (
                    <option key={a.accountId} value={a.accountId}>
                      {a.accountName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small">User Type</label>
                <select
                  className="form-select form-select-sm"
                  value={data.kms_user_type_id ?? ""}
                  onChange={(e) => set("kms_user_type_id", e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">Not set</option>
                  {kmsUserTypes?.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </Section>

            <Section title="Training & Onboarding (Admin/HR only)">
              <Field label="Skill Set" name="skill_set" value={data.skill_set} onChange={set} />
              <Field label="Internship Start" name="internship_start_date" type="date" value={data.internship_start_date} onChange={set} />
              <Field label="Internship End" name="internship_end_date" type="date" value={data.internship_end_date} onChange={set} />
              <Field label="Tentative Onboarding Date" name="tentative_onboarding_date" type="date" value={data.tentative_onboarding_date} onChange={set} />
              <Field label="MKS Onboarding Date" name="mks_onboarding_date" type="date" value={data.mks_onboarding_date} onChange={set} />
              <Field label="Training Mode" name="training_mode" value={data.training_mode} onChange={set} />
              <Field label="Training Plan" name="training_plan" value={data.training_plan} onChange={set} />
              <Field label="Training Start" name="training_start_date" type="date" value={data.training_start_date} onChange={set} />
              <Field label="Training End" name="training_end_date" type="date" value={data.training_end_date} onChange={set} />
              <Field label="Evaluation Type" name="evaluation_type" value={data.evaluation_type} onChange={set} />
              <Field label="Evaluation Date" name="evaluation_date" type="date" value={data.evaluation_date} onChange={set} />
              <Field label="Assessment Score" name="assessment_score" value={data.assessment_score} onChange={set} />
              <Field label="Trainer Notes" name="trainer_notes" value={data.trainer_notes} onChange={set} />
            </Section>

            <Section title="Project Allocation (Admin/HR only)">
              <Field label="Allocation Date" name="allocation_date" type="date" value={data.allocation_date} onChange={set} />
              <div className="col-md-4">
                <label className="form-label small">Account</label>
                <select className="form-select form-select-sm" value={data.account ?? ""} onChange={(e) => set("account", e.target.value)}>
                  <option value="">Select</option>
                  {kmsAccounts?.map((a) => (
                    <option key={a.accountId} value={a.accountName}>
                      {a.accountName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small">BU Head</label>
                <select className="form-select form-select-sm" value={data.bu_head ?? ""} onChange={(e) => set("bu_head", e.target.value)}>
                  <option value="">Not set</option>
                  {buHeads.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small">Reporting Manager</label>
                <select
                  className="form-select form-select-sm"
                  value={data.reporting_manager ?? ""}
                  onChange={(e) => set("reporting_manager", e.target.value)}
                >
                  <option value="">Not set</option>
                  {managers.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="form-text">Display/record-keeping only. For Skills-module visibility, set "Reporting To" above instead.</div>
              </div>
            </Section>
          </>
        )}
      </fieldset>

      {canEdit && (
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save Profile"}
        </button>
      )}
    </form>
  );
}
