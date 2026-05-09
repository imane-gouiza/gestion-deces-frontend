import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DossierDeces, DossierService } from '../../services/dossier';

@Component({
  selector: 'app-ambulancier-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ambulancier-dashboard.html',
  styleUrl: './ambulancier-dashboard.scss'
})
export class AmbulancierDashboard implements OnInit {
  dossiersPrets: DossierDeces[] = [];
  dossiersEnCours: DossierDeces[] = [];

  codePriseEnCharge = '';
  codeArriveeMorgue = '';

  dossierPrisEnCharge: DossierDeces | null = null;
  dossierCloture: DossierDeces | null = null;

  errorMessage = '';
  successMessage = '';

  constructor(private dossierService: DossierService) {}

  ngOnInit(): void {
    this.chargerDossiers();
  }

  chargerDossiers(): void {
    this.dossierService.getDossiersPretsPourTransfert().subscribe({
      next: (data) => {
        this.dossiersPrets = data;
      },
      error: () => {
        this.errorMessage = 'Erreur lors du chargement des dossiers prêts pour transfert.';
      }
    });

    this.dossierService.getDossiersEnCoursTransfert().subscribe({
      next: (data) => {
        this.dossiersEnCours = data;
      },
      error: () => {
        this.errorMessage = 'Erreur lors du chargement des dossiers en cours de transfert.';
      }
    });
  }

  confirmerPriseEnCharge(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.dossierPrisEnCharge = null;
    this.dossierCloture = null;

    if (!this.codePriseEnCharge.trim()) {
      this.errorMessage = 'Veuillez saisir ou scanner le code cadavre.';
      return;
    }

    this.dossierService.confirmerPriseEnCharge(this.codePriseEnCharge).subscribe({
      next: (dossier) => {
        this.dossierPrisEnCharge = dossier;
        this.successMessage = 'Prise en charge confirmée avec succès.';
        this.codePriseEnCharge = '';
        this.chargerDossiers();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Impossible de confirmer la prise en charge.';
      }
    });
  }

  confirmerArriveeMorgue(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.dossierCloture = null;

    if (!this.codeArriveeMorgue.trim()) {
      this.errorMessage = 'Veuillez saisir ou scanner le code cadavre.';
      return;
    }

    this.dossierService.confirmerArriveeMorgue(this.codeArriveeMorgue).subscribe({
      next: (dossier) => {
        this.dossierCloture = dossier;
        this.successMessage = 'Arrivée à la morgue confirmée. Le dossier est clôturé.';
        this.codeArriveeMorgue = '';
        this.chargerDossiers();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Impossible de confirmer l’arrivée à la morgue.';
      }
    });
  }
}