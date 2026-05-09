import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Patient } from './patient';

export interface CreateDossierRequest {
  ipp: string;
  codeCadavre: string;
  emailAgentBaf: string;
}

export interface DossierDeces {
  id: number;
  referenceDossier: string;
  patient: Patient;
  codeCadavre: string;
  statut: string;
  dateCreation: string;
  creePar?: {
    id: number;
    nom: string;
    email: string;
    role: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DossierService {
  private apiUrl = 'http://localhost:8080/api/dossiers';

  constructor(private http: HttpClient) {}

  createDossier(data: CreateDossierRequest): Observable<DossierDeces> {
    return this.http.post<DossierDeces>(this.apiUrl, data);
  }

  getAllDossiers(): Observable<DossierDeces[]> {
    return this.http.get<DossierDeces[]>(this.apiUrl);
  }

  getDossiersEnAttente(): Observable<DossierDeces[]> {
    return this.http.get<DossierDeces[]>(`${this.apiUrl}/statut/EN_ATTENTE_VERIFICATION`);
  }

  getDossiersPretsPourTransfert(): Observable<DossierDeces[]> {
    return this.http.get<DossierDeces[]>(`${this.apiUrl}/statut/PRET_POUR_TRANSFERT`);
  }

  getDossiersEnCoursTransfert(): Observable<DossierDeces[]> {
    return this.http.get<DossierDeces[]>(`${this.apiUrl}/statut/EN_COURS_DE_TRANSFERT`);
  }

  validerCertificat(codeCadavre: string): Observable<DossierDeces> {
    return this.http.post<DossierDeces>(`${this.apiUrl}/valider-certificat`, {
      codeCadavre: codeCadavre
    });
  }

  confirmerPriseEnCharge(codeCadavre: string): Observable<DossierDeces> {
    return this.http.post<DossierDeces>(`${this.apiUrl}/prise-en-charge`, {
      codeCadavre: codeCadavre
    });
  }

  confirmerArriveeMorgue(codeCadavre: string): Observable<DossierDeces> {
    return this.http.post<DossierDeces>(`${this.apiUrl}/arrivee-morgue`, {
      codeCadavre: codeCadavre
    });
  }
}