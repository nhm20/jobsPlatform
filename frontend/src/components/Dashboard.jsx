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
import { Label } from "./ui/label";
import {
  Briefcase,
  CircleUser,
  Search,
  MapPin,
  DollarSign,
  Calendar,
  Star,
  Building2,
  Filter,
  FileText,
  ArrowUpDown,
} from "lucide-react";

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [sortBy, setSortBy] = useState("date-desc");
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
      // Debug: Check company rating data
      if (response.data.length > 0) {
        console.log("First job company data:", response.data[0].company);
      }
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

  // Get unique companies
  const companies = [...new Set(jobs.map((job) => job.company.name))].sort();

  const handleCompanyToggle = (companyName) => {
    setSelectedCompanies((prev) =>
      prev.includes(companyName)
        ? prev.filter((c) => c !== companyName)
        : [...prev, companyName]
    );
  };

  const filteredAndSortedJobs = jobs
    .filter((job) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        job.title.toLowerCase().includes(query) ||
        job.company.name.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query);

      const matchesCompany =
        selectedCompanies.length === 0 ||
        selectedCompanies.includes(job.company.name);

      return matchesSearch && matchesCompany;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.postedDate || 0) - new Date(a.postedDate || 0);
        case "date-asc":
          return new Date(a.postedDate || 0) - new Date(b.postedDate || 0);
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "company-asc":
          return a.company.name.localeCompare(b.company.name);
        case "company-desc":
          return b.company.name.localeCompare(a.company.name);
        case "rating-desc":
          return (
            (b.company.averageRating || 0) - (a.company.averageRating || 0)
          );
        case "rating-asc":
          return (
            (a.company.averageRating || 0) - (b.company.averageRating || 0)
          );
        default:
          return 0;
      }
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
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
                  <Button variant="outline" size="sm" className="gap-2">
                    <FileText className="h-4 w-4" />
                    <span>Applications ({applications.length})</span>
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          {/* Left Sidebar - Filters & Sort */}
          <aside className="w-72 shrink-0 space-y-4">
            {/* Sort Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ArrowUpDown className="h-4 w-4" />
                  Sort By
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <button
                  onClick={() => setSortBy("date-desc")}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    sortBy === "date-desc"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => setSortBy("date-asc")}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    sortBy === "date-asc"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Oldest First
                </button>
                <button
                  onClick={() => setSortBy("rating-desc")}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    sortBy === "rating-desc"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Highest Rating
                </button>
                <button
                  onClick={() => setSortBy("title-asc")}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    sortBy === "title-asc"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Title (A-Z)
                </button>
                <button
                  onClick={() => setSortBy("company-asc")}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    sortBy === "company-asc"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Company (A-Z)
                </button>
              </CardContent>
            </Card>

            {/* Filter Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filter by Company
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {companies.map((company) => (
                      <div
                        key={company}
                        className="flex items-center space-x-2"
                      >
                        <input
                          type="checkbox"
                          id={`company-${company}`}
                          checked={selectedCompanies.includes(company)}
                          onChange={() => handleCompanyToggle(company)}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                        />
                        <label
                          htmlFor={`company-${company}`}
                          className="text-sm cursor-pointer select-none flex-1"
                        >
                          {company}
                        </label>
                      </div>
                    ))}
                  </div>
                  {selectedCompanies.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedCompanies([])}
                      className="w-full mt-3"
                    >
                      Clear filters
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content - Jobs List */}
          <div className="flex-1">
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                {filteredAndSortedJobs.length}{" "}
                {filteredAndSortedJobs.length === 1 ? "job" : "jobs"} found
              </p>
            </div>

            {filteredAndSortedJobs.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  {searchQuery || selectedCompanies.length > 0
                    ? "No jobs found matching your filters."
                    : "No jobs available at the moment."}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredAndSortedJobs.map((job) => (
                  <Card
                    key={job.id}
                    className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-primary/50 overflow-hidden"
                    onClick={() => navigate(`/job/${job.id}`)}
                  >
                    <div className="flex">
                      {/* Left accent bar with rating */}
                      {job.company?.averageRating &&
                      job.company.averageRating > 0 ? (
                        <div className="w-16 bg-linear-to-b from-yellow-500/20 to-yellow-600/20 flex flex-col items-center justify-center gap-1 border-r border-yellow-500/30">
                          <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                          <span className="text-lg font-bold">
                            {job.company.averageRating.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {job.company.reviewCount || 0} reviews
                          </span>
                        </div>
                      ) : null}

                      <CardContent className="flex-1 p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-3">
                            {/* Job Title & Company */}
                            <div>
                              <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                                {job.title}
                              </h3>
                              <div className="flex items-center gap-3 text-sm">
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                  <Building2 className="h-4 w-4" />
                                  <span className="font-medium">
                                    {job.company?.name || "Unknown Company"}
                                  </span>
                                </div>
                                {job.company?.averageRating &&
                                job.company.averageRating > 0 ? (
                                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/20">
                                    <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                                    <span className="font-semibold text-xs">
                                      {job.company.averageRating.toFixed(1)}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                      ({job.company.reviewCount || 0})
                                    </span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted/50">
                                    <Star className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">
                                      No reviews yet
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Job Details */}
                            <div className="flex flex-wrap items-center gap-6 text-sm">
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-md bg-green-500/10">
                                  <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">
                                    Salary
                                  </p>
                                  <p className="font-semibold">{job.salary}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-md bg-blue-500/10">
                                  <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">
                                    Posted
                                  </p>
                                  <p className="font-medium text-sm">
                                    {new Date(
                                      job.postedDate || Date.now()
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Applied Badge */}
                          {isApplied(job.id) && (
                            <div className="flex items-start">
                              <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary whitespace-nowrap">
                                ✓ Applied
                              </span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
