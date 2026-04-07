package com.admin.dto;

import lombok.Data;
import java.util.List;

@Data
public class DashboardDTO {
    
    @Data
    public static class Stats {
        private long userCount;
        private long roleCount;
        private long announcementCount;
        private long todayLoginCount;
        private double userGrowthRate;
        private double announcementGrowthRate;
    }

    @Data
    public static class TrendItem {
        private String date;
        private long loginCount;
        private long registerCount;
    }

    @Data
    public static class TrendData {
        private List<TrendItem> items;
        private List<String> dates;
        private List<Long> loginCounts;
        private List<Long> registerCounts;
    }
}
