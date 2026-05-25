import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { BafDashboard } from './pages/baf-dashboard/baf-dashboard';
import { SurveillantDashboard } from './pages/surveillant-dashboard/surveillant-dashboard';
import { AmbulancierDashboard } from './pages/ambulancier-dashboard/ambulancier-dashboard';
import { Layout } from './components/layout/layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { Historique } from './pages/historique/historique';
import { Anomalies } from './pages/anomalies/anomalies';

export const routes: Routes = [
  { path: 'login', component: Login },

  {
    path: '',
    component: Layout,
    children: [
      { path: 'anomalies', component: Anomalies },
      { path: 'dashboard', component: Dashboard },
      { path: 'baf', component: BafDashboard },
      { path: 'surveillant', component: SurveillantDashboard },
      { path: 'ambulancier', component: AmbulancierDashboard },
      { path: 'historique', component: Historique },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  { path: '**', redirectTo: 'login' }
];