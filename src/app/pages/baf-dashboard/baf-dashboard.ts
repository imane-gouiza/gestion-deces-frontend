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
  numeroOrdre = '';

  patient: Patient | null = null;
  dossierCree: DossierDeces | null = null;
  dossierExistant: DossierDeces | null = null;

  errorMessage = '';
  successMessage = '';
  afficherFormulaire = false;

  constructor(
    private patientService: PatientService,
    private dossierService: DossierService,
    private authService: AuthService
  ) {}

  ouvrirFormulaire(): void {
    this.afficherFormulaire = true;
    this.ipp = '';
    this.codeCadavre = '';
    this.numeroOrdre = '';
    this.patient = null;
    this.dossierCree = null;
    this.dossierExistant = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  rechercherPatient(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.patient = null;
    this.dossierCree = null;
    this.dossierExistant = null;

    if (!this.ipp.trim()) {
      this.errorMessage = 'Veuillez saisir l’IPP du patient.';
      return;
    }

    this.patientService.getPatientByIpp(this.ipp).subscribe({
      next: (patient) => {
        this.patient = patient;

        this.dossierService.getAllDossiers().subscribe({
          next: (dossiers) => {
            const existant = dossiers.find(d => d.patient.ipp === this.ipp);

            if (existant) {
              this.dossierExistant = existant;
              this.errorMessage =
                'Ce patient (IPP : ' +
                this.ipp +
                ') possède déjà un dossier — N° ordre : ' +
                existant.numeroOrdre;
            }
          },
          error: () => {}
        });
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

    if (this.dossierExistant) {
      this.errorMessage =
        'Ce patient possède déjà un dossier — N° ordre : ' +
        this.dossierExistant.numeroOrdre;
      return;
    }

    if (!this.numeroOrdre.trim()) {
      this.errorMessage = 'Veuillez saisir le numéro d’ordre.';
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
      emailAgentBaf: user.email,
      numeroOrdre: this.numeroOrdre
    }).subscribe({
      next: (dossier) => {
        this.dossierCree = dossier;
        this.successMessage = 'Dossier décès créé avec succès.';
        this.afficherFormulaire = false;
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message ||
          err.error ||
          'Erreur lors de la création du dossier.';
      }
    });
  }
}