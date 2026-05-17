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
import { Search, Plus, User, Phone, Mail, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function Patients() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: "",
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "Male",
    phone: "",
    email: "",
  });

  const { data: patients, isLoading: isLoadingList } = trpc.patients.list.useQuery({
    limit: 50,
  });

  const { data: searchResults, isLoading: isLoadingSearch } = trpc.patients.search.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length > 0 }
  );

  const createMutation = trpc.patients.create.useMutation({
    onSuccess: () => {
      setIsCreateOpen(false);
      setFormData({
        patientId: "",
        firstName: "",
        lastName: "",
        dateOfBirth: "",
        gender: "Male",
        phone: "",
        email: "",
      });
    },
  });

  const displayPatients = searchQuery.length > 0 ? searchResults : patients;
  const isLoading = searchQuery.length > 0 ? isLoadingSearch : isLoadingList;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      dateOfBirth: new Date(formData.dateOfBirth),
    } as any);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Patients</h1>
          <p className="text-muted-foreground mt-1">
            Manage and view patient records
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="btn btn-primary gap-2">
              <Plus className="w-4 h-4" />
              New Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Register New Patient</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Patient ID</label>
                  <Input
                    className="form-input"
                    placeholder="PAT001"
                    value={formData.patientId}
                    onChange={(e) =>
                      setFormData({ ...formData, patientId: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Gender</label>
                  <select
                    className="form-select"
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({ ...formData, gender: e.target.value })
                    }
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">First Name</label>
                  <Input
                    className="form-input"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Last Name</label>
                  <Input
                    className="form-input"
                    placeholder="Smith"
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Date of Birth</label>
                <Input
                  className="form-input"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) =>
                    setFormData({ ...formData, dateOfBirth: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="form-label">Phone</label>
                <Input
                  className="form-input"
                  placeholder="555-0100"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="form-label">Email</label>
                <Input
                  className="form-input"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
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
                  {createMutation.isPending ? "Creating..." : "Create Patient"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search Bar */}
      <Card className="card-elevated">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              className="form-input pl-10"
              placeholder="Search by name, ID, phone, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Patients List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : displayPatients && displayPatients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayPatients.map((patient, index) => (
            <Card
              key={patient.id}
              className="card-elevated hover:shadow-lg transition-shadow animate-slide-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[hsl(var(--medical-blue))] bg-opacity-10 flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-[hsl(var(--medical-blue))]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {patient.firstName} {patient.lastName}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        ID: {patient.patientId}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      patient.status === "Active" ? "default" : "secondary"
                    }
                    className={
                      patient.status === "Active"
                        ? "status-active"
                        : "status-" + patient.status.toLowerCase()
                    }
                  >
                    {patient.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  {patient.phone}
                </div>
                {patient.email && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    {patient.email}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  Age:{" "}
                  {new Date().getFullYear() -
                    new Date(patient.dateOfBirth).getFullYear()}
                </div>
                {patient.bloodType && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      Blood Type: <span className="font-semibold">{patient.bloodType}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="card-elevated">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              {searchQuery ? "No patients found" : "No patients registered yet"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
