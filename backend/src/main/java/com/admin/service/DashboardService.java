package com.admin.service;

import com.admin.dto.DashboardDTO;
import com.admin.entity.Announcement;
import com.admin.mapper.AnnouncementMapper;
import com.admin.mapper.OperationLogMapper;
import com.admin.mapper.RoleMapper;
import com.admin.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserMapper userMapper;
    private final RoleMapper roleMapper;
    private final AnnouncementMapper announcementMapper;
    private final OperationLogMapper operationLogMapper;

    public DashboardDTO.Stats getStats() {
        DashboardDTO.Stats stats = new DashboardDTO.Stats();
        
        // 并行执行多个数据库查询
        CompletableFuture<Long> userCountFuture = CompletableFuture.supplyAsync(userMapper::countAll);
        CompletableFuture<Long> roleCountFuture = CompletableFuture.supplyAsync(roleMapper::countAll);
        CompletableFuture<Long> announcementCountFuture = CompletableFuture.supplyAsync(announcementMapper::countAll);
        CompletableFuture<Long> todayLoginCountFuture = CompletableFuture.supplyAsync(operationLogMapper::countTodayLogin);
        
        // 等待所有查询完成
        CompletableFuture.allOf(userCountFuture, roleCountFuture, announcementCountFuture, todayLoginCountFuture).join();
        
        stats.setUserCount(userCountFuture.join());
        stats.setRoleCount(roleCountFuture.join());
        stats.setAnnouncementCount(announcementCountFuture.join());
        stats.setTodayLoginCount(todayLoginCountFuture.join());
        
        // 计算增长率（与上周同期对比）
        LocalDate today = LocalDate.now();
        LocalDate lastWeek = today.minusDays(7);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        
        String todayEnd = today.format(formatter) + " 23:59:59";
        String lastWeekStart = lastWeek.format(formatter) + " 00:00:00";
        String prevWeekStart = lastWeek.minusDays(7).format(formatter) + " 00:00:00";
        String prevWeekEnd = lastWeek.format(formatter) + " 23:59:59";
        
        // 并行查询增长率数据
        CompletableFuture<Long> thisWeekUsersFuture = CompletableFuture.supplyAsync(() -> 
            userMapper.countByDateRange(lastWeekStart, todayEnd));
        CompletableFuture<Long> lastWeekUsersFuture = CompletableFuture.supplyAsync(() -> 
            userMapper.countByDateRange(prevWeekStart, prevWeekEnd));
        CompletableFuture<Long> thisWeekAnnouncementsFuture = CompletableFuture.supplyAsync(() -> 
            announcementMapper.countByDateRange(lastWeekStart, todayEnd));
        CompletableFuture<Long> lastWeekAnnouncementsFuture = CompletableFuture.supplyAsync(() -> 
            announcementMapper.countByDateRange(prevWeekStart, prevWeekEnd));
        
        CompletableFuture.allOf(thisWeekUsersFuture, lastWeekUsersFuture, 
            thisWeekAnnouncementsFuture, lastWeekAnnouncementsFuture).join();
        
        stats.setUserGrowthRate(calculateGrowthRate(thisWeekUsersFuture.join(), lastWeekUsersFuture.join()));
        stats.setAnnouncementGrowthRate(calculateGrowthRate(thisWeekAnnouncementsFuture.join(), lastWeekAnnouncementsFuture.join()));
        
        return stats;
    }

    public DashboardDTO.TrendData getTrends(int days) {
        DashboardDTO.TrendData trendData = new DashboardDTO.TrendData();
        List<DashboardDTO.TrendItem> items = new ArrayList<>();
        List<String> dates = new ArrayList<>();
        List<Long> loginCounts = new ArrayList<>();
        List<Long> registerCounts = new ArrayList<>();
        
        LocalDate today = LocalDate.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM-dd");
        DateTimeFormatter fullFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        
        for (int i = days - 1; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            String dateStr = date.format(formatter);
            String fullDateStr = date.format(fullFormatter);
            
            dates.add(dateStr);
            
            // 模拟数据（实际应从日志表统计）
            long loginCount = (long) (Math.random() * 50 + 10);
            long registerCount = (long) (Math.random() * 10 + 1);
            
            loginCounts.add(loginCount);
            registerCounts.add(registerCount);
            
            DashboardDTO.TrendItem item = new DashboardDTO.TrendItem();
            item.setDate(dateStr);
            item.setLoginCount(loginCount);
            item.setRegisterCount(registerCount);
            items.add(item);
        }
        
        trendData.setItems(items);
        trendData.setDates(dates);
        trendData.setLoginCounts(loginCounts);
        trendData.setRegisterCounts(registerCounts);
        
        return trendData;
    }

    public List<Announcement> getLatestAnnouncements() {
        return announcementMapper.selectLatest(5);
    }

    private double calculateGrowthRate(long current, long previous) {
        if (previous == 0) {
            return current > 0 ? 100.0 : 0.0;
        }
        return Math.round((double) (current - previous) / previous * 100 * 100) / 100.0;
    }
}
