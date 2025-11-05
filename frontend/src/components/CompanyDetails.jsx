import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaBuilding,
  FaMapMarkerAlt,
  FaArrowLeft,
  FaBriefcase,
} from "react-icons/fa";
import CompanyReviews from "./CompanyReviews";

const CompanyDetails = () => {
  const { companyId } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanyDetails();
  }, [companyId]);

  const fetchCompanyDetails = async () => {
    try {
      // Fetch all jobs and filter by company ID
      const jobsResponse = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/jobs`
      );
      const companyJobs = jobsResponse.data.filter(
        (job) => job.company.id === parseInt(companyId)
      );

      if (companyJobs.length > 0) {
        setCompany(companyJobs[0].company);
        setJobs(companyJobs);
      }
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch company details:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white mb-4">Company not found</p>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 shadow-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <FaBuilding className="text-blue-400 text-2xl mr-3" />
              <h1 className="text-2xl text-white">{company.name}</h1>
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <FaArrowLeft className="mr-2" />
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Company Info */}
        <div className="bg-gray-700 rounded-lg border border-gray-600 p-8 mb-8">
          <h2 className="text-xl text-white mb-4">About Company</h2>
          <div className="space-y-3">
            <div className="flex items-center text-gray-300">
              <FaMapMarkerAlt className="mr-3 text-gray-400" />
              <span>{company.location}</span>
            </div>
            <p className="text-gray-300 mt-4">{company.description}</p>
          </div>
        </div>

        {/* Company Jobs */}
        {jobs.length > 0 && (
          <div className="bg-gray-700 rounded-lg border border-gray-600 p-8 mb-8">
            <h2 className="text-xl text-white mb-4">
              <FaBriefcase className="inline mr-2" />
              Open Positions ({jobs.length})
            </h2>
            <div className="space-y-3">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-gray-600 rounded-lg p-4 hover:bg-gray-650 transition-colors"
                >
                  <h3 className="text-white mb-2">{job.title}</h3>
                  <p className="text-sm text-gray-300 mb-2">{job.location}</p>
                  <p className="text-sm text-gray-400">{job.salary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <CompanyReviews
          companyId={parseInt(companyId)}
          companyName={company.name}
        />
      </main>
    </div>
  );
};

export default CompanyDetails;
