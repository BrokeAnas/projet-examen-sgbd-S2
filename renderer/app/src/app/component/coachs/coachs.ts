import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CoachService } from '../../services/coach.service';
import { Coach } from '../../../../types/electron';

@Component({
    selector: 'app-coachs',
    imports: [CommonModule, FormsModule],
    templateUrl: './coachs.html',
    styleUrl: './coachs.css',
})

// Initialiser la liste des coachs et les champs du formulaire d'ajout.
export class Coachs implements OnInit {
    liste = signal<Coach[]>([]);

    nouveauNom = signal('');
    nouveauPrenom = signal('');
    nouvelleSpecialite = signal('');
    nouveauSalaire = signal(2000);

    constructor(
        private coachService: CoachService
    ) {}

    async ngOnInit(): Promise<void> {
        await this.charger();
    }

    //charger est une méthode qui met à jour la liste des coachs en appelant le service de coach.
    //Le This. sert à accéder à la propriété liste de la classe Coachs
    //Le this.coachService.lister() appelle la méthode lister() du service de 
    //coach pour récupérer la liste des coachs depuis le backend.
    async charger(): Promise<void> {
        this.liste.set(await this.coachService.lister());
    }

    //ajouter est une méthode qui ajoute un nouveau coach en utilisant les valeurs des champs du formulaire d'ajout.
    async ajouter(): Promise<void> {
        if (this.nouveauNom().trim() === '' || this.nouveauPrenom().trim() === '') return;
        await this.coachService.ajouter({
            nom: this.nouveauNom(),
            prenom: this.nouveauPrenom(),
            specialite: this.nouvelleSpecialite(),
            salaire: this.nouveauSalaire(),
        });
        // Réinitialiser les champs du formulaire d'ajout après l'ajout d'un nouveau coach.
        this.nouveauNom.set('');
        this.nouveauPrenom.set('');
        this.nouvelleSpecialite.set('');
        this.nouveauSalaire.set(2000);
        await this.charger();
    }


    async supprimer(id: number): Promise<void> {
        if (!confirm("Supprimer ce coach ? (impossible s'il a des cours)")) return;
        try {
            await this.coachService.supprimer(id);
            await this.charger();
        } catch (e) {
            alert('Suppression impossible : ce coach anime encore des cours.');
        }
    }
}
