package com.worksphere.backend.repository;

import com.worksphere.backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
java.util.Optional<Task> findByIdAndProjectId(Long id, Long projectId);
long countByProject_Organization_Id(Long organizationId);

long countByProject_Organization_IdAndCompletedTrue(Long organizationId);
    List<Task> findByProjectId(Long projectId);

}