import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Anomalie, AnomalieService } from '../../services/anomalie';
import { AuthService, LoginResponse } from '../../services/auth';

@Component({
  selector: 'app-anomalies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './anomalies.html',
  styleUrl: './anomalies.scss'
})
export class Anomalies implements OnInit {
  user: LoginResponse | null = null;

  anomalies: Anomalie[] = [];
  anomaliesFiltres: Anomalie[] = [];

  recherche = '';
  filtreStatut = 'TOUS';
  filtreType = 'TOUS';
  filtreRole = 'TOUS';

  codeCadavre = '';
  typeAnomalie = '';
  description = '';

  correctionOuverteId: number | null = null;
  anomalieSelectionnee: Anomalie | null = null;
  actionCorrective = '';
  nouveauCodeCadavre = '';

  errorMessage = '';
  successMessage = '';

  types = [
    'Code introuvable',
    'Code incorrect',
    'Informations incohérentes',
    'Dossier non conforme',
    'Erreur de scan',
    'Autre'
  ];

  constructor(
    private anomalieService: AnomalieService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getUser();
    this.chargerAnomalies();
  }

  peutSignaler(): boolean {
    return this.user?.role === 'SURVEILLANT_GENERAL' || this.user?.role === 'AMBULANCIER';
  }

  peutCorriger(): boolean {
    return this.user?.role === 'BAF';
  }

  chargerAnomalies(): void {
    this.errorMessage = '';

    this.anomalieService.getAllAnomalies().subscribe({
      next: (data) => {
        this.anomalies = data;
        this.appliquerFiltres();
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les anomalies.';
      }
    });
  }

  appliquerFiltres(): void {
    let result = [...this.anomalies];

    if (this.filtreStatut !== 'TOUS') {
      result = result.filter(a => a.statut === this.filtreStatut);
    }

    if (this.filtreType !== 'TOUS') {
      result = result.filter(a => a.typeAnomalie === this.filtreType);
    }

    if (this.filtreRole !== 'TOUS') {
      result = result.filter(a => a.signaleeParRole === this.filtreRole);
    }

    const texte = this.recherche.trim().toLowerCase();

    if (texte) {
      result = result.filter(a =>
        a.typeAnomalie.toLowerCase().includes(texte) ||
        a.description.toLowerCase().includes(texte) ||
        a.referenceDossier.toLowerCase().includes(texte) ||
        (a.actionCorrective || '').toLowerCase().includes(texte)
      );
    }

    this.anomaliesFiltres = result;
  }

  signalerAnomalie(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.user) {
      this.errorMessage = 'Utilisateur non connecté.';
      return;
    }

    if (!this.peutSignaler()) {
      this.errorMessage = 'Seul le surveillant général ou l’ambulancier peut signaler une anomalie.';
      return;
    }

    if (!this.codeCadavre.trim() || !this.typeAnomalie.trim() || !this.description.trim()) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    this.anomalieService.signalerAnomalie({
      codeCadavre: this.codeCadavre,
      typeAnomalie: this.typeAnomalie,
      description: this.description,
      signaleeParRole: this.user.role
    }).subscribe({
      next: () => {
        this.successMessage = 'Anomalie signalée avec succès.';
        this.codeCadavre = '';
        this.typeAnomalie = '';
        this.description = '';
        this.chargerAnomalies();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Impossible de signaler cette anomalie.';
      }
    });
  }

  ouvrirCorrection(anomalie: Anomalie): void {
    this.correctionOuverteId = anomalie.id;
    this.anomalieSelectionnee = anomalie;
    this.actionCorrective = '';
    this.nouveauCodeCadavre = '';
    this.errorMessage = '';
    this.successMessage = '';
  }

  annulerCorrection(): void {
    this.correctionOuverteId = null;
    this.anomalieSelectionnee = null;
    this.actionCorrective = '';
    this.nouveauCodeCadavre = '';
  }

  validerCorrection(anomalie: Anomalie): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.user) {
      this.errorMessage = 'Utilisateur non connecté.';
      return;
    }

    if (!this.peutCorriger()) {
      this.errorMessage = 'Seul le BAF peut corriger une anomalie.';
      return;
    }

    if (!this.actionCorrective.trim()) {
      this.errorMessage = 'Veuillez saisir l’action corrective réalisée.';
      return;
    }

    this.anomalieService.corrigerAnomalie(anomalie.id, {
      emailBaf: this.user.email,
      actionCorrective: this.actionCorrective,
      nouveauCodeCadavre: this.nouveauCodeCadavre
    }).subscribe({
      next: () => {
        this.successMessage = 'Correction validée avec succès.';
        this.annulerCorrection();
        this.chargerAnomalies();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Impossible de valider la correction.';
      }
    });
  }
}