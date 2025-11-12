import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Star, Building2, User } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CompanyReviews = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ id: null, name: "" });
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileAndReviews();
  }, []);

  const fetchProfileAndReviews = async () => {
    try {
      const token = localStorage.getItem("token");
      console.log("Fetching company profile...");
      console.log("Token:", token ? "exists" : "missing");
      console.log("API Base URL:", API_BASE_URL);

      const profileResponse = await axios.get(
        `${API_BASE_URL}/api/company/profile`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Profile response:", profileResponse.data);
      setProfile(profileResponse.data);

      if (profileResponse.data.id) {
        console.log(
          "Fetching reviews for company ID:",
          profileResponse.data.id
        );
        const reviewsResponse = await axios.get(
          `${API_BASE_URL}/api/reviews/company/${profileResponse.data.id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        console.log("Reviews response:", reviewsResponse.data);
        console.log("Reviews array:", reviewsResponse.data.reviews);
        setReviews(reviewsResponse.data.reviews || []);
        setAverageRating(reviewsResponse.data.averageRating || 0);
      } else {
        console.log("No company ID found in profile");
      }
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      console.error("Error details:", err.response?.data);
      console.error("Error status:", err.response?.status);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Card */}
        <Card className="p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">Company Reviews</h1>
              <p className="text-sm text-muted-foreground">{profile.name}</p>
            </div>
            {averageRating > 0 && (
              <div className="text-right">
                <div className="flex items-center gap-2 mb-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-2xl font-bold">
                    {averageRating.toFixed(1)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <Card className="p-12 text-center">
              <Star className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">
                No reviews yet for your company.
              </p>
            </Card>
          ) : (
            reviews.map((review) => (
              <Card
                key={review.id}
                className="p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {review.user?.name || "Anonymous User"}
                      </p>
                      {review.createdAt && (
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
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
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default CompanyReviews;
