import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Patient } from './patient';

export interface CreateDossierRequest {
  ipp: string;
  codeCadavre: string;
  emailAgentBaf: string;
  numeroOrdre: string;
}

export interface DossierResponseDto {
  id: number;
  referenceDossier: string;
  numeroOrdre: string;
  ipp: string;
  nomPatient: string;
  codeCadavre: string;
  statut: string;
  dateCreation: string;
}

export interface DossierDeces {
  id: number;
  referenceDossier: string;
  numeroOrdre: string;
  patient: Patient;
  codeCadavre: string;
  statut: string;
  dateCreation: string;
  creePar?: {
    nom: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DossierService {
  private apiUrl = 'http://localhost:8080/api/dossiers';

  constructor(private http: HttpClient) {}

  private toDossier(dto: DossierResponseDto): DossierDeces {
    const noms = (dto.nomPatient || '').split(' ');

    return {
      id: dto.id,
      referenceDossier: dto.referenceDossier,
      numeroOrdre: dto.numeroOrdre,
      codeCadavre: dto.codeCadavre,
      statut: dto.statut,
      dateCreation: dto.dateCreation,
      creePar: {
        nom: 'Agent BAF'
      },
      patient: {
        ipp: dto.ipp,
        nom: noms[0] || '',
        prenom: noms.slice(1).join(' ') || '',
        dateNaissance: '',
        sexe: '',
        serviceOrigine: '',
        numeroAdmission: ''
      }
    };
  }

  createDossier(data: CreateDossierRequest): Observable<DossierDeces> {
    return this.http
      .post<DossierResponseDto>(this.apiUrl, data)
      .pipe(map(dto => this.toDossier(dto)));
  }

  getAllDossiers(): Observable<DossierDeces[]> {
    return this.http
      .get<DossierResponseDto[]>(this.apiUrl)
      .pipe(map(data => data.map(dto => this.toDossier(dto))));
  }

  getDossiersEnAttente(): Observable<DossierDeces[]> {
    return this.http
      .get<DossierResponseDto[]>(`${this.apiUrl}/statut/EN_ATTENTE_VERIFICATION`)
      .pipe(map(data => data.map(dto => this.toDossier(dto))));
  }

  getDossiersPretsPourTransfert(): Observable<DossierDeces[]> {
    return this.http
      .get<DossierResponseDto[]>(`${this.apiUrl}/statut/PRET_POUR_TRANSFERT`)
      .pipe(map(data => data.map(dto => this.toDossier(dto))));
  }

  getDossiersEnCoursTransfert(): Observable<DossierDeces[]> {
    return this.http
      .get<DossierResponseDto[]>(`${this.apiUrl}/statut/EN_COURS_DE_TRANSFERT`)
      .pipe(map(data => data.map(dto => this.toDossier(dto))));
  }

  validerCertificat(codeCadavre: string): Observable<DossierDeces> {
    return this.http
      .post<DossierResponseDto>(`${this.apiUrl}/valider-certificat`, { codeCadavre })
      .pipe(map(dto => this.toDossier(dto)));
  }

  confirmerPriseEnCharge(codeCadavre: string): Observable<DossierDeces> {
    return this.http
      .post<DossierResponseDto>(`${this.apiUrl}/prise-en-charge`, { codeCadavre })
      .pipe(map(dto => this.toDossier(dto)));
  }

  confirmerArriveeMorgue(codeCadavre: string): Observable<DossierDeces> {
    return this.http
      .post<DossierResponseDto>(`${this.apiUrl}/arrivee-morgue`, { codeCadavre })
      .pipe(map(dto => this.toDossier(dto)));
  }

  getDossierByCodeCadavre(codeCadavre: string): Observable<DossierDeces> {
    return this.http
      .get<DossierResponseDto>(`${this.apiUrl}/code/${codeCadavre}`)
      .pipe(map(dto => this.toDossier(dto)));
  }
}