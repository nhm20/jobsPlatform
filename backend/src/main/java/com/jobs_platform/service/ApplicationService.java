package com.jobs_platform.service;

import com.jobs_platform.entity.Application;
import com.jobs_platform.entity.Job;
import com.jobs_platform.entity.User;
import com.jobs_platform.repository.ApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    public Application applyForJob(User user, Job job) {
        Application application = new Application();
        application.setUser(user);
        application.setJob(job);
        return applicationRepository.save(application);
    }

    public List<Application> getApplicationsByJob(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public List<Application> getApplicationsByCompany(Long companyId) {
        return applicationRepository.findByJobCompanyId(companyId);
    }

    public List<Application> getApplicationsByUser(Long userId) {
        return applicationRepository.findByUserId(userId);
    }
}