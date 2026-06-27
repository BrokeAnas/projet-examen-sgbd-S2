//Ce fichier contient le code du composant Membres, qui est responsable de l'affichage et de la gestion de la liste des membres dans l'application Angular.
// Il utilise des signaux pour gérer l'état réactif local et des valeurs dérivées pour calculer automatiquement certaines informations à partir de cet état. 
// Le composant interagit avec le service MembreService pour charger, filtrer et supprimer des membres, ainsi que pour activer les membres suspendus.

import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LigneMembre } from '../ligne-membre/ligne-membre';
import { MembreService } from '../../services/membre.service';
import { Membre, StatutMembre } from '../../../../types/electron';

type FiltreStatut = 'TOUS' | StatutMembre;

@Component({
    selector: 'app-membres',
    imports: [CommonModule, RouterLink, LigneMembre],
    templateUrl: './membres.html',
    styleUrl: './membres.css',
})

export class Membres implements OnInit {
    liste = signal<Membre[]>([]);
    // Signal pour stocker le filtre de statut sélectionné. Par défaut, il est initialisé à "TOUS".
    filtre = signal<FiltreStatut>('TOUS');

    // Nbactifs est une valeur dérivée qui calcule le nombre de membres actifs dans la liste.
    // Il utilise la méthode filter pour compter les membres dont le statut est "ACTIF".
    // Le résultat est mis à jour automatiquement chaque fois que la liste des membres change.
    nbActifs = computed(() => this.liste().filter((m) => m.statut === 'ACTIF').length);

    // Liste filtrée des membres en fonction du filtre sélectionné.
    // Si le filtre est "TOUS", on retourne toute la liste.
    // Sinon, on retourne uniquement les membres dont le statut correspond au filtre.
    listeFiltree = computed(() => {
        const f = this.filtre();
        if (f === 'TOUS') return this.liste();
        return this.liste().filter((m) => m.statut === f);
    });

    constructor(private membreService: MembreService) {}

    async ngOnInit(): Promise<void> {
        await this.charger();
    }

    async charger(): Promise<void> {
        this.liste.set(await this.membreService.lister());
    }


    // Déclenche automatiquement la mise à jour de la liste filtrée des membres, car listeFiltree est une valeur dérivée qui dépend du signal filtre.
    changerFiltre(valeur: string): void {
        this.filtre.set(valeur as FiltreStatut);
    }

    async supprimer(id: number): Promise<void> {
        if (!confirm('Supprimer ce membre ?')) return;
        await this.membreService.supprimer(id);
        await this.charger();
    }

    // La méthode renvoie directement la liste mise à jour : pas besoin de recharger.
    async activerSuspendus(): Promise<void> {
        this.liste.set(await this.membreService.activerSuspendus());
    }
}
