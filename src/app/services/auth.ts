import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  nom: string;
  email: string;
  role: 'BAF' | 'SURVEILLANT_GENERAL' | 'AMBULANCIER';
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {}

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data);
  }

  saveUser(user: LoginResponse): void {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', user.token);
  }

  getUser(): LoginResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getRoleLabel(): string {
    const user = this.getUser();

    if (!user) {
      return '';
    }

    if (user.role === 'BAF') {
      return 'Bureau d’Admission et de Facturation';
    }

    if (user.role === 'SURVEILLANT_GENERAL') {
      return 'Surveillant Général';
    }

    if (user.role === 'AMBULANCIER') {
      return 'Ambulancier';
    }

    return user.role;
  }

  logout(): void {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
}