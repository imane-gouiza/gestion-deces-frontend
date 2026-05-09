import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Patient, PatientService } from '../../services/patient';
import { DossierDeces, DossierService } from '../../services/dossier';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-baf-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './baf-dashboard.html',
  styleUrl: './baf-dashboard.scss'
})
export class BafDashboard {
  ipp = '';
  codeCadavre = '';

  patient: Patient | null = null;
  dossierCree: DossierDeces | null = null;

  errorMessage = '';
  successMessage = '';

  constructor(
    private patientService: PatientService,
    private dossierService: DossierService,
    private authService: AuthService
  ) {}

  rechercherPatient(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.patient = null;
    this.dossierCree = null;

    if (!this.ipp.trim()) {
      this.errorMessage = 'Veuillez saisir l’IPP du patient.';
      return;
    }

    this.patientService.getPatientByIpp(this.ipp).subscribe({
      next: (patient) => {
        this.patient = patient;
      },
      error: () => {
        this.errorMessage = 'Patient introuvable.';
      }
    });
  }

  creerDossier(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.patient) {
      this.errorMessage = 'Veuillez rechercher un patient avant de créer le dossier.';
      return;
    }

    if (!this.codeCadavre.trim()) {
      this.errorMessage = 'Veuillez saisir le code cadavre.';
      return;
    }

    const user = this.authService.getUser();

    if (!user) {
      this.errorMessage = 'Utilisateur non connecté.';
      return;
    }

    this.dossierService.createDossier({
      ipp: this.patient.ipp,
      codeCadavre: this.codeCadavre,
      emailAgentBaf: user.email
    }).subscribe({
      next: (dossier) => {
        this.dossierCree = dossier;
        this.successMessage = 'Dossier décès créé avec succès.';
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Erreur lors de la création du dossier.';
      }
    });
  }
}