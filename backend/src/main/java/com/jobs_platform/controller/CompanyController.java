package com.jobs_platform.controller;

import com.jobs_platform.entity.Application;
import com.jobs_platform.entity.Company;
import com.jobs_platform.entity.Job;
import com.jobs_platform.security.JwtUtil;
import com.jobs_platform.service.ApplicationService;
import com.jobs_platform.service.CompanyService;
import com.jobs_platform.service.JobService;
import com.jobs_platform.dto.CompanyRegisterRequest;
import com.jobs_platform.dto.CompanyLoginRequest;
import com.jobs_platform.dto.JobRequest;
import com.jobs_platform.dto.CompanyProfileUpdateRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/company")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:5174" })
public class CompanyController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private CompanyService companyService;

    @Autowired
    private JobService jobService;

    @Autowired
    private ApplicationService applicationService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody CompanyRegisterRequest request) {
        try {
            companyService.registerCompany(
                    request.getName(),
                    request.getEmail(),
                    request.getPassword(),
                    request.getDescription(),
                    request.getLocation());
            return ResponseEntity.ok("Company registered successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody CompanyLoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            String token = jwtUtil.generateToken(request.getEmail());
            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid credentials");
        }
    }

    @PostMapping("/jobs")
    public ResponseEntity<?> postJob(@RequestBody JobRequest request, @RequestHeader("Authorization") String token) {
        try {
            String email = jwtUtil.extractUsername(token.substring(7));
            Company company = companyService.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Company not found"));
            Job job = jobService.postJob(request.getTitle(), request.getDescription(), request.getLocation(),
                    request.getSalary(), request.getRequirements(), company);
            return ResponseEntity.ok(job);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/jobs")
    public ResponseEntity<?> getCompanyJobs(@RequestHeader("Authorization") String token) {
        try {
            String email = jwtUtil.extractUsername(token.substring(7));
            Company company = companyService.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Company not found"));
            List<Job> jobs = jobService.getJobsByCompany(company.getId());
            return ResponseEntity.ok(jobs);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/applications")
    public ResponseEntity<?> getCompanyApplications(@RequestHeader("Authorization") String token) {
        try {
            String email = jwtUtil.extractUsername(token.substring(7));
            Company company = companyService.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Company not found"));
            List<Application> applications = applicationService.getApplicationsByCompany(company.getId());
            return ResponseEntity.ok(applications);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader("Authorization") String token) {
        try {
            String email = jwtUtil.extractUsername(token.substring(7));
            Company company = companyService.getCompanyProfile(email);
            Map<String, Object> response = new HashMap<>();
            response.put("id", company.getId());
            response.put("name", company.getName());
            response.put("email", company.getEmail());
            response.put("description", company.getDescription());
            response.put("location", company.getLocation());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody CompanyProfileUpdateRequest request,
            @RequestHeader("Authorization") String token) {
        try {
            String email = jwtUtil.extractUsername(token.substring(7));
            companyService.updateProfile(email, request.getName(), request.getDescription(), request.getLocation());
            return ResponseEntity.ok("Profile updated successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
