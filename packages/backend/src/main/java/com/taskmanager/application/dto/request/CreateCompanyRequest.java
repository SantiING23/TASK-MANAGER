package com.taskmanager.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateCompanyRequest {
    @NotBlank
    private String name;
    private String description;
    private Integer employeeCount;
    private String location;
    private Long creatorId;
}
