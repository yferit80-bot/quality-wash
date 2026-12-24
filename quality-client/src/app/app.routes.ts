import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { ADMIN, ALL_ROLES } from './core/roles';

// "roles" = which roles may open the page
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'inspections',
    canActivate: [authGuard],
    data: { roles: ALL_ROLES },
    loadComponent: () => import('./pages/inspection-list.page').then((m) => m.InspectionListPage),
  },
  {
    path: 'inspection/new',
    canActivate: [authGuard],
    data: { roles: ALL_ROLES },
    loadComponent: () => import('./pages/inspection.page').then((m) => m.InspectionPage),
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    data: { roles: [ADMIN] },
    loadComponent: () => import('./pages/orders.page').then((m) => m.OrdersPage),
  },
  {
    path: 'machines',
    canActivate: [authGuard],
    data: { roles: [ADMIN] },
    loadComponent: () => import('./pages/machines.page').then((m) => m.MachinesPage),
  },
  {
    path: 'defects',
    canActivate: [authGuard],
    data: { roles: [ADMIN] },
    loadComponent: () => import('./pages/defects.page').then((m) => m.DefectsPage),
  },
  {
    path: 'users',
    canActivate: [authGuard],
    data: { roles: [ADMIN] },
    loadComponent: () => import('./pages/users.page').then((m) => m.UsersPage),
  },
  {
    path: 'groups',
    canActivate: [authGuard],
    data: { roles: [ADMIN], endpoint: 'groups', titleKey: 'groups.title', labelKey: 'groups.name' },
    loadComponent: () => import('./pages/named-items.page').then((m) => m.NamedItemsPage),
  },
  {
    path: 'roles',
    canActivate: [authGuard],
    data: { roles: [ADMIN], endpoint: 'roles', titleKey: 'roles.title', labelKey: 'roles.name' },
    loadComponent: () => import('./pages/named-items.page').then((m) => m.NamedItemsPage),
  },
  { path: '', pathMatch: 'full', redirectTo: 'inspections' },
  { path: '**', redirectTo: 'inspections' },
];
