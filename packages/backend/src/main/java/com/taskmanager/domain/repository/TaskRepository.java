package com.taskmanager.domain.repository;

import com.taskmanager.domain.model.Project;
import com.taskmanager.domain.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    
    @Query("SELECT MAX(t.taskId) FROM Task t WHERE t.project = :project")
    Optional<String> findMaxTaskIdByProject(@Param("project") Project project);
    
    // Métodos que ya tienes (si no los tienes, agrégalos)
    List<Task> findByProjectId(Long projectId);
    
    // AGREGAR ESTOS MÉTODOS NUEVOS:
    List<Task> findByAssignedUserId(Long userId);
    List<Task> findByProjectIdAndAssignedUserId(Long projectId, Long userId);
    long countByProject(Project project);
}