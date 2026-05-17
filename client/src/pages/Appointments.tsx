import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar, Plus, Clock, User, Stethoscope } from "lucide-react";
import { format, addDays, startOfDay } from "date-fns";

export default function Appointments() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: "",
    doctorId: "",
    departmentId: "",
    appointmentDate: "",
    reason: "",
  });

  const { data: appointments, isLoading } = trpc.appointments.listByDate.useQuery({
    date: selectedDate,
  });

  const { data: doctors } = trpc.doctors.list.useQuery({ limit: 100 });
  const { data: departments } = trpc.departments.list.useQuery();

  const createMutation = trpc.appointments.create.useMutation({
    onSuccess: () => {
      setIsCreateOpen(false);
      setFormData({
        patientId: "",
        doctorId: "",
        departmentId: "",
        appointmentDate: "",
        reason: "",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      patientId: parseInt(formData.patientId),
      doctorId: parseInt(formData.doctorId),
      departmentId: parseInt(formData.departmentId),
      appointmentDate: new Date(formData.appointmentDate),
      reason: formData.reason,
    } as any);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Scheduled":
        return "status-scheduled";
      case "In Progress":
        return "status-in-progress";
      case "Completed":
        return "status-completed";
      case "Cancelled":
        return "status-cancelled";
      default:
        return "status-scheduled";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Appointments</h1>
          <p className="text-muted-foreground mt-1">
            Manage and schedule patient appointments
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="btn btn-primary gap-2">
              <Plus className="w-4 h-4" />
              Schedule Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Schedule New Appointment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Patient ID</label>
                <Input
                  className="form-input"
                  placeholder="Enter patient ID"
                  value={formData.patientId}
                  onChange={(e) =>
                    setFormData({ ...formData, patientId: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="form-label">Department</label>
                <select
                  className="form-select"
                  value={formData.departmentId}
                  onChange={(e) =>
                    setFormData({ ...formData, departmentId: e.target.value })
                  }
                  required
                >
                  <option value="">Select Department</option>
                  {departments?.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Doctor</label>
                <select
                  className="form-select"
                  value={formData.doctorId}
                  onChange={(e) =>
                    setFormData({ ...formData, doctorId: e.target.value })
                  }
                  required
                >
                  <option value="">Select Doctor</option>
                  {doctors?.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.specialization}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Appointment Date & Time</label>
                <Input
                  className="form-input"
                  type="datetime-local"
                  value={formData.appointmentDate}
                  onChange={(e) =>
                    setFormData({ ...formData, appointmentDate: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="form-label">Reason for Visit</label>
                <textarea
                  className="form-textarea"
                  placeholder="Describe the reason for appointment..."
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  type="button"
                  className="btn btn-outline flex-1"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="btn btn-primary flex-1"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? "Scheduling..." : "Schedule"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Date Navigation */}
      <Card className="card-elevated">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <Button
              className="btn btn-outline"
              onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            >
              ← Previous
            </Button>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Viewing appointments for</p>
              <p className="text-lg font-semibold text-foreground">
                {format(selectedDate, "EEEE, MMMM dd, yyyy")}
              </p>
            </div>
            <Button
              className="btn btn-outline"
              onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            >
              Next →
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Appointments List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : appointments && appointments.length > 0 ? (
        <div className="space-y-3">
          {appointments.map((appointment, index) => (
            <Card
              key={appointment.id}
              className="card-elevated hover:shadow-lg transition-shadow animate-slide-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-lg bg-[hsl(var(--medical-blue))] bg-opacity-10 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-6 h-6 text-[hsl(var(--medical-blue))]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">
                          {format(new Date(appointment.appointmentDate), "HH:mm")}
                        </h3>
                        <Badge className={getStatusColor(appointment.status)}>
                          {appointment.status}
                        </Badge>
                      </div>
                      {appointment.reason && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {appointment.reason}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          Patient ID: {appointment.patientId}
                        </span>
                        <span className="flex items-center gap-1">
                          <Stethoscope className="w-3 h-3" />
                          Doctor ID: {appointment.doctorId}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button className="btn btn-outline btn-sm flex-shrink-0">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="card-elevated">
          <CardContent className="py-12 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              No appointments scheduled for {format(selectedDate, "MMMM dd, yyyy")}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
