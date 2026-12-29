package com.worksphere.backend.repository;

import com.worksphere.backend.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
   
    long countByOrganizationId(Long organizationId);

    List<Project> findByOrganizationId(Long organizationId);

}