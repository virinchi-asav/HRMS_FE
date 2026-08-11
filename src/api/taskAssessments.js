import apiClient from "./client";

const BASE = "/api/hrms/task-assessments";

// ---- Question banks ----

export const listBanks = (params) => apiClient.get(`${BASE}/banks`, { params }).then((r) => r.data);

export const createBank = (data) => apiClient.post(`${BASE}/banks`, data).then((r) => r.data);

export const getBank = (bankId) => apiClient.get(`${BASE}/banks/${bankId}`).then((r) => r.data);

export const updateBank = (bankId, data) => apiClient.put(`${BASE}/banks/${bankId}`, data).then((r) => r.data);

export const setBankActive = (bankId, isActive) =>
  apiClient.patch(`${BASE}/banks/${bankId}/active`, null, { params: { is_active: isActive } }).then((r) => r.data);

// ---- Bank questions ----

export const listBankQuestions = (bankId, params) =>
  apiClient.get(`${BASE}/banks/${bankId}/questions`, { params }).then((r) => r.data);

export const listModuleNames = (bankId) =>
  apiClient.get(`${BASE}/banks/${bankId}/module-names`).then((r) => r.data);

export const addBankQuestion = (bankId, data) =>
  apiClient.post(`${BASE}/banks/${bankId}/questions`, data).then((r) => r.data);

export const importBankQuestions = (bankId, file) => {
  const form = new FormData();
  form.append("file", file);
  return apiClient.post(`${BASE}/banks/${bankId}/questions/import`, form).then((r) => r.data);
};

export const downloadQuestionTemplate = () =>
  apiClient.get(`${BASE}/questions/template`, { responseType: "blob" }).then((r) => r.data);

export const getBankQuestion = (bankId, questionId) =>
  apiClient.get(`${BASE}/banks/${bankId}/questions/${questionId}`).then((r) => r.data);

export const updateBankQuestion = (bankId, questionId, data) =>
  apiClient.put(`${BASE}/banks/${bankId}/questions/${questionId}`, data).then((r) => r.data);

export const setBankQuestionActive = (bankId, questionId, isActive) =>
  apiClient
    .patch(`${BASE}/banks/${bankId}/questions/${questionId}/active`, null, { params: { is_active: isActive } })
    .then((r) => r.data);

// ---- Tasks ----

export const listTasks = (params) => apiClient.get(`${BASE}/tasks`, { params }).then((r) => r.data);

export const createTask = (data) => apiClient.post(`${BASE}/tasks`, data).then((r) => r.data);

export const getTask = (taskId) => apiClient.get(`${BASE}/tasks/${taskId}`).then((r) => r.data);

export const listTasksForTraining = (trainingId) =>
  apiClient.get(`${BASE}/tasks/by-training/${trainingId}`).then((r) => r.data);

export const assignTrainees = (taskId, traineeIds) =>
  apiClient.post(`${BASE}/tasks/${taskId}/assign`, { trainee_ids: traineeIds }).then((r) => r.data);

export const assignTraineesByLocation = (taskId, workLocation) =>
  apiClient.post(`${BASE}/tasks/${taskId}/assign-by-location`, { work_location: workLocation }).then((r) => r.data);

export const closeTask = (taskId) => apiClient.post(`${BASE}/tasks/${taskId}/close`).then((r) => r.data);

export const startTask = (taskId) => apiClient.post(`${BASE}/tasks/${taskId}/start`).then((r) => r.data);

export const saveAnswer = (taskId, taskQuestionId, data) =>
  apiClient.put(`${BASE}/tasks/${taskId}/questions/${taskQuestionId}/answer`, data).then((r) => r.data);

export const submitTask = (taskId, reason) =>
  apiClient.post(`${BASE}/tasks/${taskId}/submit`, { reason: reason || null }).then((r) => r.data);

export const retryTask = (taskId) => apiClient.post(`${BASE}/tasks/${taskId}/retry`).then((r) => r.data);

export const reassignTask = (taskId, traineeId) =>
  apiClient.post(`${BASE}/tasks/${taskId}/assignees/${traineeId}/reassign`).then((r) => r.data);

export const getMyResult = (taskId) => apiClient.get(`${BASE}/tasks/${taskId}/my-result`).then((r) => r.data);

export const getReport = (taskId) => apiClient.get(`${BASE}/tasks/${taskId}/report`).then((r) => r.data);
