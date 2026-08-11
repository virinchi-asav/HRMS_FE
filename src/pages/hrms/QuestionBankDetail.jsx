import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useParams } from "react-router-dom";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";
import { ROLES, useAuth } from "../../context/AuthContext";

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

const QUESTION_TYPES = [
  { value: "MULTIPLE_CHOICE", label: "Multiple Choice" },
  { value: "TRUE_FALSE", label: "True / False" },
  { value: "FILL_IN_BLANK", label: "Fill in the Blank" },
  { value: "ENTER_ANSWER", label: "Enter Answer" },
];

function emptyQuestionForm() {
  return {
    module_name: "",
    question_type: "MULTIPLE_CHOICE",
    question_text: "",
    marks: 1,
    correct_answer_text: "",
    options: [
      { option_text: "", is_correct: true },
      { option_text: "", is_correct: false },
    ],
  };
}

function toPayload(form) {
  const base = {
    module_name: form.module_name,
    question_type: form.question_type,
    question_text: form.question_text,
    marks: Number(form.marks) || 1,
  };
  if (form.question_type === "MULTIPLE_CHOICE") {
    return {
      ...base,
      options: form.options
        .filter((o) => o.option_text.trim())
        .map((o) => ({ option_text: o.option_text, is_correct: o.is_correct })),
    };
  }
  return { ...base, correct_answer_text: form.correct_answer_text };
}

export default function QuestionBankDetail() {
  const { bankId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [moduleFilter, setModuleFilter] = useState("");
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...question} = edit
  const [form, setForm] = useState(emptyQuestionForm());
  const [error, setError] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);

  const { data: bank } = useQuery({
    queryKey: ["task-assessment-bank", bankId],
    queryFn: () => taskAssessmentsApi.getBank(bankId),
  });

  const { data: moduleNames } = useQuery({
    queryKey: ["task-assessment-bank", bankId, "modules"],
    queryFn: () => taskAssessmentsApi.listModuleNames(bankId),
  });

  const { data: questions, isLoading } = useQuery({
    queryKey: ["task-assessment-bank", bankId, "questions", moduleFilter, page],
    queryFn: () =>
      taskAssessmentsApi.listBankQuestions(bankId, { module_name: moduleFilter || undefined, page, size: 20 }),
  });

  // Bank/question management is HR/Admin only - a Trainer can browse a bank's questions
  // (needed to hand-pick questions when building a Task) but never create/edit/archive.
  const canManage = user.role === ROLES.ADMIN || user.role === ROLES.HR;

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["task-assessment-bank", bankId] });
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = toPayload(form);
      return editing?.id
        ? taskAssessmentsApi.updateBankQuestion(bankId, editing.id, payload)
        : taskAssessmentsApi.addBankQuestion(bankId, payload);
    },
    onSuccess: () => {
      setEditing(null);
      refresh();
    },
    onError: (err) => setError(err.response?.data?.message || "Could not save this question."),
  });

  const archiveMutation = useMutation({
    mutationFn: ({ questionId, isActive }) => taskAssessmentsApi.setBankQuestionActive(bankId, questionId, isActive),
    onSuccess: refresh,
  });

  const importMutation = useMutation({
    mutationFn: (file) => taskAssessmentsApi.importBankQuestions(bankId, file),
    onSuccess: (result) => {
      setImportResult(result);
      refresh();
    },
    onError: (err) =>
      setImportResult({ created: 0, errors: [{ row: null, message: err.response?.data?.detail || "Import failed." }] }),
  });

  async function handleDownloadTemplate() {
    const blob = await taskAssessmentsApi.downloadQuestionTemplate();
    downloadBlob(blob, "question_bank_template.xlsx");
  }

  function openNew() {
    setForm(emptyQuestionForm());
    setError(null);
    setEditing({});
  }

  function openEdit(q) {
    setForm({
      module_name: q.module_name,
      question_type: q.question_type,
      question_text: q.question_text,
      marks: q.marks,
      correct_answer_text: q.correct_answer_text || "",
      options:
        q.options.length > 0
          ? q.options.map((o) => ({ option_text: o.option_text, is_correct: o.is_correct }))
          : [
              { option_text: "", is_correct: true },
              { option_text: "", is_correct: false },
            ],
    });
    setError(null);
    setEditing(q);
  }

  function setField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function setOption(idx, field, value) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, i) =>
        i === idx ? { ...o, [field]: value } : field === "is_correct" && value ? { ...o, is_correct: false } : o
      ),
    }));
  }

  function addOption() {
    setForm((f) => ({ ...f, options: [...f.options, { option_text: "", is_correct: false }] }));
  }

  function removeOption(idx) {
    setForm((f) => ({ ...f, options: f.options.filter((_, i) => i !== idx) }));
  }

  if (!bank) return <PageSpinner />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h4 className="mb-0">{bank.name}</h4>
          {bank.description && <p className="text-muted mb-1">{bank.description}</p>}
          <span className="badge bg-light text-dark border">
            Account Type: {bank.account_name || bank.custom_account_type || "Unspecified"}
          </span>
        </div>
        {canManage && (
          <div className="d-flex flex-wrap gap-2">
            <button className="btn btn-outline-secondary btn-sm" onClick={handleDownloadTemplate}>
              <i className="bi bi-download me-1" />
              Download Template
            </button>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
              <i className="bi bi-upload me-1" />
              {importMutation.isPending ? "Importing..." : "Import"}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="d-none"
              accept=".xlsx,.csv"
              onChange={(e) => {
                if (e.target.files[0]) importMutation.mutate(e.target.files[0]);
                e.target.value = "";
              }}
            />
            <button className="btn btn-primary btn-sm" onClick={openNew}>
              <i className="bi bi-plus-lg me-1" />
              Add Question
            </button>
          </div>
        )}
      </div>

      {importResult && (
        <div
          className={`alert ${importResult.errors.length ? "alert-warning" : "alert-success"} alert-dismissible`}
          role="alert"
        >
          <button type="button" className="btn-close" onClick={() => setImportResult(null)} />
          <div>
            Imported <strong>{importResult.created}</strong> question{importResult.created === 1 ? "" : "s"}.
          </div>
          {importResult.errors.length > 0 && (
            <ul className="mb-0 mt-2 small">
              {importResult.errors.map((e, idx) => (
                <li key={idx}>
                  {e.row != null ? `Row ${e.row}: ` : ""}
                  {e.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="mb-3" style={{ maxWidth: 260 }}>
            <select
              className="form-select form-select-sm"
              value={moduleFilter}
              onChange={(e) => {
                setPage(0);
                setModuleFilter(e.target.value);
              }}
            >
              <option value="">All modules</option>
              {moduleNames?.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <PageSpinner />
          ) : (
            <>
              <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Module</th>
                    <th>Type</th>
                    <th>Question</th>
                    <th>Marks</th>
                    <th>Status</th>
                    {canManage && <th></th>}
                  </tr>
                </thead>
                <tbody>
                  {questions?.content?.map((q) => (
                    <tr key={q.id} className={q.is_active ? "" : "text-muted"}>
                      <td>{q.module_name}</td>
                      <td>{QUESTION_TYPES.find((t) => t.value === q.question_type)?.label || q.question_type}</td>
                      <td>{q.question_text}</td>
                      <td>{q.marks}</td>
                      <td>
                        <span className={`badge ${q.is_active ? "bg-success" : "bg-secondary"}`}>
                          {q.is_active ? "Active" : "Archived"}
                        </span>
                      </td>
                      {canManage && (
                        <td className="text-end">
                          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(q)}>
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => archiveMutation.mutate({ questionId: q.id, isActive: !q.is_active })}
                          >
                            {q.is_active ? "Archive" : "Restore"}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {questions?.content?.length === 0 && (
                    <tr>
                      <td colSpan={canManage ? 6 : 5} className="text-center text-muted py-3">
                        No questions yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
              <Pagination page={page} totalPages={questions?.totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <Modal
        show={!!editing}
        title={editing?.id ? "Edit Question" : "Add Question"}
        size="lg"
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              disabled={saveMutation.isPending || !form.module_name.trim() || !form.question_text.trim()}
              onClick={() => {
                setError(null);
                saveMutation.mutate();
              }}
            >
              {saveMutation.isPending ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label">Module Name</label>
            <input
              className="form-control"
              value={form.module_name}
              onChange={(e) => setField("module_name", e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Question Type</label>
            <select
              className="form-select"
              value={form.question_type}
              onChange={(e) => setField("question_type", e.target.value)}
            >
              {QUESTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label">Marks</label>
            <input
              type="number"
              min={1}
              className="form-control"
              value={form.marks}
              onChange={(e) => setField("marks", e.target.value)}
            />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label">Question</label>
          <textarea
            className="form-control"
            rows={2}
            value={form.question_text}
            onChange={(e) => setField("question_text", e.target.value)}
          />
        </div>

        {form.question_type === "MULTIPLE_CHOICE" ? (
          <div className="mb-0">
            <label className="form-label">Options (mark the correct one)</label>
            {form.options.map((o, idx) => (
              <div className="input-group mb-2" key={idx}>
                <div className="input-group-text">
                  <input
                    type="radio"
                    name="correct-option"
                    checked={o.is_correct}
                    onChange={() => setOption(idx, "is_correct", true)}
                  />
                </div>
                <input
                  className="form-control"
                  placeholder={`Option ${idx + 1}`}
                  value={o.option_text}
                  onChange={(e) => setOption(idx, "option_text", e.target.value)}
                />
                {form.options.length > 2 && (
                  <button className="btn btn-outline-danger" type="button" onClick={() => removeOption(idx)}>
                    &times;
                  </button>
                )}
              </div>
            ))}
            <button className="btn btn-sm btn-outline-secondary" type="button" onClick={addOption}>
              <i className="bi bi-plus-lg me-1" />
              Add Option
            </button>
          </div>
        ) : form.question_type === "TRUE_FALSE" ? (
          <div className="mb-0">
            <label className="form-label">Correct Answer</label>
            <select
              className="form-select"
              value={form.correct_answer_text}
              onChange={(e) => setField("correct_answer_text", e.target.value)}
            >
              <option value="">Select</option>
              <option value="True">True</option>
              <option value="False">False</option>
            </select>
          </div>
        ) : (
          <div className="mb-0">
            <label className="form-label">Correct Answer</label>
            <input
              className="form-control"
              value={form.correct_answer_text}
              onChange={(e) => setField("correct_answer_text", e.target.value)}
            />
            <div className="form-text">Graded by exact match, ignoring case and leading/trailing spaces.</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
