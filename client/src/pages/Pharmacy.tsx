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
  Pill,
  Plus,
  AlertTriangle,
  Package,
  Search,
  TrendingDown,
} from "lucide-react";

export default function Pharmacy() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    genericName: "",
    manufacturer: "",
    price: "",
    quantity: "",
    minStockLevel: "",
    unit: "tablet",
  });

  const { data: medicines, isLoading: isLoadingList } = trpc.pharmacy.listMedicines.useQuery({
    limit: 100,
  });

  const { data: searchResults, isLoading: isLoadingSearch } = trpc.pharmacy.searchMedicines.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length > 0 }
  );

  const { data: lowStockMedicines } = trpc.pharmacy.getLowStockMedicines.useQuery({
    minStockLevel: 20,
  });

  const createMutation = trpc.pharmacy.createMedicine.useMutation({
    onSuccess: () => {
      setIsCreateOpen(false);
      setFormData({
        name: "",
        genericName: "",
        manufacturer: "",
        price: "",
        quantity: "",
        minStockLevel: "",
        unit: "tablet",
      });
    },
  });

  const displayMedicines = searchQuery.length > 0 ? searchResults : medicines;
  const isLoading = searchQuery.length > 0 ? isLoadingSearch : isLoadingList;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name: formData.name,
      genericName: formData.genericName,
      manufacturer: formData.manufacturer,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity),
      minStockLevel: parseInt(formData.minStockLevel),
      unit: formData.unit,
    } as any);
  };

  const getStockStatus = (quantity: number, minLevel: number) => {
    if (quantity <= 0) return "out-of-stock";
    if (quantity <= minLevel) return "low-stock";
    return "in-stock";
  };

  const getStockColor = (status: string) => {
    switch (status) {
      case "in-stock":
        return "status-active";
      case "low-stock":
        return "status-warning";
      case "out-of-stock":
        return "status-danger";
      default:
        return "status-active";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pharmacy & Inventory</h1>
          <p className="text-muted-foreground mt-1">
            Manage medicine stock and inventory levels
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="btn btn-primary gap-2">
              <Plus className="w-4 h-4" />
              Add Medicine
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Medicine</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Medicine Name</label>
                <Input
                  className="form-input"
                  placeholder="e.g., Amoxicillin"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="form-label">Generic Name</label>
                <Input
                  className="form-input"
                  placeholder="e.g., Amoxicillin Trihydrate"
                  value={formData.genericName}
                  onChange={(e) =>
                    setFormData({ ...formData, genericName: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="form-label">Manufacturer</label>
                <Input
                  className="form-input"
                  placeholder="Manufacturer name"
                  value={formData.manufacturer}
                  onChange={(e) =>
                    setFormData({ ...formData, manufacturer: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Price</label>
                  <Input
                    className="form-input"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Unit</label>
                  <select
                    className="form-select"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData({ ...formData, unit: e.target.value })
                    }
                  >
                    <option>tablet</option>
                    <option>capsule</option>
                    <option>ml</option>
                    <option>vial</option>
                    <option>injection</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Quantity</label>
                  <Input
                    className="form-input"
                    type="number"
                    placeholder="0"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({ ...formData, quantity: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Min Stock Level</label>
                  <Input
                    className="form-input"
                    type="number"
                    placeholder="10"
                    value={formData.minStockLevel}
                    onChange={(e) =>
                      setFormData({ ...formData, minStockLevel: e.target.value })
                    }
                    required
                  />
                </div>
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
                  {createMutation.isPending ? "Adding..." : "Add Medicine"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Low Stock Alert */}
      {lowStockMedicines && lowStockMedicines.length > 0 && (
        <Card className="card-elevated border-[hsl(var(--medical-warning))] border-opacity-20 bg-[hsl(var(--medical-warning))] bg-opacity-5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[hsl(var(--medical-warning))] flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-foreground">Low Stock Alert</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {lowStockMedicines.length} medicine(s) have low inventory levels
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {lowStockMedicines.map((med) => (
                    <Badge key={med.id} variant="outline" className="text-xs">
                      {med.name} ({med.quantity} left)
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Bar */}
      <Card className="card-elevated">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              className="form-input pl-10"
              placeholder="Search medicines by name or generic name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Medicines List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : displayMedicines && displayMedicines.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayMedicines.map((medicine, index) => {
            const stockStatus = getStockStatus(medicine.quantity, medicine.minStockLevel);
            return (
              <Card
                key={medicine.id}
                className="card-elevated hover:shadow-lg transition-shadow animate-slide-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {medicine.name}
                      </h3>
                      {medicine.genericName && (
                        <p className="text-xs text-muted-foreground truncate">
                          {medicine.genericName}
                        </p>
                      )}
                    </div>
                    <Badge className={getStockColor(stockStatus)}>
                      {stockStatus === "in-stock"
                        ? "In Stock"
                        : stockStatus === "low-stock"
                          ? "Low Stock"
                          : "Out of Stock"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {medicine.manufacturer && (
                    <p className="text-xs text-muted-foreground">
                      Manufacturer: {medicine.manufacturer}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Price</p>
                      <p className="font-semibold text-foreground">
                        ₹{medicine.price}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Unit</p>
                      <p className="font-semibold text-foreground">
                        {medicine.unit}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Stock Level</p>
                        <p className="text-lg font-bold text-foreground">
                          {medicine.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Min Level</p>
                        <p className="text-sm font-semibold text-muted-foreground">
                          {medicine.minStockLevel}
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 mt-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          stockStatus === "in-stock"
                            ? "bg-[hsl(var(--medical-success))]"
                            : stockStatus === "low-stock"
                              ? "bg-[hsl(var(--medical-warning))]"
                              : "bg-[hsl(var(--medical-danger))]"
                        }`}
                        style={{
                          width: `${Math.min(
                            (medicine.quantity / medicine.minStockLevel) * 100,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="card-elevated">
          <CardContent className="py-12 text-center">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              {searchQuery ? "No medicines found" : "No medicines in inventory"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
