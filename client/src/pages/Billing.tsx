import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  IndianRupee,
  Plus,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Printer,
} from "lucide-react";
import { format } from "date-fns";

export default function Billing() {
  const [filterStatus, setFilterStatus] = useState<"all" | "paid" | "pending" | "overdue">(
    "all"
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    invoiceNumber: "",
    patientId: "",
    subtotal: "",
    tax: "",
    total: "",
  });

  const { data: paidInvoices } = trpc.invoices.listByStatus.useQuery({
    status: "paid",
  });
  const { data: pendingInvoices } = trpc.invoices.listByStatus.useQuery({
    status: "pending",
  });
  const { data: overdueInvoices } = trpc.invoices.listByStatus.useQuery({
    status: "overdue",
  });

  const allInvoices = [
    ...(paidInvoices || []),
    ...(pendingInvoices || []),
    ...(overdueInvoices || []),
  ];

  const filteredInvoices =
    filterStatus === "all"
      ? allInvoices
      : allInvoices.filter((inv) => inv.paymentStatus === filterStatus);

  const createMutation = trpc.invoices.create.useMutation({
    onSuccess: () => {
      setIsCreateOpen(false);
      setFormData({
        invoiceNumber: "",
        patientId: "",
        subtotal: "",
        tax: "",
        total: "",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      invoiceNumber: formData.invoiceNumber,
      patientId: parseInt(formData.patientId),
      invoiceDate: new Date(),
      subtotal: parseFloat(formData.subtotal),
      tax: parseFloat(formData.tax),
      total: parseFloat(formData.total),
      items: [],
    } as any);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="w-5 h-5 text-[hsl(var(--medical-success))]" />;
      case "pending":
        return <Clock className="w-5 h-5 text-[hsl(var(--medical-warning))]" />;
      case "overdue":
        return <AlertCircle className="w-5 h-5 text-[hsl(var(--medical-danger))]" />;
      default:
        return <FileText className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "status-paid";
      case "pending":
        return "status-pending";
      case "overdue":
        return "status-overdue";
      default:
        return "status-pending";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Billing & Invoices</h1>
          <p className="text-muted-foreground mt-1">
            Manage patient invoices and payment tracking
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="btn btn-primary gap-2">
              <Plus className="w-4 h-4" />
              New Invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Invoice</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Invoice Number</label>
                <Input
                  className="form-input"
                  placeholder="INV-2024-001"
                  value={formData.invoiceNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, invoiceNumber: e.target.value })
                  }
                  required
                />
              </div>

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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Subtotal</label>
                  <Input
                    className="form-input"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.subtotal}
                    onChange={(e) =>
                      setFormData({ ...formData, subtotal: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Tax</label>
                  <Input
                    className="form-input"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.tax}
                    onChange={(e) =>
                      setFormData({ ...formData, tax: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Total</label>
                <Input
                  className="form-input"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.total}
                  onChange={(e) =>
                    setFormData({ ...formData, total: e.target.value })
                  }
                  required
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
                  {createMutation.isPending ? "Creating..." : "Create Invoice"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {["all", "paid", "pending", "overdue"].map((status) => (
          <Button
            key={status}
            className={`btn whitespace-nowrap ${
              filterStatus === status ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setFilterStatus(status as any)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      {/* Invoices List */}
      {filteredInvoices && filteredInvoices.length > 0 ? (
        <div className="space-y-3">
          {filteredInvoices.map((invoice, index) => (
            <Card
              key={invoice.id}
              className="card-elevated hover:shadow-lg transition-shadow animate-slide-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-lg bg-[hsl(var(--medical-blue))] bg-opacity-10 flex items-center justify-center flex-shrink-0">
                      {getStatusIcon(invoice.paymentStatus)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">
                          {invoice.invoiceNumber}
                        </h3>
                        <Badge className={getStatusColor(invoice.paymentStatus)}>
                          {invoice.paymentStatus}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Patient ID: {invoice.patientId}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>
                          Invoice Date:{" "}
                          {format(new Date(invoice.invoiceDate), "MMM dd, yyyy")}
                        </span>
                        {invoice.dueDate && (
                          <span>
                            Due:{" "}
                            {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Total Amount</p>
                      <p className="text-lg font-bold text-foreground">
                        ₹{invoice.total}
                      </p>
                    </div>
                    <Button className="btn btn-outline btn-sm gap-1">
                      <Printer className="w-3 h-3" />
                      Print
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="card-elevated">
          <CardContent className="py-12 text-center">
            <IndianRupee className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              No invoices found with the selected filter
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
