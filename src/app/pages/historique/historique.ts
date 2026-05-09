import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DossierDeces, DossierService } from '../../services/dossier';

@Component({
  selector: 'app-historique',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './historique.html',
  styleUrl: './historique.scss'
})
export class Historique implements OnInit {
  dossiers: DossierDeces[] = [];
  dossiersFiltres: DossierDeces[] = [];

  filtreStatut = 'TOUS';
  recherche = '';

  errorMessage = '';

  statuts = [
    { value: 'TOUS', label: 'Tous les dossiers' },
    { value: 'EN_ATTENTE_VERIFICATION', label: 'En attente de vérification' },
    { value: 'PRET_POUR_TRANSFERT', label: 'Prêt pour transfert' },
    { value: 'EN_COURS_DE_TRANSFERT', label: 'En cours de transfert' },
    { value: 'CLOTURE', label: 'Clôturé' },
    { value: 'ANOMALIE_DETECTEE', label: 'Anomalie détectée' },
    { value: 'ANNULE', label: 'Annulé' }
  ];

  constructor(private dossierService: DossierService) {}

  ngOnInit(): void {
    this.chargerDossiers();
  }

  chargerDossiers(): void {
    this.dossierService.getAllDossiers().subscribe({
      next: (data) => {
        this.dossiers = data;
        this.appliquerFiltres();
      },
      error: () => {
        this.errorMessage = 'Impossible de charger l’historique des dossiers.';
      }
    });
  }

  appliquerFiltres(): void {
    let result = [...this.dossiers];

    if (this.filtreStatut !== 'TOUS') {
      result = result.filter(dossier => dossier.statut === this.filtreStatut);
    }

    const texte = this.recherche.trim().toLowerCase();

    if (texte) {
      result = result.filter(dossier =>
        dossier.referenceDossier.toLowerCase().includes(texte) ||
        dossier.codeCadavre.toLowerCase().includes(texte) ||
        dossier.patient.ipp.toLowerCase().includes(texte) ||
        dossier.patient.nom.toLowerCase().includes(texte) ||
        dossier.patient.prenom.toLowerCase().includes(texte) ||
        dossier.patient.serviceOrigine.toLowerCase().includes(texte)
      );
    }

    this.dossiersFiltres = result;
  }

  resetFiltres(): void {
    this.filtreStatut = 'TOUS';
    this.recherche = '';
    this.appliquerFiltres();
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE_VERIFICATION':
        return 'En attente de vérification';
      case 'PRET_POUR_TRANSFERT':
        return 'Prêt pour transfert';
      case 'EN_COURS_DE_TRANSFERT':
        return 'En cours de transfert';
      case 'CLOTURE':
        return 'Clôturé';
      case 'ANOMALIE_DETECTEE':
        return 'Anomalie détectée';
      case 'ANNULE':
        return 'Annulé';
      default:
        return statut;
    }
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE_VERIFICATION':
        return 'pending';
      case 'PRET_POUR_TRANSFERT':
        return 'ready';
      case 'EN_COURS_DE_TRANSFERT':
        return 'progress';
      case 'CLOTURE':
        return 'done';
      case 'ANOMALIE_DETECTEE':
        return 'danger';
      case 'ANNULE':
        return 'muted';
      default:
        return 'default';
    }
  }
}