import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSignOutAlt,
  FaUser,
  FaBriefcase,
  FaMapMarkerAlt,
  FaDollarSign,
  FaCalendarAlt,
  FaBuilding,
} from "react-icons/fa";
import axios from "axios";

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("userType") !== "user") {
      window.location.href = "/login";
      return;
    }
    fetchJobs();
    fetchApplications();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/jobs");
      console.log("Fetched jobs:", response.data);
      setJobs(response.data);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    }
  };

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:8080/api/applications/my-applications",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setApplications(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
      setLoading(false);
    }
  };

  const handleApply = async (jobId) => {
    setApplying(jobId);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:8080/api/applications/apply/${jobId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchApplications(); // Refresh applications
      alert("Application submitted successfully!");
    } catch (error) {
      alert(
        "Failed to apply for job: " + (error.response?.data || error.message)
      );
    } finally {
      setApplying(null);
    }
  };

  const isApplied = (jobId) => {
    return applications.some((app) => app.job.id === jobId);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userType");
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 shadow-lg border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <FaBriefcase className="h-8 w-8 text-blue-400" />
              <span className="ml-2 text-xl text-white">Jobs Platform</span>
            </div>
            <div className="flex items-center">
              <button
                onClick={() => navigate("/profile")}
                className="flex items-center text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors mr-2"
              >
                <FaUser className="h-5 w-5 mr-2" />
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors duration-200"
              >
                <FaSignOutAlt className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-gray-800 overflow-hidden shadow-xl rounded-lg border border-gray-700">
            <div className="p-6">
              <div className="flex items-center">
                <FaBriefcase className="h-12 w-12 text-blue-400 mr-4" />
                <div>
                  <h1 className="text-2xl text-white">Job Dashboard</h1>
                  <p className="text-gray-400">
                    Find and apply for your dream job!
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-700 p-6 rounded-lg border border-gray-600">
                  <h3 className="text-lg text-purple-300">Available Jobs</h3>
                  <p className="text-2xl text-purple-400">{jobs.length}</p>
                </div>
                <div className="bg-gray-700 p-6 rounded-lg border border-gray-600">
                  <h3 className="text-lg text-blue-300">My Applications</h3>
                  <p className="text-2xl text-blue-400">
                    {applications.length}
                  </p>
                </div>
                <div className="bg-gray-700 p-6 rounded-lg border border-gray-600">
                  <h3 className="text-lg text-green-300">Application Rate</h3>
                  <p className="text-2xl text-green-400">
                    {jobs.length > 0
                      ? Math.round((applications.length / jobs.length) * 100)
                      : 0}
                    %
                  </p>
                </div>
              </div>

              {/* Jobs List */}
              <div className="mt-8">
                <h2 className="text-xl text-white mb-6">Available Jobs</h2>
                {jobs.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">
                    No jobs available at the moment.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {jobs.map((job) => (
                      <div
                        key={job.id}
                        className="bg-gray-700 border border-gray-600 rounded-lg p-6 hover:bg-gray-650 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg text-white">{job.title}</h3>
                          {isApplied(job.id) && (
                            <span className="bg-green-900 text-green-300 text-xs px-2 py-1 rounded-full">
                              Applied
                            </span>
                          )}
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex items-center text-gray-300">
                            <FaBuilding className="mr-2 text-sm" />
                            <button
                              onClick={() =>
                                navigate(`/company/${job.company.id}`)
                              }
                              className="text-sm text-blue-400 hover:text-blue-300 hover:underline"
                            >
                              {job.company.name}
                            </button>
                          </div>
                          <div className="flex items-center text-gray-300">
                            <FaMapMarkerAlt className="mr-2 text-sm" />
                            <span className="text-sm">{job.location}</span>
                          </div>
                          <div className="flex items-center text-gray-300">
                            <FaDollarSign className="mr-2 text-sm" />
                            <span className="text-sm">{job.salary}</span>
                          </div>
                        </div>

                        <p className="text-gray-300 text-sm mb-4 line-clamp-3">
                          {job.description}
                        </p>

                        <div className="flex justify-between items-center">
                          <div className="text-xs text-gray-400">
                            Posted:{" "}
                            {new Date(
                              job.postedDate || Date.now()
                            ).toLocaleDateString()}
                          </div>
                          <button
                            onClick={() => handleApply(job.id)}
                            disabled={isApplied(job.id) || applying === job.id}
                            className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                              isApplied(job.id)
                                ? "bg-green-800 text-green-300 cursor-not-allowed"
                                : applying === job.id
                                ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                          >
                            {applying === job.id
                              ? "Applying..."
                              : isApplied(job.id)
                              ? "Applied"
                              : "Apply Now"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* My Applications */}
              {applications.length > 0 && (
                <div className="mt-12">
                  <h2 className="text-xl text-white mb-6">My Applications</h2>
                  <div className="space-y-4">
                    {applications.map((application) => (
                      <div
                        key={application.id}
                        className="bg-gray-700 border border-gray-600 rounded-lg p-6"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg text-white">
                              {application.job.title}
                            </h3>
                            <p className="text-gray-300">
                              {application.job.company.name} •{" "}
                              {application.job.location}
                            </p>
                            <div className="flex items-center text-sm text-gray-400 mt-2">
                              <FaCalendarAlt className="mr-1" />
                              Applied on:{" "}
                              {new Date(
                                application.appliedDate
                              ).toLocaleDateString()}
                            </div>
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
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
