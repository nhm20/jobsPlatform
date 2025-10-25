package com.jobs_platform.service;

import com.jobs_platform.entity.Company;
import com.jobs_platform.repository.CompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CompanyService {

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Company registerCompany(String name, String email, String password, String description, String location) {
        if (companyRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Company already exists");
        }
        Company company = new Company();
        company.setName(name);
        company.setEmail(email);
        company.setPassword(passwordEncoder.encode(password));
        company.setDescription(description != null ? description : "");
        company.setLocation(location != null ? location : "");
        return companyRepository.save(company);
    }

    public Optional<Company> findByEmail(String email) {
        return companyRepository.findByEmail(email);
    }

    public Company updateProfile(String email, String name, String description, String location) {
        Optional<Company> companyOpt = companyRepository.findByEmail(email);
        if (companyOpt.isPresent()) {
            Company company = companyOpt.get();
            company.setName(name);
            company.setDescription(description);
            company.setLocation(location);
            return companyRepository.save(company);
        } else {
            throw new RuntimeException("Company not found");
        }
    }

    public Company getCompanyProfile(String email) {
        return companyRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Company not found"));
    }

    public Optional<Company> findById(Long id) {
        return companyRepository.findById(id);
    }
}