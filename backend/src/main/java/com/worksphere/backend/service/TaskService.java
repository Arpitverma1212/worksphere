package com.worksphere.backend.service;

import com.worksphere.backend.entity.Project;
import com.worksphere.backend.entity.Task;
import com.worksphere.backend.entity.TaskPriority;
import com.worksphere.backend.repository.ProjectRepository;
import com.worksphere.backend.repository.TaskRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    public TaskService(
            TaskRepository taskRepository,
            ProjectRepository projectRepository) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
    }
    public void deleteTask(Long projectId, Long taskId) {
    Task task = taskRepository
            .findByIdAndProjectId(taskId, projectId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Task not found"));

    taskRepository.delete(task);
}

    public Task createTask(
            Long projectId,
            String title,
            TaskPriority priority,
            LocalDate dueDate) {

        Project project = projectRepository
                .findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Project not found"));

        Task task = new Task(title, project);

        task.setPriority(
                priority != null ? priority : TaskPriority.MEDIUM
        );

        task.setDueDate(dueDate);

        return taskRepository.save(task);
    }

    public List<Task> getTasksByProject(Long projectId) {
        return taskRepository.findByProjectId(projectId);
    }

    public Task completeTask(Long projectId, Long taskId) {
        Task task = taskRepository
                .findByIdAndProjectId(taskId, projectId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"));

        task.setCompleted(true);

        return taskRepository.save(task);

    }
public Task updateTask(
        Long projectId,
        Long taskId,
        String title,
        TaskPriority priority,
        LocalDate dueDate) {

    Task task = taskRepository
            .findByIdAndProjectId(taskId, projectId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Task not found"));

    task.setTitle(title);
    task.setPriority(priority);
    task.setDueDate(dueDate);

    return taskRepository.save(task);
}
}
