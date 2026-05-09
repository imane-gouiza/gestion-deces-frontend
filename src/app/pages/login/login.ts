import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  email = '';
  password = '';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login(): void {
    this.errorMessage = '';

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (user) => {
        this.authService.saveUser(user);

        if (user.role === 'BAF') {
          this.router.navigate(['/baf']);
        } else if (user.role === 'SURVEILLANT_GENERAL') {
          this.router.navigate(['/surveillant']);
        } else if (user.role === 'AMBULANCIER') {
          this.router.navigate(['/ambulancier']);
        }
      },
      error: () => {
        this.errorMessage = 'Email ou mot de passe incorrect';
      }
    });
  }
}