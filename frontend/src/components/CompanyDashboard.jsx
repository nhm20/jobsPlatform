import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaBuilding,
  FaPlus,
  FaBriefcase,
  FaUsers,
  FaSignOutAlt,
  FaEye,
  FaUser,
} from "react-icons/fa";

const CompanyDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: "",
    description: "",
    location: "",
    salary: "",
    requirements: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("userType") !== "company") {
      navigate("/company/login");
      return;
    }
    fetchJobs();
    fetchApplications();
  }, [navigate]);

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:8080/api/company/jobs",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setJobs(response.data);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    }
  };

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:8080/api/company/applications",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setApplications(response.data);
    } catch (err) {
      console.error("Failed to fetch applications:", err);
    }
  };

  const handleJobFormChange = (e) => {
    setJobForm({
      ...jobForm,
      [e.target.name]: e.target.value,
    });
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:8080/api/company/jobs", jobForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobForm({
        title: "",
        description: "",
        location: "",
        salary: "",
        requirements: "",
      });
      setShowJobForm(false);
      fetchJobs();
    } catch (err) {
      setError(err.response?.data || "Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userType");
    navigate("/company/login");
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 shadow-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <FaBuilding className="text-blue-400 text-2xl mr-3" />
              <h1 className="text-2xl text-white">Company Dashboard</h1>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigate("/company/profile")}
                className="flex items-center px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
              >
                <FaUser className="mr-2" />
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
              >
                <FaSignOutAlt className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-700 rounded-lg border border-gray-600 p-6">
            <div className="flex items-center">
              <FaBriefcase className="text-blue-400 text-2xl mr-3" />
              <div>
                <p className="text-sm text-gray-400">Total Jobs</p>
                <p className="text-2xl text-white">{jobs.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg border border-gray-600 p-6">
            <div className="flex items-center">
              <FaUsers className="text-green-400 text-2xl mr-3" />
              <div>
                <p className="text-sm text-gray-400">Total Applications</p>
                <p className="text-2xl text-white">{applications.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg border border-gray-600 p-6">
            <div className="flex items-center">
              <FaEye className="text-purple-400 text-2xl mr-3" />
              <div>
                <p className="text-sm text-gray-400">Active Jobs</p>
                <p className="text-2xl text-white">{jobs.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Post Job Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowJobForm(!showJobForm)}
            className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FaPlus className="mr-2" />
            {showJobForm ? "Cancel" : "Post New Job"}
          </button>
        </div>

        {/* Job Form */}
        {showJobForm && (
          <div className="bg-gray-700 rounded-lg border border-gray-600 p-6 mb-8">
            <h2 className="text-xl text-white mb-6">Post New Job</h2>
            <form onSubmit={handlePostJob} className="space-y-6">
              {error && (
                <div className="bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="title"
                    className="block text-sm text-gray-300 mb-2"
                  >
                    Job Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={jobForm.title}
                    onChange={handleJobFormChange}
                    required
                    className="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="e.g. Software Engineer"
                  />
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="block text-sm text-gray-300 mb-2"
                  >
                    Location
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={jobForm.location}
                    onChange={handleJobFormChange}
                    required
                    className="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="e.g. New York, NY"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="salary"
                  className="block text-sm text-gray-300 mb-2"
                >
                  Salary Range
                </label>
                <input
                  type="text"
                  id="salary"
                  name="salary"
                  value={jobForm.salary}
                  onChange={handleJobFormChange}
                  required
                  className="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="e.g. $80,000 - $100,000 per year"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm text-gray-300 mb-2"
                >
                  Job Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={jobForm.description}
                  onChange={handleJobFormChange}
                  required
                  rows="4"
                  className="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Describe the job responsibilities, requirements, and what the candidate will do..."
                />
              </div>

              <div>
                <label
                  htmlFor="requirements"
                  className="block text-sm text-gray-300 mb-2"
                >
                  Requirements
                </label>
                <textarea
                  id="requirements"
                  name="requirements"
                  value={jobForm.requirements}
                  onChange={handleJobFormChange}
                  required
                  rows="3"
                  className="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="List the required skills, experience, education, etc..."
                />
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowJobForm(false)}
                  className="px-6 py-3 border border-gray-500 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? "Posting..." : "Post Job"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Jobs List */}
        <div className="bg-gray-700 rounded-lg border border-gray-600 mb-8">
          <div className="px-6 py-4 border-b border-gray-600">
            <h2 className="text-xl text-white">Your Jobs</h2>
          </div>
          <div className="p-6">
            {jobs.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No jobs posted yet. Create your first job!
              </p>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="border border-gray-600 rounded-lg p-4 bg-gray-600"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg text-white">{job.title}</h3>
                        <p className="text-gray-300">
                          {job.location} • {job.salary}
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                          {job.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-gray-700 rounded-lg border border-gray-600">
          <div className="px-6 py-4 border-b border-gray-600">
            <h2 className="text-xl text-white">Job Applications</h2>
          </div>
          <div className="p-6">
            {applications.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No applications received yet.
              </p>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <div
                    key={application.id}
                    className="border border-gray-600 rounded-lg p-4 bg-gray-600"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg text-white">
                          {application.job.title}
                        </h3>
                        <p className="text-gray-300">
                          Applicant: {application.user.name}
                        </p>
                        <p className="text-gray-300">
                          Email: {application.user.email}
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                          Applied on:{" "}
                          {new Date(
                            application.appliedDate
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          application.status === "PENDING"
                            ? "bg-yellow-800 text-yellow-300"
                            : application.status === "ACCEPTED"
                            ? "bg-green-800 text-green-300"
                            : "bg-red-800 text-red-300"
                        }`}
                      >
                        {application.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;
