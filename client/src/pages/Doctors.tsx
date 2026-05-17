import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  Stethoscope,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  Clock,
} from "lucide-react";

export default function Doctors() {
  const { data: doctors, isLoading } = trpc.doctors.list.useQuery({ limit: 100 });
  const { data: departments } = trpc.departments.list.useQuery();

  const getDepartmentName = (deptId: number) => {
    return departments?.find((d) => d.id === deptId)?.name || "Unknown";
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Doctors & Staff</h1>
        <p className="text-muted-foreground mt-1">
          View doctor profiles, specializations, and availability
        </p>
      </div>

      {/* Doctors Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : doctors && doctors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor, index) => (
            <Card
              key={doctor.id}
              className="card-elevated hover:shadow-lg transition-shadow animate-slide-in-up overflow-hidden"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Header with Avatar */}
              <div className="h-24 bg-gradient-to-r from-[hsl(var(--medical-blue))] to-[hsl(var(--medical-blue-light))] relative">
                <div className="absolute -bottom-8 left-6 w-20 h-20 rounded-full bg-[hsl(var(--medical-blue))] bg-opacity-20 border-4 border-card flex items-center justify-center">
                  <Stethoscope className="w-10 h-10 text-[hsl(var(--medical-blue))]" />
                </div>
              </div>

              <CardContent className="pt-12 pb-6">
                <div className="space-y-4">
                  {/* Name and Specialization */}
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      Dr. {doctor.specialization}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      License: {doctor.licenseNumber}
                    </p>
                  </div>

                  {/* Department and Status */}
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={doctor.isAvailable ? "default" : "secondary"}
                      className={
                        doctor.isAvailable
                          ? "status-active"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {doctor.isAvailable ? "Available" : "Unavailable"}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      <Briefcase className="w-3 h-3 mr-1" />
                      {getDepartmentName(doctor.departmentId)}
                    </Badge>
                  </div>

                  {/* Bio */}
                  {doctor.bio && (
                    <p className="text-sm text-muted-foreground truncate-lines-2">
                      {doctor.bio}
                    </p>
                  )}

                  {/* Consultation Fee */}
                  {doctor.consultationFee && (
                    <div className="pt-2 border-t border-border">
                      <p className="text-sm text-muted-foreground">
                        Consultation Fee:{" "}
                        <span className="font-semibold text-foreground">
                          ₹{doctor.consultationFee}
                        </span>
                      </p>
                    </div>
                  )}

                  {/* Schedule Info */}
                  <div className="pt-2 border-t border-border space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>View schedule for availability</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="card-elevated">
          <CardContent className="py-12 text-center">
            <Stethoscope className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              No doctors registered in the system
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
