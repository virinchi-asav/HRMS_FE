import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as skillsApi from "../../api/skills";
import PageSpinner from "../../components/PageSpinner";

const RATING_OPTIONS = [
  { value: "1", label: "1 - Can not perform the task", proficiency: 0 },
  { value: "2", label: "2 - Familiar with elements of the job", proficiency: 25 },
  { value: "3", label: "3 - Can perform with help", proficiency: 50 },
  { value: "4", label: "4 - Can perform independently", proficiency: 75 },
  { value: "5", label: "5 - Can teach others to perform", proficiency: 100 },
];

function proficiencyForRating(rating) {
  const match = RATING_OPTIONS.find((r) => r.value === String(rating));
  return match ? String(match.proficiency) : "";
}

const EMPTY_SKILL = {
  skill_name: "",
  skill_category: "",
  rating: "",
  level_of_proficiency: "",
  account: "",
  start_date: "",
  end_date: "",
  notes: "",
  project_name: "",
  project_exposure: false,
  experience: false,
  active_in_the_project: false,
  no_skill_gap: false,
};

function emptySubSkill() {
  return {
    id: null,
    sub_skill_name: "",
    sub_skill_category: "",
    rating: "",
    level_of_proficiency: "",
    account: "",
    start_date: "",
    end_date: "",
    notes: "",
    project_name: "",
    project_exposure: false,
    experience: "",
    active_in_the_project: false,
    no_skill_gap: false,
    attachment: null,
    attachmentFile: null,
  };
}

export default function SkillForm() {
  const { skillId } = useParams();
  const navigate = useNavigate();
  const isEdit = !!skillId;

  const [skill, setSkill] = useState(EMPTY_SKILL);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [existingAttachment, setExistingAttachment] = useState(null);
  const [subSkills, setSubSkills] = useState([]);
  const [error, setError] = useState(null);

  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ["skill", skillId],
    queryFn: () => skillsApi.getSkill(skillId),
    enabled: isEdit,
  });

  const { data: options } = useQuery({ queryKey: ["skill-form-options"], queryFn: skillsApi.getFormOptions });

  useEffect(() => {
    if (existing) {
      setSkill({
        skill_name: existing.skill_name,
        skill_category: existing.skill_category,
        rating: existing.rating,
        level_of_proficiency: existing.level_of_proficiency || "",
        account: existing.account || "",
        start_date: existing.start_date || "",
        end_date: existing.end_date || "",
        notes: existing.notes || "",
        project_name: existing.project_name || "",
        project_exposure: !!existing.project_exposure,
        experience: !!existing.experience,
        active_in_the_project: !!existing.active_in_the_project,
        no_skill_gap: !!existing.no_skill_gap,
      });
      setExistingAttachment(existing.attachment);
      setSubSkills(
        (existing.sub_skills || []).map((s) => ({
          id: s.id,
          sub_skill_name: s.skill_name,
          sub_skill_category: s.skill_category,
          rating: s.rating,
          level_of_proficiency: s.level_of_proficiency || "",
          account: s.account || "",
          start_date: s.start_date || "",
          end_date: s.end_date || "",
          notes: s.notes || "",
          project_name: s.project_name || "",
          project_exposure: !!s.project_exposure,
          experience: s.experience || "",
          active_in_the_project: !!s.active_in_the_project,
          no_skill_gap: !!s.no_skill_gap,
          attachment: s.attachment,
          attachmentFile: null,
        }))
      );
    }
  }, [existing]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      let attachment = existingAttachment;
      if (attachmentFile) {
        attachment = await skillsApi.uploadAttachment(attachmentFile);
      }

      const subSkillsPayload = [];
      for (const sub of subSkills) {
        let subAttachment = sub.attachment;
        if (sub.attachmentFile) {
          subAttachment = await skillsApi.uploadAttachment(sub.attachmentFile);
        }
        const { attachmentFile: _f, ...rest } = sub;
        subSkillsPayload.push({ ...rest, attachment: subAttachment });
      }

      const payload = { ...skill, attachment, sub_skills: subSkillsPayload };
      return isEdit ? skillsApi.updateSkill(skillId, payload) : skillsApi.createSkill(payload);
    },
    onSuccess: () => navigate("/hrms/skills"),
    onError: () => setError("Could not save this skill. Please check the required fields."),
  });

  function updateSub(index, field, value) {
    setSubSkills((rows) => rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  }

  function addSubSkill() {
    setSubSkills((rows) => [...rows, emptySubSkill()]);
  }

  function removeSubSkill(index) {
    setSubSkills((rows) => rows.filter((_, i) => i !== index));
  }

  if (isEdit && loadingExisting) return <PageSpinner />;

  return (
    <div>
      <h4 className="mb-3">{isEdit ? "Edit Skill" : "Add Skill"}</h4>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-3">
        <div className="card-body row g-3">
          <div className="col-md-4">
            <label className="form-label">Skill Name</label>
            <input
              className="form-control"
              list="skill-names"
              value={skill.skill_name}
              onChange={(e) => setSkill({ ...skill, skill_name: e.target.value })}
            />
            <datalist id="skill-names">
              {options?.skill_configs?.map((c) => (
                <option key={c.id} value={c.skill_name} />
              ))}
            </datalist>
          </div>
          <div className="col-md-4">
            <label className="form-label">Skill Category</label>
            <input
              className="form-control"
              value={skill.skill_category}
              onChange={(e) => setSkill({ ...skill, skill_category: e.target.value })}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Account</label>
            <select className="form-select" value={skill.account} onChange={(e) => setSkill({ ...skill, account: e.target.value })}>
              <option value="">Select</option>
              {options?.accounts?.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Rating</label>
            <select
              className="form-select"
              value={skill.rating}
              onChange={(e) =>
                setSkill({ ...skill, rating: e.target.value, level_of_proficiency: proficiencyForRating(e.target.value) })
              }
            >
              <option value="">Select Rating</option>
              {RATING_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Level of Proficiency (%)</label>
            <input className="form-control" value={skill.level_of_proficiency} readOnly disabled />
          </div>
          <div className="col-md-3">
            <label className="form-label">Start Date</label>
            <input type="date" className="form-control" value={skill.start_date} onChange={(e) => setSkill({ ...skill, start_date: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label">End Date</label>
            <input type="date" className="form-control" value={skill.end_date} onChange={(e) => setSkill({ ...skill, end_date: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">Project Name</label>
            <input className="form-control" value={skill.project_name} onChange={(e) => setSkill({ ...skill, project_name: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">Attachment</label>
            <input type="file" className="form-control" onChange={(e) => setAttachmentFile(e.target.files[0])} />
            {existingAttachment && !attachmentFile && <div className="form-text">Current: {existingAttachment}</div>}
          </div>
          <div className="col-12">
            <label className="form-label">Notes</label>
            <textarea className="form-control" rows={2} value={skill.notes} onChange={(e) => setSkill({ ...skill, notes: e.target.value })} />
          </div>
          <div className="col-12 d-flex flex-wrap gap-4">
            {[
              ["project_exposure", "Project Exposure"],
              ["experience", "Has Experience"],
              ["active_in_the_project", "Active in Project"],
              ["no_skill_gap", "No Skill Gap"],
            ].map(([field, label]) => (
              <div className="form-check" key={field}>
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={field}
                  checked={skill[field]}
                  onChange={(e) => setSkill({ ...skill, [field]: e.target.checked })}
                />
                <label className="form-check-label" htmlFor={field}>
                  {label}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Sub-Skills</h5>
        <button className="btn btn-outline-primary btn-sm" onClick={addSubSkill} type="button">
          <i className="bi bi-plus-lg me-1" />
          Add Sub-Skill
        </button>
      </div>

      {subSkills.map((sub, index) => (
        <div className="card mb-3" key={index}>
          <div className="card-body row g-3">
            <div className="col-md-4">
              <label className="form-label small">Sub-Skill Name</label>
              <input className="form-control form-control-sm" value={sub.sub_skill_name} onChange={(e) => updateSub(index, "sub_skill_name", e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small">Sub-Skill Category</label>
              <input className="form-control form-control-sm" value={sub.sub_skill_category} onChange={(e) => updateSub(index, "sub_skill_category", e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small">Rating</label>
              <select
                className="form-select form-select-sm"
                value={sub.rating}
                onChange={(e) => {
                  updateSub(index, "rating", e.target.value);
                  updateSub(index, "level_of_proficiency", proficiencyForRating(e.target.value));
                }}
              >
                <option value="">Select Rating</option>
                {RATING_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small">Level of Proficiency</label>
              <input className="form-control form-control-sm" value={sub.level_of_proficiency} readOnly disabled />
            </div>
            <div className="col-md-3">
              <label className="form-label small">Experience</label>
              <input className="form-control form-control-sm" value={sub.experience} onChange={(e) => updateSub(index, "experience", e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label small">Start Date</label>
              <input type="date" className="form-control form-control-sm" value={sub.start_date} onChange={(e) => updateSub(index, "start_date", e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label small">End Date</label>
              <input type="date" className="form-control form-control-sm" value={sub.end_date} onChange={(e) => updateSub(index, "end_date", e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label small">Attachment</label>
              <input type="file" className="form-control form-control-sm" onChange={(e) => updateSub(index, "attachmentFile", e.target.files[0])} />
              {sub.attachment && !sub.attachmentFile && <div className="form-text">Current: {sub.attachment}</div>}
            </div>
            <div className="col-md-6 d-flex align-items-end gap-3">
              {[
                ["project_exposure", "Project Exposure"],
                ["active_in_the_project", "Active in Project"],
                ["no_skill_gap", "No Skill Gap"],
              ].map(([field, label]) => (
                <div className="form-check" key={field}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={sub[field]}
                    onChange={(e) => updateSub(index, field, e.target.checked)}
                    id={`${field}-${index}`}
                  />
                  <label className="form-check-label small" htmlFor={`${field}-${index}`}>
                    {label}
                  </label>
                </div>
              ))}
            </div>
            <div className="col-12 text-end">
              <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => removeSubSkill(index)}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}

      <div className="mt-3">
        <button className="btn btn-primary" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? "Saving..." : "Save Skill"}
        </button>
      </div>
    </div>
  );
}
