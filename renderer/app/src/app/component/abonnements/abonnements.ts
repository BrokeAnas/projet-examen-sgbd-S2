import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AbonnementService } from '../../services/abonnement.service';
import { MembreService } from '../../services/membre.service';
import { Abonnement, Membre, TypeAbonnement } from '../../../../types/electron';

@Component({
    selector: 'app-abonnements',
    imports: [CommonModule, FormsModule],
    templateUrl: './abonnements.html',
    styleUrl: './abonnements.css',
})

// Initialiser la liste des abonnements et des membres, ainsi que les champs du formulaire d'ajout.
export class Abonnements implements OnInit {
    liste = signal<Abonnement[]>([]);
    membres = signal<Membre[]>([]);

    nouveauType = signal<TypeAbonnement>('MENSUEL');
    nouveauPrix = signal(49.9);
    nouvelleDateDebut = signal('');
    nouvelleDateFin = signal('');
    nouveauMembreId = signal(0);

    // Calculer le chiffre d'affaires total à partir de la liste des abonnements.
    chiffreAffaires = computed(() =>
        Math.round(this.liste().reduce((s, a) => s + a.prix, 0) * 100) / 100,
    );

    constructor(
        private abonnementService: AbonnementService,
        private membreService: MembreService,
    ) {}

    //ngOnInit charge la liste des membres et des abonnements depuis les services correspondants, 
    //et initialise le champ de sélection du membre dans le formulaire d'ajout.
    async ngOnInit(): Promise<void> {
        this.membres.set(await this.membreService.lister());
        if (this.membres().length > 0) this.nouveauMembreId.set(this.membres()[0].id);
        await this.charger();
    }

    //charger est une méthode qui met à jour la liste des abonnements en appelant le service d'abonnement.
    //This.liste.set(...) met à jour la valeur du signal liste, ce qui déclenche une mise à jour de l'interface utilisateur pour refléter les changements.
    //donc le this. en général est utilisé pour accéder aux propriétés et méthodes de la classe actuelle, tandis que le .set() est une méthode spécifique aux signaux d'Angular pour mettre à jour leur valeur.
    async charger(): Promise<void> {
        this.liste.set(await this.abonnementService.lister());
    }

    //nomMembre est une méthode qui retourne le nom complet d'un membre en fonction de son ID.
    nomMembre(id: number): string {
        const m = this.membres().find((x) => x.id === id);
        return m ? `${m.prenom} ${m.nom}` : '#' + id;
    }

    //ajouter est une méthode qui ajoute un nouvel abonnement en utilisant les valeurs des champs du formulaire d'ajout.
    //Elle vérifie d'abord que les champs de date de début et de fin ne sont pas vides, puis elle appelle le service d'abonnement pour ajouter le nouvel abonnement avec les données fournies.
    async ajouter(): Promise<void> {
        if (this.nouvelleDateDebut() === '' || this.nouvelleDateFin() === '') return;
        await this.abonnementService.ajouter({
            type: this.nouveauType(),
            prix: this.nouveauPrix(),
            dateDebut: new Date(this.nouvelleDateDebut()).toISOString(),
            dateFin: new Date(this.nouvelleDateFin()).toISOString(),
            membreId: this.nouveauMembreId(),
        });
        await this.charger();
    }

    //supprimer est une méthode qui supprime un abonnement en fonction de son ID.
    //Elle affiche d'abord une boîte de confirmation pour s'assurer que l'utilisateur souhaite vraiment supprimer l'abonnement, puis elle appelle le service d'abonnement pour effectuer la suppression.
    //Après la suppression, elle recharge la liste des abonnements pour mettre à jour l'interface utilisateur.
    async supprimer(id: number): Promise<void> {
        if (!confirm('Supprimer cet abonnement ?')) return;
        await this.abonnementService.supprimer(id);
        await this.charger();
    }
}
