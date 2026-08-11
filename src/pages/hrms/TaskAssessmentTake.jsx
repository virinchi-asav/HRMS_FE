import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import CountdownTimer from "../../components/CountdownTimer";
import PageSpinner from "../../components/PageSpinner";

const FINISHED_STATUSES = ["SUBMITTED", "AUTO_SUBMITTED"];

const QUESTION_TYPE_LABELS = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True / False",
  FILL_IN_BLANK: "Fill in the Blank",
  ENTER_ANSWER: "Enter Answer",
};

export default function TaskAssessmentTake() {
  const { taskId } = useParams();
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState(null);
  const [violation, setViolation] = useState(false);

  const { data: myResult, isLoading: resultLoading } = useQuery({
    queryKey: ["task-my-result", taskId],
    queryFn: () => taskAssessmentsApi.getMyResult(taskId),
  });

  const finished = myResult && FINISHED_STATUSES.includes(myResult.status);

  const { data: take, isLoading: takeLoading } = useQuery({
    queryKey: ["task-take", taskId],
    queryFn: () => taskAssessmentsApi.startTask(taskId),
    enabled: myResult != null && !finished,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!take) return;
    const initial = {};
    for (const q of take.questions) {
      initial[q.id] = { selected_option_id: q.my_selected_option_id ?? null, answer_text: q.my_answer ?? "" };
    }
    setAnswers(initial);
  }, [take]);

  function refreshResult() {
    queryClient.invalidateQueries({ queryKey: ["task-my-result", taskId] });
    queryClient.invalidateQueries({ queryKey: ["task-assessments"] });
  }

  const saveMutation = useMutation({
    mutationFn: ({ taskQuestionId, payload }) => taskAssessmentsApi.saveAnswer(taskId, taskQuestionId, payload),
    onError: (err) => setError(err.response?.data?.message || "Could not save this answer - time may be up."),
  });

  const submitMutation = useMutation({
    mutationFn: (reason) => taskAssessmentsApi.submitTask(taskId, reason),
    onSuccess: refreshResult,
    onError: (err) => setError(err.response?.data?.message || "Could not submit."),
  });

  // Anti-cheat: leaving this tab or minimizing the window while an attempt is
  // in_progress immediately force-submits whatever has been answered so far, same as
  // running out of time - see submit_task's `reason` param on the backend. A ref (not
  // state) guards against double-firing, since visibilitychange and blur can both fire
  // for the same switch/minimize.
  const submittingForViolation = useRef(false);
  useEffect(() => {
    if (!take || submitMutation.isPending) return;
    function handleLeave() {
      if (document.visibilityState !== "hidden" || submittingForViolation.current) return;
      submittingForViolation.current = true;
      setViolation(true);
      submitMutation.mutate("TAB_SWITCH");
    }
    document.addEventListener("visibilitychange", handleLeave);
    window.addEventListener("blur", handleLeave);
    return () => {
      document.removeEventListener("visibilitychange", handleLeave);
      window.removeEventListener("blur", handleLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [take]);

  const retryMutation = useMutation({
    mutationFn: () => taskAssessmentsApi.retryTask(taskId),
    onSuccess: () => {
      submittingForViolation.current = false;
      setViolation(false);
      refreshResult();
    },
    onError: (err) => setError(err.response?.data?.message || "Could not start a new attempt."),
  });

  function saveOption(taskQuestionId, optionId) {
    setAnswers((a) => ({ ...a, [taskQuestionId]: { selected_option_id: optionId, answer_text: null } }));
    setError(null);
    saveMutation.mutate({ taskQuestionId, payload: { selected_option_id: optionId, answer_text: null } });
  }

  function setText(taskQuestionId, text) {
    setAnswers((a) => ({ ...a, [taskQuestionId]: { selected_option_id: null, answer_text: text } }));
  }

  function saveText(taskQuestionId) {
    const value = answers[taskQuestionId]?.answer_text ?? "";
    setError(null);
    saveMutation.mutate({ taskQuestionId, payload: { selected_option_id: null, answer_text: value } });
  }

  function handleExpire() {
    submitMutation.mutate(undefined);
  }

  if (resultLoading) return <PageSpinner />;

  if (finished) {
    return (
      <div style={{ maxWidth: 640 }}>
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <h4 className="mb-3">
              {myResult.submit_reason === "TAB_SWITCH"
                ? "Auto-Submitted - Tab Switch Detected"
                : myResult.status === "AUTO_SUBMITTED"
                  ? "Time's Up - Auto Submitted"
                  : "Submitted"}
            </h4>
            <p className="display-6 mb-1">{myResult.percentage != null ? `${myResult.percentage}%` : "-"}</p>
            <p className="text-muted mb-3">
              {myResult.marks_obtained} / {myResult.total_marks} marks
            </p>
            {myResult.passed != null && (
              <span className={`badge fs-6 ${myResult.passed ? "bg-success" : "bg-danger"}`}>
                {myResult.passed ? "Passed" : "Failed"}
              </span>
            )}
            <p className="text-muted small mt-3 mb-0">
              Attempt {myResult.attempt_number} of {myResult.max_attempts}
            </p>

            {error && <div className="alert alert-danger py-2 mt-3">{error}</div>}

            {myResult.can_retry && (
              <div className="mt-3">
                <p className="text-muted small mb-2">You didn't pass this time, but you still have attempts left.</p>
                <button className="btn btn-primary btn-sm" disabled={retryMutation.isPending} onClick={() => retryMutation.mutate()}>
                  {retryMutation.isPending ? "Starting..." : "Retry Assessment"}
                </button>
              </div>
            )}

            {myResult.locked_out && (
              <div className="alert alert-warning py-2 mt-3 mb-0 text-start">
                You've used all {myResult.max_attempts} attempts and haven't passed yet. Contact HR - they can reassign
                this task to give you another chance.
              </div>
            )}

            <div className="mt-4">
              <Link className="btn btn-outline-secondary btn-sm" to="/hrms/task-assessments">
                Back to Task Assessments
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (takeLoading || !take) return <PageSpinner />;

  return (
    <div style={{ maxWidth: 800 }}>
      <div className="d-flex justify-content-between align-items-center mb-1">
        <h4 className="mb-0">{take.title}</h4>
        <CountdownTimer deadlineAt={take.deadline_at} onExpire={handleExpire} />
      </div>
      <p className="text-muted small mb-3">
        Attempt {take.attempt_number} of {take.max_attempts}
      </p>
      {take.description && <p className="text-muted">{take.description}</p>}
      <div className="alert alert-warning py-2">
        <i className="bi bi-exclamation-triangle me-1" />
        Do not switch tabs or minimize this window - doing so will immediately submit your assessment as-is.
      </div>
      {violation && (
        <div className="alert alert-danger py-2">Tab switch detected - your assessment is being submitted.</div>
      )}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      {take.questions.map((q, idx) => {
        const answer = answers[q.id] || { selected_option_id: null, answer_text: "" };
        return (
          <div className="card shadow-sm mb-3" key={q.id}>
            <div className="card-body">
              <div className="d-flex justify-content-between mb-2">
                <span className="badge bg-light text-dark border">{QUESTION_TYPE_LABELS[q.question_type] || q.question_type}</span>
                <span className="text-muted small">
                  {q.marks} mark{q.marks === 1 ? "" : "s"}
                </span>
              </div>
              <p className="fw-semibold">
                {idx + 1}. {q.question_text}
              </p>

              {q.question_type === "MULTIPLE_CHOICE" &&
                q.options.map((o) => (
                  <div className="form-check" key={o.id}>
                    <input
                      type="radio"
                      className="form-check-input"
                      name={`question-${q.id}`}
                      id={`option-${o.id}`}
                      checked={answer.selected_option_id === o.id}
                      onChange={() => saveOption(q.id, o.id)}
                    />
                    <label className="form-check-label" htmlFor={`option-${o.id}`}>
                      {o.option_text}
                    </label>
                  </div>
                ))}

              {q.question_type === "TRUE_FALSE" &&
                ["True", "False"].map((v) => (
                  <div className="form-check" key={v}>
                    <input
                      type="radio"
                      className="form-check-input"
                      name={`question-${q.id}`}
                      id={`tf-${q.id}-${v}`}
                      checked={answer.answer_text === v}
                      onChange={() => {
                        setAnswers((a) => ({ ...a, [q.id]: { selected_option_id: null, answer_text: v } }));
                        setError(null);
                        saveMutation.mutate({ taskQuestionId: q.id, payload: { selected_option_id: null, answer_text: v } });
                      }}
                    />
                    <label className="form-check-label" htmlFor={`tf-${q.id}-${v}`}>
                      {v}
                    </label>
                  </div>
                ))}

              {(q.question_type === "FILL_IN_BLANK" || q.question_type === "ENTER_ANSWER") && (
                <input
                  className="form-control"
                  value={answer.answer_text || ""}
                  onChange={(e) => setText(q.id, e.target.value)}
                  onBlur={() => saveText(q.id)}
                  placeholder="Your answer"
                />
              )}
            </div>
          </div>
        );
      })}

      <button className="btn btn-primary" disabled={submitMutation.isPending} onClick={() => submitMutation.mutate()}>
        {submitMutation.isPending ? "Submitting..." : "Submit"}
      </button>
    </div>
  );
}
