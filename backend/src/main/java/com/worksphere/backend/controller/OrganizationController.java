package com.worksphere.backend.controller;

import com.worksphere.backend.entity.Organization;
import com.worksphere.backend.service.OrganizationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.worksphere.backend.entity.PlanType;
import jakarta.validation.constraints.NotNull;
import java.util.List;

@RestController
@RequestMapping("/api/organizations")
public class OrganizationController {

    private final OrganizationService service;

    public OrganizationController(OrganizationService service) {
        this.service = service;
    }

    public record CreateOrganizationRequest(
            @NotBlank String name) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Organization create(
            @Valid @RequestBody CreateOrganizationRequest request) {
        return service.createOrganization(request.name());
    }

    @GetMapping
    public List<Organization> getAll() {
        return service.getAllOrganizations();
    }
    public record UpgradePlanRequest(
        @NotNull PlanType planType) {
}

@PatchMapping("/{organizationId}/plan")
public Organization upgradePlan(
        @PathVariable("organizationId") Long organizationId,
        @Valid @RequestBody UpgradePlanRequest request) {

    return service.upgradePlan(
            organizationId,
            request.planType()
    );
}
}
