import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ManageDashboard from "@/pages/manage-dashboard";
import ManageAgents from "@/pages/manage-agents";
import ManageAgentDetail from "@/pages/manage-agent-detail";
import ManageOrg from "@/pages/manage-org";
import ManageCosts from "@/pages/manage-costs";
import ManageActivity from "@/pages/manage-activity";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/manage" component={ManageDashboard} />
      <Route path="/manage/agents" component={ManageAgents} />
      <Route path="/manage/agents/:id" component={ManageAgentDetail} />
      <Route path="/manage/org" component={ManageOrg} />
      <Route path="/manage/costs" component={ManageCosts} />
      <Route path="/manage/activity" component={ManageActivity} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
