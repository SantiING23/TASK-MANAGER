package com.taskmanager.application.service;

import com.taskmanager.application.dto.request.CreateCompanyRequest;
import com.taskmanager.domain.model.Company;
import com.taskmanager.domain.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CompanyService {
    private final CompanyRepository companyRepository;
    private final com.taskmanager.domain.repository.UserRepository userRepository;

    public Company createCompany(CreateCompanyRequest request) {
        Company company = new Company();
        company.setName(request.getName());
        company.setDescription(request.getDescription());
        company.setEmployeeCount(request.getEmployeeCount());
        company.setLocation(request.getLocation());
        Company savedCompany = companyRepository.save(company);

        if (request.getCreatorId() != null) {
            userRepository.findById(request.getCreatorId()).ifPresent(user -> {
                user.setCompany(savedCompany);
                user.setRole("ADMIN");
                userRepository.save(user);
            });
        }

        return savedCompany;
    }

    public Company getBySecretCode(String secretCode) {
        return companyRepository.findBySecretCode(secretCode)
                .orElseThrow(() -> new RuntimeException("Compañía no encontrada con el código proporcionado"));
    }

    public Company getById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compañía no encontrada con el ID: " + id));
    }
}
