import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import Doctors from "./pages/Doctors";
import Billing from "./pages/Billing";
import Pharmacy from "./pages/Pharmacy";
import Settings from "./pages/Settings";

function Router() {
  return (
    <Switch>
      <Route path="/404" component={NotFound} />
      {/* All authenticated routes use DashboardLayout */}
      <Route path="/">
        {() => (
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/patients">
        {() => (
          <DashboardLayout>
            <Patients />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/appointments">
        {() => (
          <DashboardLayout>
            <Appointments />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/doctors">
        {() => (
          <DashboardLayout>
            <Doctors />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/billing">
        {() => (
          <DashboardLayout>
            <Billing />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/pharmacy">
        {() => (
          <DashboardLayout>
            <Pharmacy />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/settings">
        {() => (
          <DashboardLayout>
            <Settings />
          </DashboardLayout>
        )}
      </Route>
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
