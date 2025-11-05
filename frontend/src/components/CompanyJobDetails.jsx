import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { MapPin, DollarSign, Calendar, Users, Briefcase } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CompanyJobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobDetails();
    fetchApplicants();
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_BASE_URL}/api/company/jobs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const foundJob = response.data.find((j) => j.id === parseInt(jobId));
      setJob(foundJob);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch job details:", err);
      setLoading(false);
    }
  };

  const fetchApplicants = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/company/applications`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const jobApplicants = response.data.filter(
        (app) => (app.job?.id || app.job) === parseInt(jobId)
      );
      setApplicants(jobApplicants);
    } catch (err) {
      console.error("Failed to fetch applicants:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Job not found</p>
          <Button onClick={() => navigate("/company/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  JobsPlatform
                </p>
                <p className="text-xs text-muted-foreground">
                  Company Dashboard
                </p>
              </div>
            </div>

            <nav className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/company/dashboard")}
              >
                Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/company/profile")}
              >
                Profile
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Job Details Card */}
          <Card className="p-6">
            <h1 className="text-2xl font-bold mb-4">{job.title}</h1>
            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-6 pb-6 border-b">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {job.location}
              </span>
              <span className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                {job.salary}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Posted on{" "}
                {new Date(job.postedDate || Date.now()).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-2 ml-auto">
                <Users className="h-4 w-4" />
                {applicants.length}{" "}
                {applicants.length === 1 ? "applicant" : "applicants"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-lg font-semibold mb-3">Description</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {job.description}
                </p>
              </div>
              <div>
                <h2 className="text-lg font-semibold mb-3">Requirements</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {job.requirements}
                </p>
              </div>
            </div>
          </Card>

          {/* Applicants Section */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">
              Applicants ({applicants.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {applicants.length === 0 ? (
                <div className="col-span-full text-center text-muted-foreground py-12 border rounded-lg">
                  No applicants yet.
                </div>
              ) : (
                applicants.map((app) => (
                  <Card
                    key={app.id}
                    className="p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-2">
                      <div className="font-medium text-base">
                        {app.user?.name || app.userName || "Unknown"}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {app.user?.email || app.userEmail || "-"}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="text-xs text-muted-foreground">
                          {new Date(
                            app.appliedDate || Date.now()
                          ).toLocaleDateString()}
                        </div>
                        <div className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                          {app.status || "PENDING"}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default CompanyJobDetails;
