package com.worksphere.backend.controller;

import com.worksphere.backend.service.DashboardService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/organizations/{organizationId}/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping
    public DashboardService.DashboardStats getStats(
            @PathVariable("organizationId") Long organizationId) {
        return service.getStats(organizationId);
    }
}