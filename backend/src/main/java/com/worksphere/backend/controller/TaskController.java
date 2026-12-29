package com.worksphere.backend.controller;

import com.worksphere.backend.entity.Task;
import com.worksphere.backend.entity.TaskPriority;
import com.worksphere.backend.service.TaskService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    public record CreateTaskRequest(
            @NotBlank String title,
            TaskPriority priority,
            LocalDate dueDate) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task create(
            @PathVariable("projectId") Long projectId,
            @Valid @RequestBody CreateTaskRequest request) {

        return service.createTask(
                projectId,
                request.title(),
                request.priority(),
                request.dueDate()
        );
    }
    @DeleteMapping("/{taskId}")
@ResponseStatus(HttpStatus.NO_CONTENT)
public void delete(
        @PathVariable("projectId") Long projectId,
        @PathVariable("taskId") Long taskId) {

    service.deleteTask(projectId, taskId);
}

    @GetMapping
    public List<Task> getAll(
            @PathVariable("projectId") Long projectId) {

        return service.getTasksByProject(projectId);
    }
public record UpdateTaskRequest(
        @NotBlank String title,
        @jakarta.validation.constraints.NotNull TaskPriority priority,
        LocalDate dueDate) {
}
    @PatchMapping("/{taskId}/complete")
    public Task complete(
            @PathVariable("projectId") Long projectId,
            @PathVariable("taskId") Long taskId) {

        return service.completeTask(projectId, taskId);
    }
    @PutMapping("/{taskId}")
public Task update(
        @PathVariable("projectId") Long projectId,
        @PathVariable("taskId") Long taskId,
        @Valid @RequestBody UpdateTaskRequest request) {

    return service.updateTask(
            projectId,
            taskId,
            request.title(),
            request.priority(),
            request.dueDate()
    );
}
}