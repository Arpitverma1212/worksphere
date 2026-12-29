package com.worksphere.backend.service;

import com.worksphere.backend.repository.ProjectRepository;
import com.worksphere.backend.repository.TaskRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final ProjectRepository projects;
    private final TaskRepository tasks;

    public DashboardService(ProjectRepository projects, TaskRepository tasks) {
        this.projects = projects;
        this.tasks = tasks;
    }

    public record DashboardStats(
            long totalProjects,
            long totalTasks,
            long completedTasks) {
    }

    public DashboardStats getStats(Long organizationId) {
        return new DashboardStats(
                projects.countByOrganizationId(organizationId),
                tasks.countByProject_Organization_Id(organizationId),
                tasks.countByProject_Organization_IdAndCompletedTrue(organizationId)
        );
    }
}