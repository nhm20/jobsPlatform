import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Briefcase, CircleUser, Plus, Search, ArrowUpDown } from "lucide-react";
import JobForm from "./JobForm";
import JobCard from "./JobCard";
import JobDetailsModal from "./JobDetailsModal";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CompanyDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date"); // date, title, applications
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
      const response = await axios.get(`${API_BASE_URL}/api/company/jobs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(response.data);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    }
  };

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/company/applications`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setApplications(response.data);
    } catch (err) {
      console.error("Failed to fetch applications:", err);
    }
  };

  const handlePostJob = async (jobData) => {
    const token = localStorage.getItem("token");
    await axios.post(`${API_BASE_URL}/api/company/jobs`, jobData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setShowJobForm(false);
    fetchJobs();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userType");
    navigate("/company/login");
  };

  const getJobId = (app) =>
    app?.job && typeof app.job === "object" ? app.job.id : app.job;

  const getFilteredAndSortedJobs = () => {
    let filtered = jobs.filter((job) => {
      const query = searchQuery.toLowerCase();
      return (
        job.title.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "title":
          return a.title.localeCompare(b.title);
        case "applications":
          const aCount = applications.filter(
            (app) => getJobId(app) === a.id
          ).length;
          const bCount = applications.filter(
            (app) => getJobId(app) === b.id
          ).length;
          return bCount - aCount;
        case "date":
        default:
          return new Date(b.postedDate || 0) - new Date(a.postedDate || 0);
      }
    });

    return sorted;
  };

  const filteredJobs = getFilteredAndSortedJobs();

  const openJobDetails = (job) => {
    setSelectedJob(job);
    setIsDetailsOpen(true);
  };

  const closeJobDetails = () => {
    setSelectedJob(null);
    setIsDetailsOpen(false);
  };

  return (
    <div className="min-h-screen">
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

            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search jobs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <nav className="flex items-center gap-2">
              <Button
                variant={showJobForm ? "secondary" : "default"}
                size="sm"
                onClick={() => setShowJobForm(!showJobForm)}
              >
                <Plus className="mr-2 h-4 w-4" />
                {showJobForm ? "Cancel" : "Post Job"}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="rounded-full"
                  >
                    <CircleUser className="h-5 w-5" />
                    <span className="sr-only">Toggle user menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => navigate("/company/profile")}
                  >
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/settings")}>
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showJobForm && (
          <div className="mb-6">
            <JobForm
              onSubmit={handlePostJob}
              onCancel={() => setShowJobForm(false)}
            />
          </div>
        )}

        {/* Sort Filter Bar */}
        <div className="mb-6 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Posted Jobs</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <ArrowUpDown className="mr-2 h-4 w-4" />
                  {sortBy === "date" && "Date"}
                  {sortBy === "title" && "Title"}
                  {sortBy === "applications" && "Applications"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setSortBy("date")}>
                  Newest First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("title")}>
                  Title (A-Z)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("applications")}>
                  Most Applications
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="space-y-3">
          {filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                {searchQuery
                  ? "No jobs found matching your search."
                  : "No jobs posted yet. Create your first job!"}
              </CardContent>
            </Card>
          ) : (
            filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onClick={() => openJobDetails(job)}
                applicationCount={
                  applications.filter((app) => getJobId(app) === job.id).length
                }
              />
            ))
          )}
        </div>
        <JobDetailsModal
          open={isDetailsOpen}
          onClose={closeJobDetails}
          job={selectedJob}
          applicants={
            selectedJob && selectedJob.id
              ? applications.filter((app) => getJobId(app) === selectedJob.id)
              : []
          }
        />
      </main>
    </div>
  );
};

export default CompanyDashboard;
