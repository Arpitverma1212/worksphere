package com.worksphere.backend.controller;

import com.worksphere.backend.entity.Project;
import com.worksphere.backend.service.ProjectService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organizations/{organizationId}/projects")
public class ProjectController {

    private final ProjectService service;

    public ProjectController(ProjectService service) {
        this.service = service;
    }

    public record CreateProjectRequest(
            @NotBlank String name) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Project create(
            @PathVariable Long organizationId,
            @Valid @RequestBody CreateProjectRequest request) {

        return service.createProject(organizationId, request.name());
    }

    @GetMapping
    public List<Project> getAll(
            @PathVariable Long organizationId) {

        return service.getProjectsByOrganization(organizationId);
    }
}