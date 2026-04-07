package com.admin.controller;

import com.admin.common.Result;
import com.admin.dto.DashboardDTO;
import com.admin.entity.Announcement;
import com.admin.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public Result<DashboardDTO.Stats> getStats() {
        return Result.success(dashboardService.getStats());
    }

    @GetMapping("/trends")
    public Result<DashboardDTO.TrendData> getTrends(@RequestParam(defaultValue = "7") int days) {
        return Result.success(dashboardService.getTrends(days));
    }

    @GetMapping("/announcements")
    public Result<List<Announcement>> getLatestAnnouncements() {
        return Result.success(dashboardService.getLatestAnnouncements());
    }
}
