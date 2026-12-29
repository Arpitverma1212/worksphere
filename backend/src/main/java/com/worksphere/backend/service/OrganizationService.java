package com.worksphere.backend.service;

import com.worksphere.backend.entity.Organization;
import com.worksphere.backend.entity.PlanType;
import com.worksphere.backend.repository.OrganizationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class OrganizationService {

    private final OrganizationRepository repository;

    public OrganizationService(OrganizationRepository repository) {
        this.repository = repository;
    }

    public Organization createOrganization(String name) {
        return repository.save(new Organization(name));
    }

    public List<Organization> getAllOrganizations() {
        return repository.findAll();
    }

    public Organization upgradePlan(Long id, PlanType plan) {

        Organization org = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Organization not found"
                ));

        PlanType current = org.getPlanType();

        if (current != null && plan.ordinal() < current.ordinal()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Downgrades are not supported yet"
            );
        }

        org.setPlanType(plan);

        return repository.save(org);
    }
}