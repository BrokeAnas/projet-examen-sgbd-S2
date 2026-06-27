import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SalleService } from '../../services/salle.service';
import { Salle } from '../../../../types/electron';

@Component({
    selector: 'app-salles',
    imports: [CommonModule, FormsModule],
    templateUrl: './salles.html',
    styleUrl: './salles.css',
})

export class Salles implements OnInit {
    liste = signal<Salle[]>([]);

    nouveauNom = signal('');
    nouvelleCapacite = signal(20);
    nouveauxEquipements = signal('');

    // capaciteTotale est une propriété calculée qui retourne la somme des capacités de toutes les salles dans la liste.
    // Elle utilise la méthode reduce pour parcourir la liste des salles et additionner leurs capacités.
    // Le résultat est mis à jour automatiquement chaque fois que la liste des salles change.
    capaciteTotale = computed(() => this.liste().reduce((sum, s) => sum + s.capacite, 0));

    constructor(private salleService: SalleService) {}

    async ngOnInit(): Promise<void> {
        await this.charger();
    }

    async charger(): Promise<void> {
        this.liste.set(await this.salleService.lister());
    }

    async ajouter(): Promise<void> {
        if (this.nouveauNom().trim() === '') return;
        await this.salleService.ajouter({
            nom: this.nouveauNom(),
            capacite: this.nouvelleCapacite(),
            equipements: this.nouveauxEquipements().trim() === '' ? null : this.nouveauxEquipements(),
        });
        this.nouveauNom.set('');
        this.nouvelleCapacite.set(20);
        this.nouveauxEquipements.set('');
        await this.charger();
    }

    async supprimer(id: number): Promise<void> {
        if (!confirm('Supprimer cette salle ? (impossible si des séances y sont planifiées)')) return;
        try {
            await this.salleService.supprimer(id);
            await this.charger();
        } catch (e) {
            alert('Suppression impossible : la salle accueille encore des séances.');
        }
    }
}
