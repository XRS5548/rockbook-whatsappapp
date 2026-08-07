// components/whatsapp/AutoRefreshToggle.tsx
import { RefreshCw, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface AutoRefreshToggleProps {
    isEnabled: boolean;
    isRefreshing: boolean;
    onToggle: () => void;
    onManualRefresh?: () => void;
    interval?: number;
}

export const AutoRefreshToggle = ({
    isEnabled,
    isRefreshing,
    onToggle,
    onManualRefresh,
    interval = 5
}: AutoRefreshToggleProps) => {
    return (
        <TooltipProvider>
            <div className="flex items-center gap-1">
                <Tooltip>
                    <TooltipTrigger >
                        <Button
                            variant={isEnabled ? "default" : "outline"}
                            size="sm"
                            onClick={onToggle}
                            className="relative min-w-[100px]"
                        >
                            {isRefreshing ? (
                                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                            ) : isEnabled ? (
                                <Play className="h-4 w-4 mr-2" />
                            ) : (
                                <Pause className="h-4 w-4 mr-2" />
                            )}
                            <span className="text-xs">
                                {isEnabled ? `Auto ${interval}s` : "Paused"}
                            </span>
                            {isEnabled && (
                                <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-green-500 rounded-full animate-pulse" />
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        {isEnabled 
                            ? `Auto-refresh every ${interval} seconds. Click to pause.` 
                            : "Auto-refresh paused. Click to resume."}
                    </TooltipContent>
                </Tooltip>
                
                {onManualRefresh && (
                    <Tooltip>
                        <TooltipTrigger >
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onManualRefresh}
                                disabled={isRefreshing}
                                className="px-2"
                            >
                                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            Manual refresh
                        </TooltipContent>
                    </Tooltip>
                )}
            </div>
        </TooltipProvider>
    );
};