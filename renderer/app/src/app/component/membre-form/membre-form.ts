// Ce fichier contient le code du composant MembreForm, qui est responsable de l'affichage et de la gestion du formulaire d'ajout ou de modification d'un membre dans l'application Angular.
// Il utilise un formulaire réactif pour gérer les champs du formulaire et leurs validations. 
// Le composant interagit avec le service MembreService pour ajouter ou modifier un membre, et utilise le routeur Angular pour naviguer entre les pages.

import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MembreService } from '../../services/membre.service';

@Component({
    selector: 'app-membre-form',
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './membre-form.html',
    styleUrl: './membre-form.css',
})

export class MembreForm implements OnInit {
    // Signal pour stocker l'ID du membre en cours d'édition. Si null, cela signifie qu'on est en mode création.
    idEdition = signal<number | null>(null);
    form: FormGroup;

    constructor(
        private fb: FormBuilder,
        private membreService: MembreService,
        private router: Router,
        private route: ActivatedRoute,
    ) {
        // Initialiser le formulaire avec les champs requis et leurs validations.
        this.form = this.fb.nonNullable.group({
            nom: ['', Validators.required],
            prenom: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            statut: ['ACTIF', Validators.required],
        });
    }
    //vérifie si un ID de membre est présent dans les paramètres de la route.
    //Si un ID est trouvé, cela signifie que l'utilisateur souhaite modifier un membre existant.
    //Si aucun ID n'est trouvé, le formulaire reste vide pour permettre la création d'un nouveau membre.
    // Le this.route.snapshot.paramMap.get('id') récupère l'ID du membre à partir de l'URL.
    async ngOnInit(): Promise<void> {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            // Si un ID est présent dans l'URL, on est en mode édition.
            this.idEdition.set(Number(id));
            const liste = await this.membreService.lister();
            const m = liste.find((x) => x.id === Number(id));
            if (m) {
                this.form.setValue({
                    nom: m.nom, prenom: m.prenom, email: m.email, statut: m.statut,
                });
            }
        }
    }

    //Elle récupère les données du formulaire et vérifie si on est en mode création ou édition.
    //Si on est en mode création (idEdition est null), elle appelle le service pour ajouter un nouveau membre avec les données du formulaire.
    //Si on est en mode édition (idEdition a une valeur), elle appelle le service pour modifier le membre existant avec l'ID correspondant et les nouvelles données du formulaire.
    //Enfin, après l'ajout ou la modification, elle redirige l'utilisateur vers la liste des membres.
    async enregistrer(): Promise<void> {
        if (this.form.invalid) return;
        const data = this.form.getRawValue();
        const id = this.idEdition();
        if (id === null) {
            await this.membreService.ajouter(data);
        } else {
            await this.membreService.modifier(id, data);
        }
        this.router.navigate(['/membres']);
    }

    //Elle redirige simplement l'utilisateur vers la liste des membres sans enregistrer les modifications.
    annuler(): void {
        this.router.navigate(['/membres']);
    }
}
