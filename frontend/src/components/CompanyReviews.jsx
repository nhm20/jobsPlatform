import { useState, useEffect } from "react";
import axios from "axios";
import { FaStar, FaUser, FaTrash } from "react-icons/fa";

const CompanyReviews = ({ companyId, companyName }) => {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchReviews();
  }, [companyId]);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/reviews/company/${companyId}`
      );
      setReviews(response.data.reviews);
      setAverageRating(response.data.averageRating);
      setTotalReviews(response.data.totalReviews);
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/reviews/company/${companyId}`,
        { rating, comment },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSuccess("Review submitted successfully!");
      setComment("");
      setRating(5);
      setShowForm(false);
      fetchReviews();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data || "Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/api/reviews/${reviewId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchReviews();
    } catch (err) {
      alert(err.response?.data || "Failed to delete review");
    }
  };

  const renderStars = (count, interactive = false, onStarClick = null) => {
    return [...Array(5)].map((_, index) => (
      <FaStar
        key={index}
        className={`${index < count ? "text-yellow-400" : "text-gray-600"} ${
          interactive ? "cursor-pointer hover:text-yellow-300" : ""
        }`}
        onClick={() => interactive && onStarClick && onStarClick(index + 1)}
      />
    ));
  };

  const getCurrentUserEmail = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.sub;
    } catch (e) {
      return null;
    }
  };

  const currentUserEmail = getCurrentUserEmail();

  return (
    <div className="space-y-6">
      {/* Header with average rating */}
      <div className="bg-gray-700 rounded-lg border border-gray-600 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl text-white mb-2">
              Reviews for {companyName}
            </h2>
            <div className="flex items-center space-x-2">
              <div className="flex">
                {renderStars(Math.round(averageRating))}
              </div>
              <span className="text-gray-300">
                {averageRating.toFixed(1)} ({totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"})
              </span>
            </div>
          </div>
          {localStorage.getItem("userType") === "user" && !showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Write a Review
            </button>
          )}
        </div>

        {/* Review Form */}
        {showForm && (
          <form
            onSubmit={handleSubmitReview}
            className="mt-6 p-4 bg-gray-600 rounded-lg"
          >
            {error && (
              <div className="mb-4 bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm text-gray-300 mb-2">Rating</label>
              <div className="flex space-x-2">
                {renderStars(rating, true, setRating)}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-gray-300 mb-2">
                Comment
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                rows="4"
                className="w-full px-4 py-3 bg-gray-700 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Share your experience with this company..."
              />
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Submitting..." : "Submit Review"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                  setComment("");
                  setRating(5);
                }}
                className="px-6 py-2 border border-gray-500 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {success && (
          <div className="mt-4 bg-green-900 border border-green-700 text-green-300 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-gray-700 rounded-lg border border-gray-600 p-8 text-center">
            <p className="text-gray-400">
              No reviews yet. Be the first to review this company!
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className="bg-gray-700 rounded-lg border border-gray-600 p-6"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                    <FaUser className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-white">{review.user.name}</p>
                    <p className="text-sm text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="flex">{renderStars(review.rating)}</div>
                  {currentUserEmail === review.user.email && (
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                      title="Delete review"
                    >
                      <FaTrash />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-gray-300">{review.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CompanyReviews;
