import { Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import { KMS_ADMIN_ROLES, KMS_MASTER_DATA_ROLES, ROLES } from "./context/AuthContext";

import AuthLayout from "./layouts/AuthLayout";
import HrmsLayout from "./layouts/HrmsLayout";
import PublicLayout from "./layouts/PublicLayout";
import SurveyLayout from "./layouts/SurveyLayout";

import AboutUs from "./pages/public/AboutUs";
import CareerDetail from "./pages/public/CareerDetail";
import Careers from "./pages/public/Careers";
import ComingSoon from "./pages/public/ComingSoon";
import DigitalServices from "./pages/public/DigitalServices";
import EngineeringService from "./pages/public/EngineeringService";
import Home from "./pages/public/Home";
import InformationTechnology from "./pages/public/InformationTechnology";
import PrivacyPolicy from "./pages/public/PrivacyPolicy";

import ForgotPassword from "./pages/auth/ForgotPassword";
import Login from "./pages/auth/Login";
import ResetPassword from "./pages/auth/ResetPassword";

import SurveyForm from "./pages/survey/SurveyForm";
import SurveyThanks from "./pages/survey/SurveyThanks";

import CandidateDetail from "./pages/hrms/CandidateDetail";
import CandidatesList from "./pages/hrms/CandidatesList";
import CertificateTemplateManagement from "./pages/hrms/CertificateTemplateManagement";
import ChangePassword from "./pages/hrms/ChangePassword";
import ClientsList from "./pages/hrms/ClientsList";
import CurrentOpeningsList from "./pages/hrms/CurrentOpeningsList";
import Dashboard from "./pages/hrms/Dashboard";
import JobDetail from "./pages/hrms/JobDetail";
import JobsList from "./pages/hrms/JobsList";
import MyProfile from "./pages/hrms/MyProfile";
import ProfileReviewDetail from "./pages/hrms/ProfileReviewDetail";
import ProfileReviewsList from "./pages/hrms/ProfileReviewsList";
import SkillConfigurationsList from "./pages/hrms/SkillConfigurationsList";
import SkillForm from "./pages/hrms/SkillForm";
import SkillsList from "./pages/hrms/SkillsList";
import SurveyResultsList from "./pages/hrms/SurveyResultsList";
import QuestionBankDetail from "./pages/hrms/QuestionBankDetail";
import QuestionBankList from "./pages/hrms/QuestionBankList";
import ReportsList from "./pages/hrms/ReportsList";
import TaskAssessmentDetail from "./pages/hrms/TaskAssessmentDetail";
import TaskAssessmentForm from "./pages/hrms/TaskAssessmentForm";
import TaskAssessmentList from "./pages/hrms/TaskAssessmentList";
import TaskAssessmentReport from "./pages/hrms/TaskAssessmentReport";
import TaskAssessmentTake from "./pages/hrms/TaskAssessmentTake";
import TestimonialsList from "./pages/hrms/TestimonialsList";
import TrainingDetail from "./pages/hrms/TrainingDetail";
import TrainingForm from "./pages/hrms/TrainingForm";
import TrainingList from "./pages/hrms/TrainingList";
import UpdateRequestsList from "./pages/hrms/UpdateRequestsList";
import UserProfileAdmin from "./pages/hrms/UserProfileAdmin";
import UsersList from "./pages/hrms/UsersList";

import NotFound from "./pages/NotFound";

import DocumentLibrary from "./pages/kms/DocumentLibrary";
import KmsAccountManagement from "./pages/kms/KmsAccountManagement";
import KmsCategoryManagement from "./pages/kms/KmsCategoryManagement";
import KmsDepartmentManagement from "./pages/kms/KmsDepartmentManagement";
import KmsFileManagement from "./pages/kms/KmsFileManagement";
import KmsSubFolderManagement from "./pages/kms/KmsSubFolderManagement";
import KmsViewFile from "./pages/kms/KmsViewFile";

export default function App() {
  return (
    <Routes>
      {/* Public marketing site */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about-us" element={<AboutUs />} />
        <Route path="information-technology" element={<InformationTechnology />} />
        <Route path="digital-services" element={<DigitalServices />} />
        <Route path="engineering-service" element={<EngineeringService />} />
        <Route path="coming-soon" element={<ComingSoon />} />
        <Route path="privacy-policy" element={<PrivacyPolicy />} />
        <Route path="careers" element={<Careers />} />
        <Route path="careers/:id" element={<CareerDetail />} />
      </Route>

      {/* Standalone external client survey flow */}
      <Route element={<SurveyLayout />}>
        <Route path="survey/:username" element={<SurveyForm />} />
        <Route path="survey/thanks" element={<SurveyThanks />} />
      </Route>

      {/* Auth */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
      </Route>

      {/* Internal HRMS dashboard - authenticated */}
      <Route path="hrms" element={<ProtectedRoute />}>
        <Route element={<HrmsLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="change-password" element={<ChangePassword />} />
          <Route path="skills" element={<SkillsList />} />
          <Route path="skills/add" element={<SkillForm />} />
          <Route path="skills/edit/:skillId" element={<SkillForm />} />
          <Route path="jobs" element={<JobsList />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="candidates" element={<CandidatesList />} />
          <Route path="candidates/:id" element={<CandidateDetail />} />
          <Route path="testimonials" element={<TestimonialsList />} />

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.HR]} />}>
            <Route path="users" element={<UsersList />} />
            <Route path="users/:id" element={<UserProfileAdmin />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.BU_HEAD]} />}>
            <Route path="skill-configurations" element={<SkillConfigurationsList />} />
            <Route path="current-openings" element={<CurrentOpeningsList />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
            <Route path="clients" element={<ClientsList />} />
            <Route path="survey-results" element={<SurveyResultsList />} />
            <Route path="update-requests" element={<UpdateRequestsList />} />
            <Route path="profile-reviews" element={<ProfileReviewsList />} />
            <Route path="profile-reviews/:id" element={<ProfileReviewDetail />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.HR]} />}>
            <Route path="reports" element={<ReportsList />} />
          </Route>

          {/* KMS module - folded into the HRMS sidenav, single login/session */}
          <Route path="kms/library" element={<DocumentLibrary />} />
          <Route path="kms/view-file/:fileId?" element={<KmsViewFile />} />

          <Route element={<ProtectedRoute roles={KMS_ADMIN_ROLES} />}>
            <Route path="kms/files" element={<KmsFileManagement />} />
          </Route>

          <Route element={<ProtectedRoute roles={KMS_MASTER_DATA_ROLES} />}>
            <Route path="kms/categories" element={<KmsCategoryManagement />} />
            <Route path="kms/sub-folders" element={<KmsSubFolderManagement />} />
            <Route path="kms/departments" element={<KmsDepartmentManagement />} />
            <Route path="kms/accounts" element={<KmsAccountManagement />} />
          </Route>

          {/* Training programs - Admin/HR create, BU Head approves, Trainer/Trainee participate */}
          <Route
            element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.HR, ROLES.BU_HEAD, ROLES.TEAM_MEMBER]} />}
          >
            <Route path="training" element={<TrainingList />} />
            <Route path="training/:id" element={<TrainingDetail />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.HR]} />}>
            <Route path="training/new" element={<TrainingForm />} />
            <Route path="certificate-template" element={<CertificateTemplateManagement />} />
          </Route>

          {/* Task Assessments - HR/Admin author question banks and tasks; Team Members
              (trainees) only see and take the tasks assigned to them. */}
          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.HR, ROLES.TEAM_MEMBER]} />}>
            <Route path="task-assessments" element={<TaskAssessmentList />} />
            <Route path="task-assessments/:taskId" element={<TaskAssessmentDetail />} />
            <Route path="task-assessments/:taskId/take" element={<TaskAssessmentTake />} />
            <Route path="task-assessments/:taskId/report" element={<TaskAssessmentReport />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.HR]} />}>
            <Route path="task-assessments/new" element={<TaskAssessmentForm />} />
            <Route path="task-assessments/banks" element={<QuestionBankList />} />
            <Route path="task-assessments/banks/:bankId" element={<QuestionBankDetail />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
