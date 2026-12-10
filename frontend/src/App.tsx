import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import AppShell from './components/AppShell'
import Login from './pages/Login'

// Every page loads on demand, so the charting library is only fetched when a chart page is opened.
const AuditLog = lazy(() => import('./pages/AuditLog'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const PatientForm = lazy(() => import('./pages/patients/PatientForm'))
const PatientList = lazy(() => import('./pages/patients/PatientList'))
const AiHome = lazy(() => import('./pages/ai/AiHome'))
const AssessmentPage = lazy(() => import('./pages/assessments/AssessmentPage'))
const AssessmentsOverview = lazy(() => import('./pages/AssessmentsOverview'))
const ComparePage = lazy(() => import('./pages/comparisons/ComparePage'))
const ComparisonsHome = lazy(() => import('./pages/comparisons/ComparisonsHome'))
const ReportPage = lazy(() => import('./pages/reports/ReportPage'))
const ReportsHome = lazy(() => import('./pages/reports/ReportsHome'))
const RecordingsOverview = lazy(() => import('./pages/RecordingsOverview'))
const Users = lazy(() => import('./pages/Users'))
const PatientProfile = lazy(() => import('./pages/patients/PatientProfile'))
const RecordingViewer = lazy(() => import('./pages/recordings/RecordingViewer'))
const UploadRecording = lazy(() => import('./pages/recordings/UploadRecording'))
const AnalysisPage = lazy(() => import('./pages/analysis/AnalysisPage'))

function Protected({ roles, children }: { roles?: string[]; children: React.ReactNode }) {
  const { user, loading, hasRole } = useAuth()
  if (loading) return <div className="login-wrap muted">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !hasRole(...roles)) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Suspense fallback={<p className="muted" style={{ padding: 24 }}>Loading…</p>}>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected><AppShell /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="patients" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer', 'researcher']}><PatientList /></Protected>} />
        <Route path="patients/new" element={<Protected roles={['clinician']}><PatientForm /></Protected>} />
        <Route path="patients/:id" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer', 'researcher']}><PatientProfile /></Protected>} />
        <Route path="patients/:id/edit" element={<Protected roles={['clinician']}><PatientForm /></Protected>} />
        <Route path="patients/:id/recordings/upload" element={<Protected roles={['clinician', 'eeg_technologist']}><UploadRecording /></Protected>} />
        <Route path="research" element={<Protected roles={['researcher', 'clinician', 'admin', 'eeg_technologist', 'viewer']}><AiHome /></Protected>} />
        <Route path="reports" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><ReportsHome /></Protected>} />
        <Route path="reports/:id" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><ReportPage /></Protected>} />
        <Route path="recordings" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><RecordingsOverview /></Protected>} />
        <Route path="assessments" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><AssessmentsOverview /></Protected>} />
        <Route path="comparisons" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><ComparisonsHome /></Protected>} />
        <Route path="patients/:pid/compare" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><ComparePage /></Protected>} />
        <Route path="recordings/:id" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><RecordingViewer /></Protected>} />
        <Route path="patients/:pid/assessments/new" element={<Protected roles={['clinician']}><AssessmentPage /></Protected>} />
        <Route path="assessments/:id" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><AssessmentPage /></Protected>} />
        <Route path="runs/:id/analysis" element={<Protected roles={['clinician', 'eeg_technologist', 'viewer']}><AnalysisPage /></Protected>} />
        <Route path="admin/audit" element={<Protected roles={['admin']}><AuditLog /></Protected>} />
        <Route path="admin/users" element={<Protected roles={['admin']}><Users /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  )
}
