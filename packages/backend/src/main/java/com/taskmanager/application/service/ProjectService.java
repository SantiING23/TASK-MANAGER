package com.taskmanager.application.service;

import com.taskmanager.application.dto.request.CreateProjectRequest;
import com.taskmanager.domain.model.Company;
import com.taskmanager.domain.model.Project;
import com.taskmanager.domain.repository.CompanyRepository;
import com.taskmanager.domain.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {
    private final ProjectRepository projectRepository;
    private final CompanyRepository companyRepository;

    public Project createProject(CreateProjectRequest request) {
        Company company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Compañía no encontrada"));

        Project project = new Project();
        project.setName(request.getName());
        project.setDescription(request.getDescription());
        project.setKey(request.getKey());
        project.setCompany(company);
        
        return projectRepository.save(project);
    }

    public List<Project> getProjectsByCompany(Long companyId) {
        return projectRepository.findByCompanyId(companyId);
    }

    public void deleteProject(Long id) {
        projectRepository.deleteById(id);
    }
}
