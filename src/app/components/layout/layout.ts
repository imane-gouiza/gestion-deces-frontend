import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, LoginResponse } from '../../services/auth';
import { NotificationService, Notification } from '../../services/notification';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html',
  styleUrl: './layout.scss'
})
export class Layout {
  user: LoginResponse | null = null;
  roleLabel = '';
  sidebarClosed = false;

  notifications: Notification[] = [];
  notificationsNonLues = 0;
  notificationsOpen = false;

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    public router: Router
  ) {
    this.user = this.authService.getUser();
    this.roleLabel = this.authService.getRoleLabel();

    if (this.user) {
      this.chargerNotifications();
    }
  }

  toggleSidebar(): void {
    this.sidebarClosed = !this.sidebarClosed;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goHome(): void {
    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }

    if (this.user.role === 'BAF') {
      this.router.navigate(['/baf']);
    } else if (this.user.role === 'SURVEILLANT_GENERAL') {
      this.router.navigate(['/surveillant']);
    } else if (this.user.role === 'AMBULANCIER') {
      this.router.navigate(['/ambulancier']);
    }
  }

  canSeeAnomalies(): boolean {
    return this.user?.role === 'SURVEILLANT_GENERAL'
      || this.user?.role === 'AMBULANCIER'
      || this.user?.role === 'BAF';
  }

  chargerNotifications(): void {
    if (!this.user) return;

    this.notificationService.getByRole(this.user.role).subscribe({
      next: (data) => {
        this.notifications = data;
        this.notificationsNonLues = data.filter(n => !n.lue).length;
      },
      error: () => {
        this.notifications = [];
        this.notificationsNonLues = 0;
      }
    });
  }

  toggleNotifications(): void {
    this.notificationsOpen = !this.notificationsOpen;

    if (this.notificationsOpen) {
      this.chargerNotifications();
    }
  }

  ouvrirNotification(notification: Notification): void {
    if (!notification.lue) {
      this.notificationService.marquerCommeLue(notification.id).subscribe({
        next: () => this.chargerNotifications()
      });
    }

    this.notificationsOpen = false;

    if (this.user?.role === 'SURVEILLANT_GENERAL') {
      this.router.navigate(['/surveillant']);
    } else if (this.user?.role === 'AMBULANCIER') {
      this.router.navigate(['/ambulancier']);
    } else if (this.user?.role === 'BAF') {
      this.router.navigate(['/anomalies']);
    }
  }
}