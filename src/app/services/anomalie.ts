import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface CreateAnomalieRequest {
  codeCadavre: string;
  typeAnomalie: string;
  description: string;
  signaleeParRole: 'BAF' | 'SURVEILLANT_GENERAL' | 'AMBULANCIER';
}

export interface CorrigerAnomalieRequest {
  emailBaf: string;
  actionCorrective: string;
  nouveauCodeCadavre?: string;
}

export interface AnomalieResponseDto {
  id: number;
  typeAnomalie: string;
  description: string;
  signaleeParRole: string;
  statut: string;
  dateSignalement: string;
  actionCorrective?: string;
  ancienCodeCadavre?: string;
  nouveauCodeCadavre?: string;
  dateCorrection?: string;
  referenceDossier: string;
}

export interface Anomalie extends AnomalieResponseDto {
  dossier: {
    referenceDossier: string;
    numeroOrdre: string;
    codeCadavre: string;
    patient: {
      ipp: string;
      nom: string;
      prenom: string;
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class AnomalieService {
  private apiUrl = 'http://localhost:8080/api/anomalies';

  constructor(private http: HttpClient) {}

  private toAnomalie(dto: AnomalieResponseDto): Anomalie {
    return {
      ...dto,
      dossier: {
        referenceDossier: dto.referenceDossier,
        numeroOrdre: dto.referenceDossier,
        codeCadavre: '',
        patient: {
          ipp: '',
          nom: '',
          prenom: ''
        }
      }
    };
  }

  signalerAnomalie(data: CreateAnomalieRequest): Observable<Anomalie> {
    return this.http.post<AnomalieResponseDto>(this.apiUrl, data).pipe(map(dto => this.toAnomalie(dto)));
  }

  getAllAnomalies(): Observable<Anomalie[]> {
    return this.http.get<AnomalieResponseDto[]>(this.apiUrl).pipe(map(data => data.map(dto => this.toAnomalie(dto))));
  }

  corrigerAnomalie(id: number, data: CorrigerAnomalieRequest): Observable<Anomalie> {
    return this.http.put<AnomalieResponseDto>(`${this.apiUrl}/${id}/corriger`, data).pipe(map(dto => this.toAnomalie(dto)));
  }
}