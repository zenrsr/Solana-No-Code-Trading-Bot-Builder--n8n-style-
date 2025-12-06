
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import CreateWorkflow from './components/CreateWorkflow'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Auth from './pages/Auth'
import WorkflowDetail from './pages/WorkflowDetail'
import WorkflowExecutions from './pages/WorkflowExecutions'


export default function App() {

  return <div>
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/create-workflow" element={
          <ProtectedRoute>
            <CreateWorkflow />
          </ProtectedRoute>
        } />
        <Route path="/workflow/:workflowId" element={
          <ProtectedRoute>
            <WorkflowDetail />
          </ProtectedRoute>
        } />
        <Route path="/workflow/:workflowId/executions" element={
          <ProtectedRoute>
            <WorkflowExecutions />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  </div>

}