import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DossierDeces, DossierService } from '../../services/dossier';

@Component({
  selector: 'app-surveillant-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './surveillant-dashboard.html',
  styleUrl: './surveillant-dashboard.scss'
})
export class SurveillantDashboard implements OnInit {
  dossiers: DossierDeces[] = [];
  codeCadavre = '';

  dossierValide: DossierDeces | null = null;
  errorMessage = '';
  successMessage = '';

  constructor(private dossierService: DossierService) {}

  ngOnInit(): void {
    this.chargerDossiers();
  }

  chargerDossiers(): void {
    this.dossierService.getDossiersEnAttente().subscribe({
      next: (data) => {
        this.dossiers = data;
      },
      error: () => {
        this.errorMessage = 'Erreur lors du chargement des dossiers.';
      }
    });
  }

  validerCertificat(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.dossierValide = null;

    if (!this.codeCadavre.trim()) {
      this.errorMessage = 'Veuillez saisir ou scanner le code cadavre.';
      return;
    }

    this.dossierService.validerCertificat(this.codeCadavre).subscribe({
      next: (dossier) => {
        this.dossierValide = dossier;
        this.successMessage = 'Certificat conforme validé avec succès.';
        this.codeCadavre = '';
        this.chargerDossiers();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Impossible de valider ce dossier.';
      }
    });
  }
}