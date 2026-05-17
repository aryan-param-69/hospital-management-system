import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  Users,
  Calendar,
  IndianRupee,
  Bed,
  Activity,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: kpis, isLoading } = trpc.dashboard.getKPIs.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.name || "Administrator"}
        </h1>
        <p className="text-muted-foreground">
          Here's what's happening in your hospital today
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Patients */}
        <Card className="card-elevated hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                total patients
              </CardTitle>
              <Users className="w-4 h-4 text-[hsl(var(--medical-blue))]" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {kpis?.totalPatients || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Active patient records
            </p>
          </CardContent>
        </Card>

        {/* Today's Appointments */}
        <Card className="card-elevated hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                today's appointments
              </CardTitle>
              <Calendar className="w-4 h-4 text-[hsl(var(--medical-info))]" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {kpis?.todayAppointments || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Scheduled for today
            </p>
          </CardContent>
        </Card>

        {/* Revenue Summary */}
        <Card className="card-elevated hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                revenue summary
              </CardTitle>
              <IndianRupee className="w-4 h-4 text-[hsl(var(--medical-success))]" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              ₹{(kpis?.revenueSummary?.total || 0).toFixed(2)}
            </div>
            <div className="flex gap-2 mt-2 text-xs">
              <span className="text-[hsl(var(--medical-success))]">
                Paid: ₹{(kpis?.revenueSummary?.paid || 0).toFixed(0)}
              </span>
              <span className="text-[hsl(var(--medical-warning))]">
                Pending: ₹{(kpis?.revenueSummary?.pending || 0).toFixed(0)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Bed Occupancy */}
        <Card className="card-elevated hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                bed occupancy
              </CardTitle>
              <Bed className="w-4 h-4 text-[hsl(var(--medical-blue-light))]" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {kpis?.bedOccupancy?.percentage || 0}%
            </div>
            <div className="w-full bg-muted rounded-full h-2 mt-2">
              <div
                className="bg-[hsl(var(--medical-blue))] h-2 rounded-full transition-all"
                style={{
                  width: `${kpis?.bedOccupancy?.percentage || 0}%`,
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {kpis?.bedOccupancy?.occupied}/{kpis?.bedOccupancy?.total} beds
            </p>
          </CardContent>
        </Card>

        {/* Overdue Invoices Alert */}
        <Card className="card-elevated hover:shadow-lg transition-shadow border-[hsl(var(--medical-danger))] border-opacity-20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                overdue invoices
              </CardTitle>
              <AlertCircle className="w-4 h-4 text-[hsl(var(--medical-danger))]" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[hsl(var(--medical-danger))]">
              ₹{(kpis?.revenueSummary?.overdue || 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Requires attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card className="card-elevated">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[hsl(var(--medical-blue))]" />
            <CardTitle>recent activity feed</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {kpis?.recentActivityFeed && kpis.recentActivityFeed.length > 0 ? (
              kpis.recentActivityFeed.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0 animate-slide-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="w-2 h-2 rounded-full bg-[hsl(var(--medical-blue))] mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(activity.createdAt), "MMM dd, yyyy HH:mm")}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs flex-shrink-0">
                    {activity.entityType}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No recent activity
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
