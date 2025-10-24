package com.jobs_platform.dto;

public class CompanyLoginRequest {
    private String email;
    private String password;

    public CompanyLoginRequest() {}

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}

