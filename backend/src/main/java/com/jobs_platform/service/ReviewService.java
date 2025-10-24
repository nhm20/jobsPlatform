package com.jobs_platform.service;

import com.jobs_platform.entity.Company;
import com.jobs_platform.entity.Review;
import com.jobs_platform.entity.User;
import com.jobs_platform.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    public Review createReview(User user, Company company, Integer rating, String comment) {
        // Check if user already reviewed this company
        if (reviewRepository.existsByUserIdAndCompanyId(user.getId(), company.getId())) {
            throw new RuntimeException("You have already reviewed this company");
        }

        // Validate rating
        if (rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        Review review = new Review();
        review.setUser(user);
        review.setCompany(company);
        review.setRating(rating);
        review.setComment(comment);
        return reviewRepository.save(review);
    }

    public List<Review> getReviewsByCompany(Long companyId) {
        return reviewRepository.findByCompanyId(companyId);
    }

    public List<Review> getReviewsByUser(Long userId) {
        return reviewRepository.findByUserId(userId);
    }

    public Double getAverageRating(Long companyId) {
        List<Review> reviews = reviewRepository.findByCompanyId(companyId);
        if (reviews.isEmpty()) {
            return 0.0;
        }
        return reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
    }

    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        if (!review.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only delete your own reviews");
        }

        reviewRepository.delete(review);
    }
}
