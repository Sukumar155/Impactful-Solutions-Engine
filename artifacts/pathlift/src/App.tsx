import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';

import { AppShell } from '@/components/AppShell';
import Onboarding from '@/pages/Onboarding';
import Dashboard from '@/pages/Dashboard';
import Opportunities from '@/pages/Opportunities';
import Mentor from '@/pages/Mentor';
import Roadmap from '@/pages/Roadmap';
import Community from '@/pages/Community';
import Profile from '@/pages/Profile';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Onboarding} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/opportunities" component={Opportunities} />
        <Route path="/mentor" component={Mentor} />
        <Route path="/roadmap" component={Roadmap} />
        <Route path="/community" component={Community} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;