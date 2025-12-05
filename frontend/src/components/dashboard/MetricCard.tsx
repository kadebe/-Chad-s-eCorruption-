import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  status?: "success" | "warning" | "danger";
}

export function MetricCard({ 
  title, 
  value, 
  change, 
  changeType, 
  icon: Icon,
  status 
}: MetricCardProps) {
  return (
    <Card className="bg-gradient-card shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={cn(
          "p-2 rounded-lg",
          status === "success" && "bg-success-light text-success",
          status === "warning" && "bg-warning-light text-warning",
          status === "danger" && "bg-danger-light text-danger",
          !status && "bg-primary-light text-primary"
        )}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        <div className="flex items-center mt-2">
          <Badge 
            variant={
              changeType === "positive" ? "default" : 
              changeType === "negative" ? "destructive" : 
              "secondary"
            }
            className="text-xs"
          >
            {change}
          </Badge>
          <span className="text-xs text-muted-foreground ml-2">vs last month</span>
        </div>
      </CardContent>
    </Card>
  );
}