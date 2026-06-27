import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CoursService } from '../../services/cours.service';
import { CoachService } from '../../services/coach.service';
import { Cours as CoursType, Coach } from '../../../../types/electron';

@Component({
    selector: 'app-cours',
    imports: [CommonModule, FormsModule],
    templateUrl: './cours.html',
    styleUrl: './cours.css',
})

export class Cours implements OnInit {
    liste = signal<CoursType[]>([]);
    coachs = signal<Coach[]>([]);

    nouveauTitre = signal('');
    nouvelleDescription = signal('');
    nouvelleDuree = signal(60);
    nouvelleCapacite = signal(15);
    nouveauCoachId = signal(0);

    constructor(
        private coursService: CoursService, 
        private coachService: CoachService) {}

    //ngOnInit est une méthode d'Angular qui est appelée après la création du composant.
    //Ici, elle charge la liste des coachs depuis le service de coach et initialise le champ de sélection du coach dans le formulaire d'ajout.
    async ngOnInit(): Promise<void> {
        this.coachs.set(await this.coachService.lister());
        if (this.coachs().length > 0) {
            this.nouveauCoachId.set(this.coachs()[0].id);
        }
        await this.charger();
    }

    async charger(): Promise<void> {
        this.liste.set(await this.coursService.lister());
    }

    async ajouter(): Promise<void> {
        if (this.nouveauTitre().trim() === '' || this.nouveauCoachId() === 0) return;
        await this.coursService.ajouter({
            titre: this.nouveauTitre(),
            description: this.nouvelleDescription().trim() === '' ? null : this.nouvelleDescription(),
            dureeMinutes: this.nouvelleDuree(),
            capaciteMax: this.nouvelleCapacite(),
            coachId: this.nouveauCoachId(),
        });
        this.nouveauTitre.set('');
        this.nouvelleDescription.set('');
        this.nouvelleDuree.set(60);
        this.nouvelleCapacite.set(15);
        await this.charger();
    }

    async supprimer(id: number): Promise<void> {
        if (!confirm('Supprimer ce cours ? Ses séances disparaissent en cascade.')) return;
        await this.coursService.supprimer(id);
        await this.charger();
    }
}
