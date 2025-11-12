import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Calendar,
  Building2,
  Star,
  ArrowLeft,
  User,
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });
  const [hasReviewed, setHasReviewed] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    fetchJobDetails();
    checkApplicationStatus();
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      const token = localStorage.getItem("token");
      console.log("Fetching job details for jobId:", jobId);

      const response = await axios.get(`${API_BASE_URL}/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Job details response:", response.data);
      setJob(response.data);

      // Fetch company reviews if company ID is available
      if (response.data?.company?.id) {
        fetchCompanyReviews(response.data.company.id);
      }
    } catch (error) {
      console.error("Error fetching job details:", error);
      console.error("Error details:", error.response?.data);
      console.error("Status code:", error.response?.status);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyReviews = async (companyId) => {
    try {
      setLoadingReviews(true);
      const token = localStorage.getItem("token");
      console.log("Fetching reviews for company:", companyId);

      const response = await axios.get(
        `${API_BASE_URL}/api/reviews/company/${companyId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Reviews response:", response.data);
      console.log("Is response.data an array?", Array.isArray(response.data));

      // Backend returns { reviews: [], averageRating: X, totalReviews: X }
      // Extract the reviews array from the response
      const reviewsData = response.data.reviews || [];
      console.log("Setting reviews to:", reviewsData);
      console.log("Number of reviews:", reviewsData.length);
      setReviews(reviewsData);

      // Check if current user has already reviewed
      const userEmail = localStorage.getItem("email");
      console.log("Current user email:", userEmail);
      console.log("Reviews data for checking:", reviewsData);

      // Log each review's user email for debugging
      reviewsData.forEach((review, index) => {
        console.log(`Review ${index + 1} user email:`, review.user?.email);
        console.log(`Review ${index + 1} full user object:`, review.user);
      });

      const userHasReviewed = reviewsData.some((review) => {
        const match = review.user?.email === userEmail;
        console.log(
          `Comparing "${review.user?.email}" === "${userEmail}":`,
          match
        );
        return match;
      });
      console.log("User has reviewed (final result):", userHasReviewed);
      setHasReviewed(userHasReviewed);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      console.error("Error details:", error.response?.data);
      console.error("Status code:", error.response?.status);
      console.error("Full error object:", error);
      // Set to empty array on error
      setReviews([]);
      setHasReviewed(false);
    } finally {
      setLoadingReviews(false);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/applications/my-applications`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const applied = response.data.some(
        (app) => app.job.id === parseInt(jobId)
      );
      setHasApplied(applied);
    } catch (error) {
      console.error("Error checking application status:", error);
    }
  };

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" });
    }, 3000);
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      const token = localStorage.getItem("token");

      console.log("Applying for job:", jobId);
      console.log(
        "API URL:",
        `${API_BASE_URL}/api/applications/apply/${jobId}`
      );

      const response = await axios.post(
        `${API_BASE_URL}/api/applications/apply/${jobId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("Application response:", response.data);
      setHasApplied(true);
      showNotification("Application submitted successfully!", "success");
    } catch (error) {
      console.error("Error applying for job:", error);
      console.error("Error details:", error.response?.data);
      console.error("Status code:", error.response?.status);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to apply for the job.";
      showNotification(errorMessage, "error");
    } finally {
      setApplying(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      showNotification("Please enter a comment.", "error");
      return;
    }

    try {
      setSubmittingReview(true);
      const token = localStorage.getItem("token");

      console.log("Submitting review for company:", job.company.id);
      console.log("Review data:", {
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });

      const response = await axios.post(
        `${API_BASE_URL}/api/reviews/company/${job.company.id}`,
        {
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("Review response:", response.data);

      // Refresh reviews and update state
      fetchCompanyReviews(job.company.id);
      setReviewForm({ rating: 5, comment: "" });
      setHasReviewed(true);
      showNotification("Review submitted successfully!", "success");
    } catch (error) {
      console.error("Error submitting review:", error);
      console.error("Error details:", error.response?.data);
      console.error("Status code:", error.response?.status);

      // Check if error is due to already reviewed
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data ||
        error.message ||
        "Failed to submit review.";

      if (
        typeof errorMessage === "string" &&
        errorMessage.includes("already reviewed")
      ) {
        // User already reviewed, just update state without notification
        setHasReviewed(true);
      } else {
        // Show notification only for other errors
        showNotification(errorMessage, "error");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg text-muted-foreground">Job not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Notification Toast */}
      {notification.show && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top">
          <div
            className={`px-6 py-3 rounded-lg shadow-lg ${
              notification.type === "success"
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {notification.message}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  JobsPlatform
                </p>
                <p className="text-xs text-muted-foreground">Job Details</p>
              </div>
            </div>
            <Button onClick={() => navigate("/dashboard")} variant="outline">
              Back to Jobs
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <CardTitle className="text-3xl">{job.title}</CardTitle>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-5 w-5" />
                  <button
                    onClick={() => navigate(`/company/${job.company.id}`)}
                    className="text-lg hover:text-primary hover:underline"
                  >
                    {job.company.name}
                  </button>
                </div>
              </div>
              {hasApplied && (
                <span className="rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  Applied
                </span>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <DollarSign className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Salary</p>
                  <p className="font-semibold">{job.salary}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-semibold">{job.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Posted</p>
                  <p className="font-semibold">
                    {new Date(
                      job.postedDate || Date.now()
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {job.company.averageRating && job.company.averageRating > 0 && (
              <div className="flex items-center gap-2 p-4 bg-muted/50 rounded-lg">
                <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                <span className="font-semibold">
                  {job.company.averageRating.toFixed(1)}
                </span>
                <span className="text-muted-foreground">
                  • {job.company.reviewCount || 0} reviews
                </span>
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">Job Description</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {job.description}
              </p>
            </div>

            {job.requirements && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Requirements</h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {job.requirements}
                </p>
              </div>
            )}

            {job.company.description && (
              <div className="pt-6 border-t">
                <h3 className="text-lg font-semibold mb-3">
                  About {job.company.name}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {job.company.description}
                </p>
                {job.company.location && (
                  <p className="text-sm text-muted-foreground mt-2">
                    <MapPin className="h-4 w-4 inline mr-1" />
                    {job.company.location}
                  </p>
                )}
              </div>
            )}

            {/* Apply Now Section */}
            <div className="pt-6 border-t">
              <div className="flex gap-3">
                <Button
                  onClick={handleApply}
                  disabled={hasApplied || applying}
                  className="flex-1"
                  size="lg"
                >
                  {applying
                    ? "Applying..."
                    : hasApplied
                    ? "Already Applied"
                    : "Apply Now"}
                </Button>
                <Button
                  onClick={() => navigate("/dashboard")}
                  variant="outline"
                  size="lg"
                >
                  Back to Jobs
                </Button>
              </div>
            </div>

            {/* Write a Review Section - Only show if user hasn't reviewed */}
            {!hasReviewed && (
              <div className="pt-6 border-t">
                <h3 className="text-lg font-semibold mb-4">
                  Write a Review for {job.company.name}
                </h3>

                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <Label htmlFor="rating" className="mb-2 block">
                      Rating
                    </Label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setReviewForm({ ...reviewForm, rating: star })
                          }
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-8 w-8 ${
                              star <= reviewForm.rating
                                ? "text-yellow-500 fill-yellow-500"
                                : "text-gray-300"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 font-semibold text-lg">
                        {reviewForm.rating}.0
                      </span>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="comment">Your Review</Label>
                    <textarea
                      id="comment"
                      value={reviewForm.comment}
                      onChange={(e) =>
                        setReviewForm({
                          ...reviewForm,
                          comment: e.target.value,
                        })
                      }
                      placeholder="Share your experience working at this company..."
                      rows={4}
                      required
                      className="w-full mt-2 px-3 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <Button type="submit" disabled={submittingReview}>
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </Button>
                </form>
              </div>
            )}

            {/* All Company Reviews Section */}
            <div className="pt-6 border-t">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                Company Reviews
                {Array.isArray(reviews) && reviews.length > 0 && (
                  <span className="text-sm font-normal text-muted-foreground">
                    ({reviews.length}{" "}
                    {reviews.length === 1 ? "review" : "reviews"})
                  </span>
                )}
              </h3>

              {loadingReviews ? (
                <div className="text-center py-8 px-4">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                  <p className="text-muted-foreground mt-3">
                    Loading reviews...
                  </p>
                </div>
              ) : !Array.isArray(reviews) || reviews.length === 0 ? (
                <div className="text-center py-8 px-4 bg-muted/30 rounded-lg">
                  <Star className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">
                    No reviews yet. Be the first to review {job.company.name}!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review, index) => {
                    const userEmail = localStorage.getItem("email");
                    const isCurrentUser = review.user?.email === userEmail;

                    return (
                      <div
                        key={review.id || index}
                        className={`p-4 rounded-lg border hover:shadow-md transition-shadow ${
                          isCurrentUser
                            ? "bg-blue-500/5 border-blue-500/30"
                            : "bg-card"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                                isCurrentUser
                                  ? "bg-blue-500/10 border-blue-500/30"
                                  : "bg-primary/10 border-primary/20"
                              }`}
                            >
                              <User
                                className={`h-5 w-5 ${
                                  isCurrentUser
                                    ? "text-blue-500"
                                    : "text-primary"
                                }`}
                              />
                            </div>
                            <div>
                              <p className="font-medium flex items-center gap-2">
                                {review.user?.name || "Anonymous User"}
                                {isCurrentUser && (
                                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-600">
                                    You
                                  </span>
                                )}
                              </p>
                              {review.createdAt && (
                                <p className="text-xs text-muted-foreground">
                                  {new Date(
                                    review.createdAt
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-semibold text-sm">
                              {review.rating}.0
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-foreground/90 leading-relaxed pl-13">
                          {review.comment}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default JobDetails;
