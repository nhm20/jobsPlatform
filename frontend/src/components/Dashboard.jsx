import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Briefcase, CircleUser, Search } from "lucide-react";

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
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
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/jobs`
      );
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
        `${import.meta.env.VITE_API_BASE_URL}/api/applications/my-applications`,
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
        `${import.meta.env.VITE_API_BASE_URL}/api/applications/apply/${jobId}`,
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

  const filteredJobs = jobs.filter((job) => {
    const query = searchQuery.toLowerCase();
    return (
      job.title.toLowerCase().includes(query) ||
      job.company.name.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query) ||
      job.description.toLowerCase().includes(query)
    );
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userType");
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="container max-w-screen-2xl py-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  JobsPlatform
                </p>
                <p className="text-xs text-muted-foreground">
                  Discover roles tailored for you
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end md:gap-4">
              <div className="relative w-full md:w-[320px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <nav className="flex items-center justify-end gap-2">
                {applications.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/applications")}
                  >
                    Applications ({applications.length})
                  </Button>
                )}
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
                    <DropdownMenuItem onClick={() => navigate("/profile")}>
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
        </div>
      </header>

      <main className="container max-w-screen-2xl py-8">
        <div>
          {filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                {searchQuery
                  ? "No jobs found matching your search."
                  : "No jobs available at the moment."}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  className="flex flex-col hover:shadow-lg transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      {isApplied(job.id) && (
                        <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
                          Applied
                        </span>
                      )}
                    </div>
                    <CardDescription>
                      <button
                        onClick={() => navigate(`/company/${job.company.id}`)}
                        className="hover:text-primary hover:underline"
                      >
                        {job.company.name}
                      </button>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="mb-4 space-y-2 text-sm text-muted-foreground">
                      <div>📍 {job.location}</div>
                      <div>💰 {job.salary}</div>
                    </div>
                    <p className="line-clamp-3 text-sm">{job.description}</p>
                  </CardContent>
                  <CardFooter className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                      {new Date(
                        job.postedDate || Date.now()
                      ).toLocaleDateString()}
                    </div>
                    <Button
                      onClick={() => handleApply(job.id)}
                      disabled={isApplied(job.id) || applying === job.id}
                      size="sm"
                      variant={isApplied(job.id) ? "secondary" : "default"}
                    >
                      {applying === job.id
                        ? "Applying..."
                        : isApplied(job.id)
                        ? "Applied"
                        : "Apply Now"}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
