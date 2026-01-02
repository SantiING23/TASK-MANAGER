package com.taskmanager.domain.repository;

import com.taskmanager.domain.model.Project;
import com.taskmanager.domain.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    
    @Query("SELECT MAX(t.taskId) FROM Task t WHERE t.project = :project")
    Optional<String> findMaxTaskIdByProject(@Param("project") Project project);
    List<Task> findByProjectId(Long projectId);
    List<Task> findByAssignedUserId(Long userId);
    List<Task> findByProjectIdAndAssignedUserId(Long projectId, Long userId);
    long countByProject(Project project);
    
    @Query("SELECT t FROM Task t WHERE t.dueDate IS NOT NULL " +
           "AND t.dueDate <= :threshold " +
           "AND t.dueDate > :now " +
           "AND t.status != com.taskmanager.domain.enums.TaskStatus.DONE " +
           "AND t.priority != com.taskmanager.domain.enums.TaskPriority.ALTA")
    List<Task> findTasksNeedingPriorityUpdate(@Param("now") LocalDateTime now, 
                                              @Param("threshold") LocalDateTime threshold);
}