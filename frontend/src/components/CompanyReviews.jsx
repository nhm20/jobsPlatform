import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Star, Building2 } from "lucide-react";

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
      const profileResponse = await axios.get(
        `${API_BASE_URL}/api/company/profile`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setProfile(profileResponse.data);

      if (profileResponse.data.id) {
        const reviewsResponse = await axios.get(
          `${API_BASE_URL}/api/reviews/company/${profileResponse.data.id}`
        );
        setReviews(reviewsResponse.data.reviews || []);
        setAverageRating(reviewsResponse.data.averageRating || 0);
      }
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch data:", err);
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.length === 0 ? (
            <div className="col-span-full">
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No reviews yet.</p>
              </Card>
            </div>
          ) : (
            reviews.map((review) => (
              <Card key={review.id} className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium">
                      {review.user?.name || "Anonymous"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(
                        review.createdAt || Date.now()
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{review.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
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
