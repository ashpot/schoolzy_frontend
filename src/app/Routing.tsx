import { AnimatePresence } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { ForgotPasswordPage, RegistrationSuccessPage, SigninPage, SignupPage } from "@/auth";
import { AdminDashboardLayout, AuthLayout, DashboardLayout, OnboardingLayout, PublicLayout, SuperAdminDashboardLayout } from "./layouts";
import { CookiePolicyPage, LandingPage, PrivacyPolicyPage, TermsOfServicePage } from "@/landing";
import { DashboardHome } from "@/usersDashboard/admin/features/dashboard";
import { AdminsPage, ParentsPage, StudentsPage, TeachersPage } from "@/usersDashboard/admin/features/users";
import { AssessmentTypesPage, AttendanceSummariesPage, GradePage, ManageScoresPage, PromoteStudentsPage, PsychomotivePage, SubjectsPage, SubjectTeachersPage, ViewClassResultPage, ViewStudentResultPage } from "@/usersDashboard/admin/features/academics";
import { AttendancePage, LessonNotesPage } from "@/usersDashboard/admin/features/learning";
import { QuestionsPage, ResultsPage, ScheduledTestsPage, TestsPage } from "@/usersDashboard/admin/features/tests";
import { /*UploadAssessmentPage, UploadOmittedPage,*/ UploadResultsPage, UploadWeeklyPage, ViewScoresPage } from "@/usersDashboard/admin/features/results";
import { ClassAvgDenominatorPage, ClassesPage, ClassGroupsPage, SectionsPage } from "@/usersDashboard/admin/features/sections";
import AssignFormTeacherPage from "@/usersDashboard/admin/features/sections/pages/AssignFormTeacherPage";
import { AssignFeesPage, ExpensesPage, FeesPage, FeeTypePage, PaidListPage, PaymentsPage } from "@/usersDashboard/admin/features/finances";
import { InventoryReportPage, ItemsPage, ItemTypesPage, RecordSalePage } from "@/usersDashboard/admin/features/inventory";
import { SessionsPage, TermsPage } from "@/usersDashboard/admin/features/sessions";
import { NewsEventsPage, SchoolSettingsPage, TestimonialsPage } from "@/usersDashboard/admin/features/settings";
import { DashboardPage as ParentDashboardPage } from "@/usersDashboard/parent/features/dashboard";
import { DashboardPage as StudentDashboardPage } from "@/usersDashboard/student/features/dashboard";
import { PayFeesPage, PaymentHistoryPage } from "@/usersDashboard/parent/features/fees";
import { MyClassPage } from "@/usersDashboard/student/features/my-class";
import { MyResultsPage } from "@/usersDashboard/student/features/my-results";
import { MyFeesPage } from "@/usersDashboard/student/features/my-fees";
import { DashboardPage as TeacherDashboardPage } from "@/usersDashboard/teacher/features/dashboard";
import { AttendanceSummaryPage, ClassListPage } from "@/usersDashboard/teacher/features/my-classes";
import { LessonNotesPage as TeacherLessonNotesPage, AttendancePage as TeacherAttendancePage } from "@/usersDashboard/teacher/features/learning";
import {
  EnterScoresPage,
  UploadResultsPage as TeacherUploadResultsPage,
  UploadOmittedPage as TeacherUploadOmittedPage,
  ViewResultsPage,
  ImportScoresPage,
  ViewSubjectResultsPage,
  ViewUploadedScoresPage
} from "@/usersDashboard/teacher/features/results";
import NotFoundPage from "@/shared/components/NotFoundPage";
import { CheckResultsPage } from "@/usersDashboard/parent/features/results";
import ScrollToTop from "./ScrollToTop";
import { OnboardingPage } from "@/usersDashboard/admin/features/onboarding";
import GuestRoute from "@/shared/auth/GuestRoute";
import ProtectedRoute from "@/shared/auth/ProtectedRoute";
import SuperAdminAuthLayout from "./layouts/SuperAdminAuthLayout";
import {
  RedirectIfAuthenticated,
  RequireEmail,
  RequireResetToken,
  RequireSuperAdmin,
  SA_ROUTES,
  SuperAdminForgotPasswordPage,
  SuperAdminLoginPage,
  SuperAdminSetPasswordPage,
  SuperAdminVerifyCodePage,
} from "@/super-admin-auth";
import { DashboardPage as SuperAdminDashboardPage } from "@/usersDashboard/super-admin/features/dashboard";
import { PendingSchoolsPage, SchoolDetailPage, SchoolsPage, SuspendedSchoolsPage } from "@/usersDashboard/super-admin/features/schools";
import {
  SchoolAdminsPage,
  TeachersPage as SaTeachersPage,
  ParentsPage as SaParentsPage,
  StudentsPage as SaStudentsPage,
} from "@/usersDashboard/super-admin/features/users";
import { ActiveSubscriptionsPage, PlansPage, RenewalsPage } from "@/usersDashboard/super-admin/features/subscriptions";
import { InvoicesPage, TransactionsPage } from "@/usersDashboard/super-admin/features/payments";
import { AnalyticsPage, GrowthPage, RevenuePage } from "@/usersDashboard/super-admin/features/analytics";
import { MessagesPage, TicketDetailPage, TicketsPage } from "@/usersDashboard/super-admin/features/support";
import { EmailSmsPage, GatewaysPage, PlatformSettingsPage } from "@/usersDashboard/super-admin/features/settings";
import { RolesPage } from "@/usersDashboard/super-admin/features/roles";
import { AuditLogsPage } from "@/usersDashboard/super-admin/features/audit";
import { SA_PATHS } from "@/usersDashboard/super-admin/shared/config/saPaths";
import EndpointProbePage from "@/usersDashboard/super-admin/features/debug/pages/EndpointProbePage";


const AppRouter = () => {
  const location = useLocation();
  const ADMIN_ROOT_ROUTE = "admin-dashboard";
  const PARENT_ROOT_ROUTE = "parent-dashboard";
  const TEACHER_ROOT_ROUTE = "teacher-dashboard";
  const STUDENT_ROOT_ROUTE = "student-dashboard";


  return (
    <>
    <ScrollToTop />
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public ~ Landing page*/}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="terms-of-service" element={<TermsOfServicePage />} />
          <Route path="cookie-policy" element={<CookiePolicyPage />} />
        </Route>

        {/* Auth */}
        <Route element={<AuthLayout />}>
          <Route element={<GuestRoute />}>
            <Route path="/auth/signup" element={<SignupPage />} />
            <Route path="/auth/signin" element={<SigninPage />} />
            <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
          </Route>
          <Route path="/auth/registration-success" element={<RegistrationSuccessPage />} />
        </Route>

        {/*____________________ Super Admin __________________*/}

        {/* /super-admin → dashboard (the guard below sends logged-out users to login) */}
        <Route path="/super-admin" element={<Navigate to={SA_ROUTES.dashboard} replace />} />

        {/* Public auth screens */}
        <Route element={<SuperAdminAuthLayout />}>
          <Route element={<RedirectIfAuthenticated />}>
            <Route path={SA_ROUTES.login} element={<SuperAdminLoginPage />} />
            <Route path={SA_ROUTES.forgotPassword} element={<SuperAdminForgotPasswordPage />} />
            <Route element={<RequireEmail />}>
              <Route path={SA_ROUTES.verifyCode} element={<SuperAdminVerifyCodePage />} />
            </Route>
            <Route element={<RequireResetToken />}>
              <Route path={SA_ROUTES.setPassword} element={<SuperAdminSetPasswordPage />} />
            </Route>
          </Route>
        </Route>

        {/* Protected console */}
        <Route element={<RequireSuperAdmin />}>
          <Route element={<SuperAdminDashboardLayout />}>
            <Route path={SA_ROUTES.dashboard} element={<SuperAdminDashboardPage />} />

            {/* Schools */}
            <Route path={SA_PATHS.schools} element={<SchoolsPage />} />
            <Route path={SA_PATHS.pendingSchools} element={<PendingSchoolsPage />} />
            <Route path={SA_PATHS.suspendedSchools} element={<SuspendedSchoolsPage />} />
            <Route path={SA_PATHS.schoolDetail(":schoolId")} element={<SchoolDetailPage />} />

            {/* Users */}
            <Route path={SA_PATHS.schoolAdmins} element={<SchoolAdminsPage />} />
            <Route path={SA_PATHS.teachers} element={<SaTeachersPage />} />
            <Route path={SA_PATHS.parents} element={<SaParentsPage />} />
            <Route path={SA_PATHS.students} element={<SaStudentsPage />} />

            {/* Subscriptions */}
            <Route path={SA_PATHS.subscriptions} element={<PlansPage />} />
            <Route path={SA_PATHS.activeSubscriptions} element={<ActiveSubscriptionsPage />} />
            <Route path={SA_PATHS.renewals} element={<RenewalsPage />} />

            {/* Payments */}
            <Route path={SA_PATHS.payments} element={<TransactionsPage />} />
            <Route path={SA_PATHS.invoices} element={<InvoicesPage />} />

            {/* Analytics */}
            <Route path={SA_PATHS.analytics} element={<AnalyticsPage />} />
            <Route path={SA_PATHS.analyticsRevenue} element={<RevenuePage />} />
            <Route path={SA_PATHS.analyticsGrowth} element={<GrowthPage />} />

            {/* Support */}
            <Route path={SA_PATHS.support} element={<TicketsPage />} />
            <Route path={SA_PATHS.ticketDetail(":ticketId")} element={<TicketDetailPage />} />
            <Route path={SA_PATHS.messages} element={<MessagesPage />} />

            {/* Settings */}
            <Route path={SA_PATHS.settings} element={<PlatformSettingsPage />} />
            <Route path={SA_PATHS.settingsGateways} element={<GatewaysPage />} />
            <Route path={SA_PATHS.settingsComms} element={<EmailSmsPage />} />
            <Route path={SA_PATHS.settingsRoles} element={<RolesPage />} />

            {/* Audit */}
            <Route path={SA_PATHS.auditLogs} element={<AuditLogsPage />} />

            {/* more super-admin pages go here as they get built */}
            {import.meta.env.DEV && <Route path="/super-admin/debug/probe" element={<EndpointProbePage />} />}
          </Route>
        </Route>

        {/*____________________ End of Super Admin __________________*/}

        <Route element={<OnboardingLayout />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
        </Route>

        {/*____________________ School Admin Dashboard __________________*/}
        <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
        <Route element={<AdminDashboardLayout />}>
          <Route path={`${ADMIN_ROOT_ROUTE}`} element={<DashboardHome />} />

          {/* Users */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/users`}>
            <Route index element={<StudentsPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="admins" element={<AdminsPage />} />
            <Route path="parents" element={<ParentsPage />} />
          </Route>

          {/* Academics */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/academics`}>
            <Route index element={<SubjectsPage />} />
            <Route path="subjects" element={<SubjectsPage />} />
            <Route path="subject-teachers" element={<SubjectTeachersPage />} />
            <Route path="assessment-types" element={<AssessmentTypesPage />} />
            <Route path="grade" element={<GradePage />} />
            <Route path="psychomotive" element={<PsychomotivePage />} />
            <Route path="view-student-result" element={<ViewStudentResultPage />} />
            <Route path="view-class-result" element={<ViewClassResultPage />} />
            <Route path="promote-students" element={<PromoteStudentsPage />} />
            <Route path="manage-scores" element={<ManageScoresPage />} />
            <Route path="attendance-summaries" element={<AttendanceSummariesPage />} />
          </Route>

          {/* Learning */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/learning`}>
            <Route index element={<LessonNotesPage />} />
            <Route path="lesson-notes" element={<LessonNotesPage />} />
            <Route path="attendance" element={<AttendancePage />} />
          </Route>

          {/* Tests */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/tests`}>
            <Route index element={<TestsPage />} />
            <Route path="questions" element={<QuestionsPage />} />
            <Route path="scheduled" element={<ScheduledTestsPage />} />
            <Route path="list" element={<TestsPage />} />
            <Route path="results" element={<ResultsPage />} />
          </Route>

          {/* Results */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/results`}>
            <Route index element={<UploadResultsPage />} />
            {/* <Route path="upload-assessment" element={<UploadAssessmentPage />} /> */}
            {/* <Route path="upload-omitted" element={<UploadOmittedPage />} /> */}
            <Route path="upload-weekly" element={<UploadWeeklyPage />} />
            <Route path="upload" element={<UploadResultsPage />} />
            <Route path="view-scores" element={<ViewScoresPage />} />
          </Route>

          {/* Sections */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/sections`}>
            <Route index element={<SectionsPage />} />
            <Route path="sections" element={<SectionsPage />} />
            <Route path="classes" element={<ClassesPage />} />
            <Route path="class-groups" element={<ClassGroupsPage />} />
            <Route path="assign-class" element={<AssignFormTeacherPage />} />
            <Route path="class-average" element={<ClassAvgDenominatorPage />} />
          </Route>

          {/* Finances */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/finances`}>
            <Route index element={<FeeTypePage />} />
            <Route path="fees" element={<FeesPage />} />
            <Route path="fee-type" element={<FeeTypePage />} />
            <Route path="assign-fees" element={<AssignFeesPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="paid-lists" element={<PaidListPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
          </Route>

          {/* Inventory */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/inventory`}>
            <Route index element={<ItemsPage />} />
            <Route path="items" element={<ItemsPage />} />
            <Route path="item-types" element={<ItemTypesPage />} />
            <Route path="record-sale" element={<RecordSalePage />} />
            <Route path="inventory-report" element={<InventoryReportPage />} />
          </Route>

          {/* Sessions */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/sessions`}>
            <Route index element={<SessionsPage />} />
            <Route path="sessions" element={<SessionsPage />} />
            <Route path="terms" element={<TermsPage />} />
          </Route>

          {/* Settings */}
          <Route path={`/${ADMIN_ROOT_ROUTE}/settings`}>
            <Route index element={<SchoolSettingsPage />} />
            <Route path="school" element={<SchoolSettingsPage />} />
            <Route path="testimonials" element={<TestimonialsPage />} />
            <Route path="news-events" element={<NewsEventsPage />} />
          </Route>
        </Route>
        </Route>
        {/*____________________ End of School Admin Dashboard __________________*/}

      <Route element={<DashboardLayout/>} >
      {/* parent's dashboard */}
      <Route element={<ProtectedRoute allowedRoles={["Parent"]} />}>
        <Route path={`/${PARENT_ROOT_ROUTE}`} element={<ParentDashboardPage />} />
        <Route path={`/${PARENT_ROOT_ROUTE}/results`} element={<CheckResultsPage />} />
        <Route path={`/${PARENT_ROOT_ROUTE}/fees`}>
          <Route index element={<PayFeesPage/>} />
          <Route path="pay-fees" element={<PayFeesPage/>} />
          <Route path="payment-history" element={<PaymentHistoryPage/>}/>
        </Route>
      </Route>
      {/* end of parent's dashboard */}

      {/* student's dashboard */}
      <Route element={<ProtectedRoute allowedRoles={["Student"]} />}>
      <Route path={`/${STUDENT_ROOT_ROUTE}`} element={<StudentDashboardPage />} />
      <Route path={`/${STUDENT_ROOT_ROUTE}/my-class`} element={<MyClassPage />} />
      <Route path={`/${STUDENT_ROOT_ROUTE}/my-results`} element={<MyResultsPage />} />
      <Route path={`/${STUDENT_ROOT_ROUTE}/my-fees`} element={<MyFeesPage />} />
      </Route>
      {/* end of student's dashboard page */}

      {/* teacher's dashboard */}
      <Route element={<ProtectedRoute allowedRoles={["Teacher"]} />}>
      <Route path={`/${TEACHER_ROOT_ROUTE}`} element={<TeacherDashboardPage />} />
      <Route path={`/${TEACHER_ROOT_ROUTE}/my-classes`} >
        <Route index element={<ClassListPage/>} />
        <Route path="class-list" element={<ClassListPage/>} />
        <Route path="attendance-summary" element={<AttendanceSummaryPage/>} />
      </Route>
      <Route path={`/${TEACHER_ROOT_ROUTE}/teacher-learning`}>
        <Route index element={<TeacherLessonNotesPage />} />
        <Route path="lesson-notes" element={<TeacherLessonNotesPage />} />
        <Route path="attendance" element={<TeacherAttendancePage />} />
      </Route>
      <Route path={`/${TEACHER_ROOT_ROUTE}/teacher-results`}>
        <Route index element={<EnterScoresPage/>}/>
        <Route path="enter-scores" element={<EnterScoresPage/>}/>
        <Route path="upload-results" element={<TeacherUploadResultsPage/>}/>
        <Route path="upload-omitted" element={<TeacherUploadOmittedPage/>}/>
        <Route path="view-results" element={<ViewResultsPage/>}/>
        <Route path="import-scores" element={<ImportScoresPage/>}/>
        <Route path="view-subject-results" element={<ViewSubjectResultsPage/>}/>
        <Route path="view-uploaded-scores" element={<ViewUploadedScoresPage/>}/>
      </Route>
      </Route>
      {/* end of teacher's dashboard */}
      </Route>

      <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
    </>
  );
};

export default AppRouter;