package com.taskmanager.web.controller;

import com.taskmanager.application.dto.request.CreateCompanyRequest;
import com.taskmanager.application.dto.request.CreateProjectRequest;
import com.taskmanager.application.dto.request.CreateTaskRequest;
import com.taskmanager.application.dto.response.TaskResponse;
import com.taskmanager.application.service.CompanyService;
import com.taskmanager.application.service.ProjectService;
import com.taskmanager.application.service.TaskService;
import com.taskmanager.domain.model.Company;
import com.taskmanager.domain.model.Project;
import com.taskmanager.domain.enums.TaskStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
@Slf4j
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class AppController {

    private final CompanyService companyService;
    private final ProjectService projectService;
    private final TaskService taskService;
    private final com.taskmanager.application.service.UserService userService;
    private final com.taskmanager.application.service.JoinRequestService joinRequestService;

    // --- Company ---
    @PostMapping("/companies")
    public ResponseEntity<Company> createCompany(@jakarta.validation.Valid @RequestBody CreateCompanyRequest request) {
        return ResponseEntity.ok(companyService.createCompany(request));
    }

    @PostMapping("/companies/join-request")
    public ResponseEntity<?> createJoinRequest(@RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        String secretCode = request.get("secretCode").toString();
        return ResponseEntity.ok(joinRequestService.createRequest(userId, secretCode));
    }

    @GetMapping("/companies/{companyId}/join-requests")
    public ResponseEntity<?> getPendingRequests(@PathVariable Long companyId) {
        return ResponseEntity.ok(joinRequestService.getPendingRequests(companyId));
    }

    @PostMapping("/companies/join-requests/{requestId}/approve")
    public ResponseEntity<?> approveRequest(@PathVariable Long requestId) {
        joinRequestService.approveRequest(requestId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/companies/join-requests/{requestId}/reject")
    public ResponseEntity<?> rejectRequest(@PathVariable Long requestId) {
        joinRequestService.rejectRequest(requestId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/companies/code/{secretCode}")
    public ResponseEntity<Company> getCompanyByCode(@PathVariable String secretCode) {
        return ResponseEntity.ok(companyService.getBySecretCode(secretCode));
    }

    @GetMapping("/companies/{id}")
    public ResponseEntity<Company> getCompanyById(@PathVariable Long id) {
        return ResponseEntity.ok(companyService.getById(id));
    }

    // --- Projects ---
    @PostMapping("/projects")
    public ResponseEntity<Project> createProject(@jakarta.validation.Valid @RequestBody CreateProjectRequest request) {
        return ResponseEntity.ok(projectService.createProject(request));
    }

    @GetMapping("/companies/{companyId}/projects")
    public ResponseEntity<List<Project>> getProjectsByCompany(@PathVariable Long companyId) {
        return ResponseEntity.ok(projectService.getProjectsByCompany(companyId));
    }

    // --- Tasks ---
    @PostMapping("/tasks")
    public ResponseEntity<TaskResponse> createTask(@Valid @RequestBody CreateTaskRequest request) {//recibimos un json lo validamos, luego lo convertimos en un objet request
        TaskResponse response = taskService.createTask(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Obtener tareas por proyecto (con filtros opcionales)
    @GetMapping("/tasks")
    public ResponseEntity<List<TaskResponse>> getTasks(
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) Long assignedUserId
    ) {
        List<TaskResponse> tasks = taskService.getTasksByFilters(projectId, assignedUserId);
        return ResponseEntity.ok(tasks);
    }

    // Obtener tareas de un proyecto específico (endpoint alternativo)
    @GetMapping("/projects/{projectId}/tasks")
    public ResponseEntity<List<TaskResponse>> getTasksByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(taskService.getTasksByProject(projectId));
    }

    // Obtener una tarea por ID
    @GetMapping("/tasks/{id}")
    public ResponseEntity<TaskResponse> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    // Actualizar status de tarea (drag and drop)
    @PatchMapping("/tasks/{taskId}/status")
    public ResponseEntity<TaskResponse> updateTaskStatus(
            @PathVariable Long taskId, 
            @RequestBody Map<String, String> statusMap
    ) {
        String statusStr = statusMap.get("status");
        TaskStatus status = TaskStatus.valueOf(statusStr);
        TaskResponse response = taskService.updateStatus(taskId, status);
        
        return ResponseEntity.ok(response);
    }

    // Actualizar tarea completa
    @PutMapping("/tasks/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody CreateTaskRequest request
    ) {
        TaskResponse response = taskService.updateTask(id, request);
        return ResponseEntity.ok(response);
    }

    // Eliminar tarea
    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    // --- Users/Members ---
    @GetMapping("/companies/{companyId}/members")
    public ResponseEntity<List<com.taskmanager.application.dto.response.UserResponse>> getMembers(@PathVariable Long companyId) {
        return ResponseEntity.ok(userService.getMembersByCompany(companyId));
    }

    @DeleteMapping("/companies/{companyId}/members/{userId}")
    public ResponseEntity<Void> removeMember(@PathVariable Long companyId, @PathVariable Long userId) {
        userService.removeMember(userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
}
