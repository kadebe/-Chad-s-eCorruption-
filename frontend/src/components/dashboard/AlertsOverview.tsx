import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Eye, Clock, DollarSign } from "lucide-react";

const alerts = [
  {
    id: 1,
    type: "high",
    title: "Duplicate Payment Detected",
    description: "Payment of 2.5M CFA to Contractor ABC found twice",
    time: "2 hours ago",
    amount: "2,500,000 CFA"
  },
  {
    id: 2,
    type: "medium",
    title: "Over-invoicing Suspected",
    description: "Medical supplies procurement 45% above market rate",
    time: "4 hours ago",
    amount: "850,000 CFA"
  },
  {
    id: 3,
    type: "low",
    title: "Missing Documentation",
    description: "Invoice verification pending for Road Construction",
    time: "1 day ago",
    amount: "1,200,000 CFA"
  }
];

export function AlertsOverview() {
  return (
    <Card className="bg-gradient-card shadow-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold flex items-center">
          <AlertTriangle className="mr-2 h-5 w-5 text-warning" />
          Recent Alerts
        </CardTitle>
        <Button variant="ghost" size="sm">
          View All
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {alerts.map((alert) => (
          <div key={alert.id} className="border-l-4 border-l-warning pl-4 py-2 hover:bg-muted/50 transition-colors">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={
                      alert.type === "high" ? "destructive" :
                      alert.type === "medium" ? "default" :
                      "secondary"
                    }
                    className="text-xs"
                  >
                    {alert.type.toUpperCase()}
                  </Badge>
                  <h4 className="font-medium text-sm">{alert.title}</h4>
                </div>
                <p className="text-sm text-muted-foreground">{alert.description}</p>
                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                  <span className="flex items-center">
                    <Clock className="mr-1 h-3 w-3" />
                    {alert.time}
                  </span>
                  <span className="flex items-center">
                    <DollarSign className="mr-1 h-3 w-3" />
                    {alert.amount}
                  </span>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}