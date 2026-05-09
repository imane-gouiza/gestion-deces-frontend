import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService, LoginResponse } from '../../services/auth';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './layout.html',
  styleUrl: './layout.scss'
})
export class Layout {
  user: LoginResponse | null = null;
  roleLabel = '';

  constructor(
  private authService: AuthService,
  public router: Router
) {
  this.user = this.authService.getUser();
  this.roleLabel = this.authService.getRoleLabel();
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
}