import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Patient {
  ipp: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: string;
  serviceOrigine: string;
  numeroAdmission: string;
}

export type PatientResponseDto = Patient;

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private apiUrl = 'http://localhost:8080/api/patients';

  constructor(private http: HttpClient) {}

  getPatientByIpp(ipp: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${ipp}`);
  }
}