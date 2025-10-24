package com.jobs_platform.controller;

import com.jobs_platform.entity.Application;
import com.jobs_platform.entity.Job;
import com.jobs_platform.entity.User;
import com.jobs_platform.security.JwtUtil;
import com.jobs_platform.service.ApplicationService;
import com.jobs_platform.service.JobService;
import com.jobs_platform.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:5174" })
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @Autowired
    private JobService jobService;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/apply/{jobId}")
    public ResponseEntity<?> applyForJob(@PathVariable Long jobId, @RequestHeader("Authorization") String token) {
        try {
            String email = jwtUtil.extractUsername(token.substring(7));
            User user = userService.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
            Job job = jobService.getJobById(jobId);
            if (job == null) {
                return ResponseEntity.notFound().build();
            }
            Application application = applicationService.applyForJob(user, job);
            return ResponseEntity.ok(application);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my-applications")
    public ResponseEntity<?> getUserApplications(@RequestHeader("Authorization") String token) {
        try {
            String email = jwtUtil.extractUsername(token.substring(7));
            User user = userService.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
            var applications = applicationService.getApplicationsByUser(user.getId());
            return ResponseEntity.ok(applications);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}