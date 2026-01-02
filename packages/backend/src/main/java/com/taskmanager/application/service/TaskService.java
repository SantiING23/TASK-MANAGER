package com.taskmanager.application.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.taskmanager.application.dto.request.CreateTaskRequest;
import com.taskmanager.application.dto.response.TaskResponse;
import com.taskmanager.domain.enums.NotificationType;
import com.taskmanager.domain.enums.TaskPriority;
import com.taskmanager.domain.enums.TaskStatus;
import com.taskmanager.domain.model.Project;
import com.taskmanager.domain.model.Task;
import com.taskmanager.domain.model.User;
import com.taskmanager.domain.repository.ProjectRepository;
import com.taskmanager.domain.repository.TaskRepository;
import com.taskmanager.domain.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class TaskService {
    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public TaskResponse createTask(CreateTaskRequest request) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new RuntimeException("Proyecto no encontrado"));

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setProject(project);
        task.setStatus(TaskStatus.PENDING); // Default status
        task.setPriority(request.getPriority() != null ? request.getPriority() : TaskPriority.MEDIA);
        task.setDueDate(request.getDueDate());

        // toca buscar  siempre el ID más alto existente para asegurar que el contador no choque.
        taskRepository.findMaxTaskIdByProject(project).ifPresent(maxId -> {
            try {
                String[] parts = maxId.split("-");
                if (parts.length > 1) {
                    long maxNum = Long.parseLong(parts[parts.length - 1]);
                    if (project.getTaskCounter() < maxNum) {
                        project.setTaskCounter(maxNum);
                    }
                }
            } catch (Exception e) {
                log.error("Error al sincronizar contador para el proyecto {}: {}", project.getId(), e.getMessage());
            }
        });

        // Incrementar el contador de tareas del proyecto
        project.setTaskCounter(project.getTaskCounter() + 1);
        projectRepository.save(project);

        // Generar taskId usando el contador del proyecto (punto d epeticion)
        String taskId = String.format("%s-%03d", project.getKey(), project.getTaskCounter());
        task.setTaskId(taskId);

        // Asignar usuario si viene
        if (request.getAssignedUserId() != null) {
            User user = userRepository.findById(request.getAssignedUserId())
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            task.setAssignedUser(user);
            
            // Send Notification
            notificationService.createNotification(
                user,
                "Nueva tarea asignada",
                "Se te ha asignado la tarea: " + task.getTitle() + " en el proyecto " + project.getName(),
                NotificationType.TASK_ASSIGNED,
                task.getId()
            );
        }

        Task savedTask = taskRepository.save(task);
        
        // Verificar si la prioridad debe actualizarse automáticamente
        checkAndUpdateTaskPriority(savedTask);
        
        log.info("Task created: {} - {}", savedTask.getTaskId(), savedTask.getTitle());

        return mapToResponse(savedTask);
    }

    public TaskResponse getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tarea no encontrada"));
        return mapToResponse(task);
    }

    public List<TaskResponse> getTasksByProject(Long projectId) {
        List<Task> tasks = taskRepository.findByProjectId(projectId);
        return tasks.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TaskResponse> getTasksByFilters(Long projectId, Long assignedUserId) {
        if (projectId != null && assignedUserId != null) {
            return taskRepository.findByProjectIdAndAssignedUserId(projectId, assignedUserId)
                    .stream().map(this::mapToResponse).collect(Collectors.toList());
        } else if (projectId != null) {
            return getTasksByProject(projectId);
        } else if (assignedUserId != null) {
            return taskRepository.findByAssignedUserId(assignedUserId)
                    .stream().map(this::mapToResponse).collect(Collectors.toList());
        }
        return taskRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskResponse updateTask(Long id, CreateTaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tarea no encontrada"));

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());

        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }

        task.setDueDate(request.getDueDate());

        if (request.getAssignedUserId() != null) {
            User user = userRepository.findById(request.getAssignedUserId())
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

            if (task.getAssignedUser() == null || !task.getAssignedUser().getId().equals(user.getId())) {
                notificationService.createNotification(
                    user,
                    "Tarea re-asignada",
                    "Se te ha asignado la tarea: " + task.getTitle(),
                    NotificationType.TASK_ASSIGNED,
                    task.getId()
                );
            }
            task.setAssignedUser(user);
        }

        if (request.getProjectId() != null && !request.getProjectId().equals(task.getProject().getId())) {
            Project newProject = projectRepository.findById(request.getProjectId())
                    .orElseThrow(() -> new RuntimeException("Nuevo proyecto no encontrado"));
            task.setProject(newProject);
        }

        Task updatedTask = taskRepository.save(task);
        

        checkAndUpdateTaskPriority(updatedTask);
        
        return mapToResponse(updatedTask);
    }

    @Transactional
    public TaskResponse updateStatus(Long taskId, TaskStatus status) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Tarea no encontrada"));

        task.setStatus(status);
        Task updatedTask = taskRepository.save(task);

        log.info("Task {} estado acutalizado: {}", taskId, status);
        return mapToResponse(updatedTask);
    }

    @Transactional
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new RuntimeException("Tarea no encontrada");
        }
        taskRepository.deleteById(id);
        log.info("TArea eliminada {}", id);
    }


    @Scheduled(fixedRate = 3600000)
    @Transactional
    public void updatePriorityForUpcomingTasks() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime threshold = now.plusHours(24);
        
        List<Task> tasksToUpdate = taskRepository.findTasksNeedingPriorityUpdate(now, threshold);
        
        if (!tasksToUpdate.isEmpty()) {
            int updatedCount = 0;
            for (Task task : tasksToUpdate) {
                task.setPriority(TaskPriority.ALTA);
                taskRepository.save(task);
                updatedCount++;

                log.info("Prioridad actualizada a ALTA para la tarea {} - {} (vencimiento: {})",
                    task.getTaskId(), task.getTitle(), task.getDueDate());
                
                // Notificar al usuario asignado si existe
                if (task.getAssignedUser() != null) {
                    notificationService.createNotification(
                        task.getAssignedUser(),
                        "Prioridad actualizada",
                        "La tarea '" + task.getTitle() + "' ha sido actualizada a prioridad ALTA " +
                        "porque vence en menos de 24 horas.",
                        NotificationType.TASK_ASSIGNED,
                        task.getId()
                    );
                }
            }
            log.info("Se actualizaron {} tareas con prioridad ALTA automáticamente", updatedCount);
        }
    }

    @Transactional
    public void checkAndUpdateTaskPriority(Task task) {
        if (task.getDueDate() != null && 
            task.getStatus() != TaskStatus.DONE && 
            task.getPriority() != TaskPriority.ALTA) {
            
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime threshold = now.plusHours(24);
            
            // Verificar si la fecha de vencimiento está dentro de las próximas 24 horas
            if (task.getDueDate().isAfter(now) && !task.getDueDate().isAfter(threshold)) {
                task.setPriority(TaskPriority.ALTA);
                taskRepository.save(task);
                log.info("Prioridad actualizada a ALTA para la tarea {} - {} (vencimiento: {})",
                    task.getTaskId(), task.getTitle(), task.getDueDate());
            }
        }
    }

    private String generateTaskId(Project project) {
        String prefix = project.getKey(); // ej: "PROY"
        long count = taskRepository.countByProject(project) + 1;
        return String.format("%s-%03d", prefix, count);
    }

    private TaskResponse mapToResponse(Task task) {
        TaskResponse response = new TaskResponse();
        response.setId(task.getId());
        response.setTaskId(task.getTaskId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setPriority(task.getPriority());
        response.setStatus(task.getStatus());
        response.setDueDate(task.getDueDate());
        response.setProjectId(task.getProject().getId());
        response.setProjectName(task.getProject().getName());

        if (task.getAssignedUser() != null) {
            response.setAssignedUserId(task.getAssignedUser().getId());
            response.setAssignedUserName(task.getAssignedUser().getName());
        }

        response.setCreatedAt(task.getCreatedAt());
        response.setUpdatedAt(task.getUpdatedAt());

        return response;
    }
}