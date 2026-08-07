// hooks/useAutoRefresh.ts
import { useState, useEffect, useRef, useCallback } from 'react';

interface UseAutoRefreshOptions {
    interval?: number;
    enabled?: boolean;
    onRefresh: () => Promise<void>;
}

export function useAutoRefresh({ 
    interval = 5000, 
    enabled = true, 
    onRefresh 
}: UseAutoRefreshOptions) {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isEnabled, setIsEnabled] = useState(enabled);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const isMounted = useRef(true);
    const isRefreshingRef = useRef(false);

    const refresh = useCallback(async () => {
        // Prevent multiple simultaneous refreshes
        if (isRefreshingRef.current || !isMounted.current) return;
        
        isRefreshingRef.current = true;
        setIsRefreshing(true);
        
        try {
            console.log('Auto-refresh triggered...');
            await onRefresh();
            console.log('Auto-refresh completed');
        } catch (error) {
            console.error('Auto-refresh failed:', error);
        } finally {
            isRefreshingRef.current = false;
            setIsRefreshing(false);
        }
    }, [onRefresh]);

    // Start/Stop refresh based on enabled state
    useEffect(() => {
        // Clear any existing interval
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        if (isEnabled && isMounted.current) {
            console.log(`Auto-refresh started (${interval}ms interval)`);
            
            // Start new interval
            intervalRef.current = setInterval(() => {
                refresh();
            }, interval);
            
            // Immediate first refresh (optional - comment out if you don't want immediate refresh)
            // refresh();
        } else {
            console.log('Auto-refresh stopped');
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isEnabled, interval, refresh]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            isMounted.current = false;
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, []);

    const toggle = useCallback(() => {
        setIsEnabled(prev => {
            const newState = !prev;
            console.log(`Auto-refresh toggled to: ${newState ? 'ON' : 'OFF'}`);
            return newState;
        });
    }, []);

    const start = useCallback(() => {
        setIsEnabled(true);
    }, []);

    const stop = useCallback(() => {
        setIsEnabled(false);
    }, []);

    const manualRefresh = useCallback(async () => {
        await refresh();
    }, [refresh]);

    return {
        isEnabled,
        isRefreshing,
        toggle,
        start,
        stop,
        refresh: manualRefresh
    };
}