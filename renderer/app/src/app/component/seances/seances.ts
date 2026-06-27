import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SeanceService } from '../../services/seance.service';
import { CoursService } from '../../services/cours.service';
import { SalleService } from '../../services/salle.service';
import { MembreService } from '../../services/membre.service';
import { InscriptionService } from '../../services/inscription.service';
import { Seance, Cours, Salle, Membre } from '../../../../types/electron';

@Component({
    selector: 'app-seances',
    imports: [CommonModule, FormsModule],
    templateUrl: './seances.html',
    styleUrl: './seances.css',
})
export class Seances implements OnInit {
    liste = signal<Seance[]>([]);
    cours = signal<Cours[]>([]);
    salles = signal<Salle[]>([]);
    membres = signal<Membre[]>([]);

    nouvelleDate = signal('');
    nouveauCoursId = signal(0);
    nouvelleSalleId = signal(0);

    // Pour le select "Inscrire un membre" dans la liste des inscrits
    membreAInscrire = signal(0);

    constructor(
        private seanceService: SeanceService,
        private coursService: CoursService,
        private salleService: SalleService,
        private membreService: MembreService,
        private inscriptionService: InscriptionService,
    ) {}

    async ngOnInit(): Promise<void> {
        await this.chargerTout();
    }

    // En chargeant toutes les données nécessaires dans une seule méthode, 
    // cela permet de centraliser la logique de chargement des données et de s'assurer que toutes les données sont disponibles avant que l'utilisateur n'interagisse avec le composant.
    async chargerTout(): Promise<void> {
        this.cours.set(await this.coursService.lister());
        this.salles.set(await this.salleService.lister());
        this.membres.set(await this.membreService.lister());
        this.liste.set(await this.seanceService.lister());
        if (this.cours().length > 0) this.nouveauCoursId.set(this.cours()[0].id);
        if (this.salles().length > 0) this.nouvelleSalleId.set(this.salles()[0].id);
        if (this.membres().length > 0) this.membreAInscrire.set(this.membres()[0].id);
    }

    // Elle utilise la méthode find pour rechercher le membre correspondant dans la liste des membres, puis retourne son prénom et son nom concaténés.
    // Si aucun membre n'est trouvé avec l'ID donné, elle retourne une chaîne de caractères contenant l'ID précédé d'un dièse (#).
    nomMembre(id: number): string {
        const m = this.membres().find((x) => x.id === id);
        return m ? `${m.prenom} ${m.nom}` : '#' + id;
    }


    // Le champ de date est au format "datetime-local", qui renvoie une chaîne de caractères au format "YYYY-MM-DDTHH:mm". 
    // Pour que Prisma puisse stocker cette date, elle doit être convertie en format ISO, ce qui est fait en créant un nouvel objet Date à partir de la chaîne de caractères et en appelant la méthode toISOString() dessus.
    async ajouter(): Promise<void> {
        if (this.nouvelleDate() === '') return;
        await this.seanceService.ajouter({
            // datetime-local renvoie "2026-05-19T14:30" — converti en ISO pour Prisma
            dateHeure: new Date(this.nouvelleDate()).toISOString(),
            coursId: this.nouveauCoursId(),
            salleId: this.nouvelleSalleId(),
        });
        // Après l'ajout, on recharge la liste des séances pour afficher la nouvelle séance ajoutée.
        this.liste.set(await this.seanceService.lister());
    }

    // La suppression d'une séance entraîne la suppression en cascade de toutes les inscriptions associées à cette séance, d'où l'avertissement dans la confirmation.
    async supprimer(id: number): Promise<void> {
        if (!confirm('Supprimer cette séance ? Les inscriptions disparaissent en cascade.')) return;
        await this.seanceService.supprimer(id);
        this.liste.set(await this.seanceService.lister());
    }


    async inscrire(seanceId: number): Promise<void> {
        if (this.membreAInscrire() === 0) return;
        try {
            await this.inscriptionService.inscrire(this.membreAInscrire(), seanceId);
            this.liste.set(await this.seanceService.lister());
        } catch (e) {
            alert('Ce membre est déjà inscrit à cette séance.');
        }
    }

    async desinscrire(membreId: number, seanceId: number): Promise<void> {
        await this.inscriptionService.desinscrire(membreId, seanceId);
        this.liste.set(await this.seanceService.lister());
    }

    // BasculerPresence est une méthode qui gère le changement de présence d'un membre à une séance en fonction de l'état d'une case à cocher, en interagissant avec le service d'inscription pour mettre à jour les données et en rechargeant la liste des séances pour refléter les changements dans l'interface utilisateur.
    async basculerPresence(membreId: number, seanceId: number, event: Event): Promise<void> {
        const present = (event.target as HTMLInputElement).checked;
        await this.inscriptionService.marquerPresence(membreId, seanceId, present);
        this.liste.set(await this.seanceService.lister());
    }
}
