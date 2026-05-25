import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { BarcodeFormat } from '@zxing/library';
import { DossierDeces, DossierService } from '../../services/dossier';

@Component({
  selector: 'app-ambulancier-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ZXingScannerModule],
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

  dossierSelectionnePret: DossierDeces | null = null;
  dossierSelectionneEnCours: DossierDeces | null = null;

  scanActif = false;
  scanCible: 'PRISE_EN_CHARGE' | 'ARRIVEE_MORGUE' | null = null;

  formats = [
    BarcodeFormat.QR_CODE,
    BarcodeFormat.CODE_128,
    BarcodeFormat.CODE_39,
    BarcodeFormat.EAN_13
  ];

  errorPriseEnCharge = '';
  successPriseEnCharge = '';
  errorArriveeMorgue = '';
  successArriveeMorgue = '';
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
        this.errorMessage = 'Erreur lors du chargement des dossiers prêts.';
      }
    });

    this.dossierService.getDossiersEnCoursTransfert().subscribe({
      next: (data) => {
        this.dossiersEnCours = data;
      },
      error: () => {
        this.errorMessage = 'Erreur lors du chargement des dossiers en cours.';
      }
    });
  }

  selectionnerPret(dossier: DossierDeces): void {
    this.dossierSelectionnePret = dossier;
    this.codePriseEnCharge = dossier.codeCadavre;
    this.errorPriseEnCharge = '';
    this.successPriseEnCharge = '';
    this.dossierPrisEnCharge = null;
  }

  selectionnerEnCours(dossier: DossierDeces): void {
    this.dossierSelectionneEnCours = dossier;
    this.codeArriveeMorgue = dossier.codeCadavre;
    this.errorArriveeMorgue = '';
    this.successArriveeMorgue = '';
    this.dossierCloture = null;
  }

  ouvrirScanner(cible: 'PRISE_EN_CHARGE' | 'ARRIVEE_MORGUE'): void {
    this.scanCible = cible;
    this.scanActif = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  fermerScanner(): void {
    this.scanActif = false;
    this.scanCible = null;
  }

  onScanSuccess(result: string): void {
    const code = (result || '').trim();
    this.scanActif = false;

    if (!code.startsWith('CAD-')) {
      this.errorMessage = 'QR invalide. Exemple : CAD-2026-QR1';
      this.scanCible = null;
      return;
    }

    if (this.scanCible === 'PRISE_EN_CHARGE') {
      this.codePriseEnCharge = code;
    }

    if (this.scanCible === 'ARRIVEE_MORGUE') {
      this.codeArriveeMorgue = code;
    }

    this.scanCible = null;
  }

  confirmerPriseEnCharge(): void {
    this.errorPriseEnCharge = '';
    this.successPriseEnCharge = '';
    this.dossierPrisEnCharge = null;

    if (!this.codePriseEnCharge.trim()) {
      this.errorPriseEnCharge = 'Veuillez saisir ou cliquer sur un dossier.';
      return;
    }

    this.dossierService.confirmerPriseEnCharge(this.codePriseEnCharge).subscribe({
      next: (dossier) => {
        this.dossierPrisEnCharge = dossier;
        this.successPriseEnCharge = 'Prise en charge confirmée avec succès.';
        this.codePriseEnCharge = '';
        this.dossierSelectionnePret = null;
        this.chargerDossiers();
      },
      error: (err) => {
        this.errorPriseEnCharge =
          err.error?.message || 'Impossible de confirmer la prise en charge.';
      }
    });
  }

  confirmerArriveeMorgue(): void {
    this.errorArriveeMorgue = '';
    this.successArriveeMorgue = '';
    this.dossierCloture = null;

    if (!this.codeArriveeMorgue.trim()) {
      this.errorArriveeMorgue = 'Veuillez saisir ou cliquer sur un dossier.';
      return;
    }

    this.dossierService.confirmerArriveeMorgue(this.codeArriveeMorgue).subscribe({
      next: (dossier) => {
        this.dossierCloture = dossier;
        this.successArriveeMorgue =
          'Arrivée à la morgue confirmée. Le dossier est clôturé.';
        this.codeArriveeMorgue = '';
        this.dossierSelectionneEnCours = null;
        this.chargerDossiers();
      },
      error: (err) => {
        this.errorArriveeMorgue =
          err.error?.message || 'Impossible de confirmer l’arrivée à la morgue.';
      }
    });
  }
}