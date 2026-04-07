package com.admin.security;

import lombok.RequiredArgsConstructor;
import org.redisson.api.RBucket;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class TokenCacheService {

    private final RedissonClient redissonClient;
    
    private static final String TOKEN_PREFIX = "token:";
    private static final String PERMISSION_PREFIX = "permission:";
    private static final long TOKEN_EXPIRE_HOURS = 24;

    public void cacheToken(Long userId, String token) {
        RBucket<String> bucket = redissonClient.getBucket(TOKEN_PREFIX + userId);
        bucket.set(token, TOKEN_EXPIRE_HOURS, TimeUnit.HOURS);
    }

    public String getToken(Long userId) {
        RBucket<String> bucket = redissonClient.getBucket(TOKEN_PREFIX + userId);
        return bucket.get();
    }

    public void removeToken(Long userId) {
        redissonClient.getBucket(TOKEN_PREFIX + userId).delete();
    }

    public void cachePermissions(Long userId, List<String> permissions) {
        RBucket<List<String>> bucket = redissonClient.getBucket(PERMISSION_PREFIX + userId);
        bucket.set(permissions, TOKEN_EXPIRE_HOURS, TimeUnit.HOURS);
    }

    @SuppressWarnings("unchecked")
    public List<String> getPermissions(Long userId) {
        RBucket<List<String>> bucket = redissonClient.getBucket(PERMISSION_PREFIX + userId);
        List<String> permissions = bucket.get();
        return permissions != null ? permissions : new ArrayList<>();
    }

    public void removePermissions(Long userId) {
        redissonClient.getBucket(PERMISSION_PREFIX + userId).delete();
    }

    public void clearUserCache(Long userId) {
        removeToken(userId);
        removePermissions(userId);
    }
}
