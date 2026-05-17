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
import {
  Settings as SettingsIcon,
  Users,
  Building2,
  Shield,
  Edit2,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";

export default function Settings() {
  const [activeTab, setActiveTab] = useState<"users" | "departments" | "hospital">(
    "users"
  );
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newRole, setNewRole] = useState("");

  const { data: users, isLoading: isLoadingUsers } = trpc.settings.listUsers.useQuery({
    limit: 100,
  });

  const { data: departments } = trpc.departments.list.useQuery();
  const { data: hospitalStats } = trpc.settings.getHospitalStats.useQuery();

  const updateRoleMutation = trpc.settings.updateUserRole.useMutation({
    onSuccess: () => {
      setIsEditOpen(false);
      setSelectedUser(null);
      setNewRole("");
    },
  });

  const createDeptMutation = trpc.departments.create.useMutation({
    onSuccess: () => {
      window.location.reload();
    }
  });

  const handleUpdateRole = () => {
    if (selectedUser && newRole) {
      updateRoleMutation.mutate({
        userId: selectedUser.id,
        role: newRole as any,
      });
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-[hsl(var(--medical-danger))] bg-opacity-10 text-[hsl(var(--medical-danger))]";
      case "Doctor":
        return "bg-[hsl(var(--medical-blue))] bg-opacity-10 text-[hsl(var(--medical-blue))]";
      case "Receptionist":
        return "bg-[hsl(var(--medical-info))] bg-opacity-10 text-[hsl(var(--medical-info))]";
      case "Pharmacist":
        return "bg-[hsl(var(--medical-success))] bg-opacity-10 text-[hsl(var(--medical-success))]";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings & Administration</h1>
        <p className="text-muted-foreground mt-1">
          Manage hospital configuration, users, and system settings
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {[
          { id: "users", label: "Users", icon: Users },
          { id: "departments", label: "Departments", icon: Building2 },
          { id: "hospital", label: "Hospital Info", icon: SettingsIcon },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === id
                ? "border-[hsl(var(--medical-blue))] text-[hsl(var(--medical-blue))]"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="space-y-4">
          {isLoadingUsers ? (
            <div className="flex items-center justify-center py-12">
              <Spinner />
            </div>
          ) : users && users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr
                      key={user.id}
                      className="animate-slide-in-up"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <td className="font-medium">{user.name}</td>
                      <td className="text-muted-foreground">{user.email}</td>
                      <td>
                        <Badge className={getRoleBadgeColor(user.role)}>
                          {user.role}
                        </Badge>
                      </td>
                      <td>
                        <Badge
                          variant={user.isActive ? "default" : "secondary"}
                          className={user.isActive ? "status-active" : "bg-muted"}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="text-sm text-muted-foreground">
                        {format(new Date(user.createdAt), "MMM dd, yyyy")}
                      </td>
                      <td>
                        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                          <DialogTrigger asChild>
                            <Button
                              className="btn btn-outline btn-sm gap-1"
                              onClick={() => {
                                setSelectedUser(user);
                                setNewRole(user.role);
                              }}
                            >
                              <Edit2 className="w-3 h-3" />
                              Edit
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-md">
                            <DialogHeader>
                              <DialogTitle>Edit User Role</DialogTitle>
                            </DialogHeader>
                            {selectedUser && (
                              <div className="space-y-4">
                                <div>
                                  <p className="text-sm font-medium text-foreground">
                                    {selectedUser.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {selectedUser.email}
                                  </p>
                                </div>

                                <div>
                                  <label className="form-label">Role</label>
                                  <select
                                    className="form-select"
                                    value={newRole}
                                    onChange={(e) => setNewRole(e.target.value)}
                                  >
                                    <option value="Admin">Admin</option>
                                    <option value="Doctor">Doctor</option>
                                    <option value="Receptionist">Receptionist</option>
                                    <option value="Pharmacist">Pharmacist</option>
                                  </select>
                                </div>

                                <div className="flex gap-2 pt-4">
                                  <Button
                                    className="btn btn-outline flex-1"
                                    onClick={() => setIsEditOpen(false)}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    className="btn btn-primary flex-1"
                                    onClick={handleUpdateRole}
                                    disabled={updateRoleMutation.isPending}
                                  >
                                    {updateRoleMutation.isPending
                                      ? "Updating..."
                                      : "Update Role"}
                                  </Button>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="card-elevated">
              <CardContent className="py-12 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">No users found</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Departments Tab */}
      {activeTab === "departments" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Departments</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="btn btn-primary gap-2">
                  <Building2 className="w-4 h-4" />
                  Add Department
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Department</DialogTitle>
                </DialogHeader>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const name = formData.get("name") as string;
                    const description = formData.get("description") as string;
                    createDeptMutation.mutate({ name, description });
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="form-label">Department Name</label>
                    <Input name="name" required placeholder="e.g. Cardiology" />
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <Input name="description" placeholder="Brief description" />
                  </div>
                  <Button type="submit" className="w-full btn-primary">Save</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          {departments && departments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map((dept, index) => (
                <Card
                  key={dept.id}
                  className="card-elevated hover:shadow-lg transition-shadow animate-slide-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{dept.name}</h3>
                        {dept.description && (
                          <p className="text-xs text-muted-foreground mt-1 truncate-lines-2">
                            {dept.description}
                          </p>
                        )}
                      </div>
                      <Building2 className="w-5 h-5 text-[hsl(var(--medical-blue))] flex-shrink-0" />
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="card-elevated">
              <CardContent className="py-12 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">No departments found</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Hospital Info Tab */}
      {activeTab === "hospital" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hospitalStats && (
            <>
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-sm">Total Patients</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-foreground">
                    {hospitalStats.totalPatients}
                  </p>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-sm">Total Doctors</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-foreground">
                    {hospitalStats.totalDoctors}
                  </p>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-sm">Total Staff</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-foreground">
                    {hospitalStats.totalStaff}
                  </p>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-sm">Departments</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-foreground">
                    {hospitalStats.totalDepartments}
                  </p>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-sm">Total Beds</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-foreground">
                    {hospitalStats.totalBeds}
                  </p>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-sm">Occupied Beds</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-[hsl(var(--medical-warning))]">
                    {hospitalStats.occupiedBeds}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {Math.round((hospitalStats.occupiedBeds / hospitalStats.totalBeds) * 100)}%
                    occupancy
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}
