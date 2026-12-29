package com.worksphere.backend.service;

import com.worksphere.backend.entity.Organization;
import com.worksphere.backend.entity.PlanType;
import com.worksphere.backend.entity.Project;
import com.worksphere.backend.repository.OrganizationRepository;
import com.worksphere.backend.repository.ProjectRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            OrganizationRepository organizationRepository) {
        this.projectRepository = projectRepository;
        this.organizationRepository = organizationRepository;
    }

    public Project createProject(Long organizationId, String name) {

        Organization organization = organizationRepository
                .findById(organizationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Organization not found"
                ));

        PlanType plan = organization.getPlanType();

        if (plan == null) {
            plan = PlanType.FREE;
        }

        long limit = switch (plan) {
            case FREE -> 3;
            case PRO -> 20;
            case ENTERPRISE -> Long.MAX_VALUE;
        };

        long projectCount =
                projectRepository.countByOrganizationId(organizationId);

        if (projectCount >= limit) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Project limit reached for " + plan + " plan"
            );
        }

        Project project = new Project(name, organization);

        return projectRepository.save(project);
    }

    public List<Project> getProjectsByOrganization(Long organizationId) {
        return projectRepository.findByOrganizationId(organizationId);
    }
}