import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NewScan from './pages/NewScan';
import ProjectDetails from './pages/ProjectDetails';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<NewScan />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/reports" element={<div className="text-center p-8 text-slate-500">Reports Archive (Coming Soon)</div>} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
