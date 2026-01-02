package com.taskmanager.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateProjectRequest {
    @NotBlank
    private String name;
    private String description;
    @NotBlank
    private String key; 
    private Long companyId;
}
