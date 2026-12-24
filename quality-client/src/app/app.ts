import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthService } from './core/auth.service';
import { I18nService } from './core/i18n.service';
import { ADMIN, ALL_ROLES } from './core/roles';

// Menu items and the roles that can see them
const LINKS = [
  { path: 'inspections', key: 'nav.inspections', roles: ALL_ROLES },
  { path: 'inspection/new', key: 'nav.newInspection', roles: ALL_ROLES },
  { path: 'orders', key: 'nav.orders', roles: [ADMIN] },
  { path: 'machines', key: 'nav.machines', roles: [ADMIN] },
  { path: 'defects', key: 'nav.defects', roles: [ADMIN] },
  { path: 'users', key: 'nav.users', roles: [ADMIN] },
  { path: 'groups', key: 'nav.groups', roles: [ADMIN] },
  { path: 'roles', key: 'nav.roles', roles: [ADMIN] },
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected auth = inject(AuthService);
  protected i18n = inject(I18nService);

  protected visibleLinks = computed(() =>
    LINKS.filter((link) => this.auth.hasAnyRole(link.roles)),
  );
}
