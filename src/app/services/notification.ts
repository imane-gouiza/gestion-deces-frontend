import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

export interface Notification {
  id: number;
  titre: string;
  message: string;
  roleDestinataire: string;
  lue: boolean;
  dateCreation: string;
  referenceDossier: string;
  codeCadavre: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:8080/api/notifications';

  constructor(private http: HttpClient) {}

  getByRole(role: string) {
    return this.http.get<Notification[]>(`${this.apiUrl}/role/${role}`);
  }

  countNonLues(role: string) {
    return this.http.get<{ count: number }>(`${this.apiUrl}/role/${role}/non-lues/count`);
  }

  marquerCommeLue(id: number) {
    return this.http.put<Notification>(`${this.apiUrl}/${id}/lire`, {});
  }
}