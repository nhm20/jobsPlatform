import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import ForgotPassword from "./components/ForgotPassword";
import Dashboard from "./components/Dashboard";
import JobDetails from "./components/JobDetails";
import CompanyLogin from "./components/CompanyLogin";
import CompanyRegister from "./components/CompanyRegister";
import CompanyDashboard from "./components/CompanyDashboard";
import CompanyJobDetails from "./components/CompanyJobDetails";
import UserProfile from "./components/UserProfile";
import CompanyProfile from "./components/CompanyProfile";
import CompanyReviews from "./components/CompanyReviews";
import CompanyDetails from "./components/CompanyDetails";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/job/:jobId" element={<JobDetails />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/company/:companyId" element={<CompanyDetails />} />
        <Route path="/company/login" element={<CompanyLogin />} />
        <Route path="/company/register" element={<CompanyRegister />} />
        <Route path="/company/dashboard" element={<CompanyDashboard />} />
        <Route path="/company/job/:jobId" element={<CompanyJobDetails />} />
        <Route path="/company/profile" element={<CompanyProfile />} />
        <Route path="/company/reviews" element={<CompanyReviews />} />
        <Route path="/" element={<Login />} />
      </Routes>
    </Router>
  );
};

export default App;
