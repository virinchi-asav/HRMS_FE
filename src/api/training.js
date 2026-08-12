import apiClient from "./client";

export const listTrainings = (params) => apiClient.get("/api/hrms/training", { params }).then((r) => r.data);

export const createTraining = (data) => apiClient.post("/api/hrms/training", data).then((r) => r.data);

export const getTraining = (id) => apiClient.get(`/api/hrms/training/${id}`).then((r) => r.data);

export const approveTraining = (id) => apiClient.post(`/api/hrms/training/${id}/approve`).then((r) => r.data);

export const rejectTraining = (id, reason) =>
  apiClient.post(`/api/hrms/training/${id}/reject`, { reason }).then((r) => r.data);

export const completeTraining = (id) => apiClient.post(`/api/hrms/training/${id}/complete`).then((r) => r.data);

export const listRecordings = (id) => apiClient.get(`/api/hrms/training/${id}/recordings`).then((r) => r.data);

export const addRecording = (id, title, linkUrl) =>
  apiClient.post(`/api/hrms/training/${id}/recordings`, { title, link_url: linkUrl }).then((r) => r.data);

export const deleteRecording = (id, recordingId) =>
  apiClient.delete(`/api/hrms/training/${id}/recordings/${recordingId}`).then((r) => r.data);

export const listDayEntries = (id) => apiClient.get(`/api/hrms/training/${id}/day-entries`).then((r) => r.data);

export const addDayEntry = (id, data) =>
  apiClient.post(`/api/hrms/training/${id}/day-entries`, data).then((r) => r.data);

export const listComments = (id) => apiClient.get(`/api/hrms/training/${id}/comments`).then((r) => r.data);

export const addComment = (id, comment) =>
  apiClient.post(`/api/hrms/training/${id}/comments`, { comment }).then((r) => r.data);

export const listMaterials = (id) => apiClient.get(`/api/hrms/training/${id}/materials`).then((r) => r.data);

export const addMaterialLink = (id, title, linkUrl) =>
  apiClient.post(`/api/hrms/training/${id}/materials`, { title, link_url: linkUrl }).then((r) => r.data);

export const uploadMaterialDocument = (id, title, file) => {
  const form = new FormData();
  form.append("title", title);
  form.append("file", file);
  return apiClient.post(`/api/hrms/training/${id}/materials/upload`, form).then((r) => r.data);
};

export const listAssessments = (id) => apiClient.get(`/api/hrms/training/${id}/assessments`).then((r) => r.data);

export const createAssessment = (id, traineeId, description, detailDocumentFile) => {
  const form = new FormData();
  form.append("trainee_id", traineeId);
  form.append("description", description);
  if (detailDocumentFile) form.append("detail_document", detailDocumentFile);
  return apiClient.post(`/api/hrms/training/${id}/assessments`, form).then((r) => r.data);
};

export const updateAssessmentSubmission = (id, assessmentId, data) =>
  apiClient
    .patch(`/api/hrms/training/${id}/assessments/${assessmentId}/submission`, data)
    .then((r) => r.data);

export const addAssessmentScreenshots = (id, assessmentId, files) => {
  const form = new FormData();
  for (const file of files) form.append("files", file);
  return apiClient
    .post(`/api/hrms/training/${id}/assessments/${assessmentId}/screenshots`, form)
    .then((r) => r.data);
};

export const deleteAssessmentScreenshot = (id, assessmentId, screenshotId) =>
  apiClient
    .delete(`/api/hrms/training/${id}/assessments/${assessmentId}/screenshots/${screenshotId}`)
    .then((r) => r.data);

export const uploadAssessmentZip = (id, assessmentId, file) => {
  const form = new FormData();
  form.append("file", file);
  return apiClient.post(`/api/hrms/training/${id}/assessments/${assessmentId}/zip`, form).then((r) => r.data);
};

export const reviewAssessment = (id, assessmentId, marks, status) =>
  apiClient
    .post(`/api/hrms/training/${id}/assessments/${assessmentId}/review`, { marks, status })
    .then((r) => r.data);
