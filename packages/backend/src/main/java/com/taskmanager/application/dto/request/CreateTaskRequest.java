package com.taskmanager.application.dto.request;

import com.taskmanager.domain.enums.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CreateTaskRequest {
    @NotBlank(message = "El título es obligatorio")
    private String title;
    
    private String description;
    
    @NotNull(message = "El proyecto es obligatorio")
    private Long projectId;
    
    private Long assignedUserId;
    
    private TaskPriority priority; // BAJA, MEDIA, ALTA
    
    private LocalDateTime dueDate;
}