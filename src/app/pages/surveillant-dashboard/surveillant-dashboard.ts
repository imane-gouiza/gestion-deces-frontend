import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { BarcodeFormat } from '@zxing/library';
import { DossierDeces, DossierService } from '../../services/dossier';

@Component({
  selector: 'app-surveillant-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ZXingScannerModule],
  templateUrl: './surveillant-dashboard.html',
  styleUrl: './surveillant-dashboard.scss'
})
export class SurveillantDashboard implements OnInit {
  dossiers: DossierDeces[] = [];

  codeCadavre = '';
  dossierScanne: DossierDeces | null = null;
  dossierValide: DossierDeces | null = null;
  dossierSelectionne: DossierDeces | null = null;

  scanActif = false;

  formats = [
    BarcodeFormat.QR_CODE,
    BarcodeFormat.CODE_128,
    BarcodeFormat.CODE_39,
    BarcodeFormat.EAN_13
  ];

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

  selectionnerDossier(dossier: DossierDeces): void {
    this.dossierSelectionne = dossier;
    this.codeCadavre = dossier.codeCadavre;
    this.errorMessage = '';
    this.successMessage = '';
    this.dossierScanne = null;
    this.dossierValide = null;
  }

  ouvrirScanner(): void {
    this.scanActif = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.dossierScanne = null;
  }

  fermerScanner(): void {
    this.scanActif = false;
  }

  onScanSuccess(result: string): void {
    const code = (result || '').trim();

    this.scanActif = false;

    if (!code.startsWith('CAD-')) {
      this.errorMessage =
        'QR invalide. Le QR doit contenir seulement le code cadavre, exemple : CAD-2026-QR1';
      return;
    }

    this.codeCadavre = code;
    this.chargerDossierScanne(code);
  }

  verifierCodeManuellement(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.dossierScanne = null;

    if (!this.codeCadavre.trim()) {
      this.errorMessage = 'Veuillez saisir ou scanner le code cadavre.';
      return;
    }

    this.chargerDossierScanne(this.codeCadavre);
  }

  chargerDossierScanne(code: string): void {
    this.dossierService.getDossierByCodeCadavre(code).subscribe({
      next: (dossier) => {
        this.dossierScanne = dossier;
        this.successMessage =
          'Code vérifié avec succès. Les informations du dossier sont affichées.';

        if (dossier.statut !== 'EN_ATTENTE_VERIFICATION') {
          this.errorMessage =
            'Ce dossier ne peut pas être validé par le surveillant. Statut actuel : ' +
            dossier.statut;
        }
      },
      error: () => {
        this.dossierScanne = null;
        this.errorMessage = 'Aucun dossier trouvé pour ce code cadavre.';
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

    if (!this.dossierScanne) {
      this.errorMessage =
        'Veuillez d’abord scanner ou vérifier le code avant de valider.';
      return;
    }

    if (this.dossierScanne.statut !== 'EN_ATTENTE_VERIFICATION') {
      this.errorMessage =
        'Validation impossible. Le dossier doit être en attente de vérification.';
      return;
    }

    this.dossierService.validerCertificat(this.codeCadavre).subscribe({
      next: (dossier) => {
        this.dossierValide = dossier;
        this.dossierScanne = dossier;
        this.successMessage = 'Certificat conforme validé avec succès.';
        this.codeCadavre = '';
        this.dossierSelectionne = null;
        this.chargerDossiers();
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Impossible de valider ce dossier.';
      }
    });
  }
}