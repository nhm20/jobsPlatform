package com.jobs_platform.repository;

import com.jobs_platform.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByJobId(Long jobId);

    List<Application> findByJobCompanyId(Long companyId);

    List<Application> findByUserId(Long userId);
}