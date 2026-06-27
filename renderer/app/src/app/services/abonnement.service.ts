import { Injectable } from '@angular/core';
import { Abonnement, CreerAbonnementInput } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class AbonnementService {
    constructor(private electron: ElectronService) {}

    //Lister les abonnements existants en appelant la méthode listerAbonnements() de l'API Electron. 
    //Cette méthode retourne une promise qui se résout avec un tableau d'objets Abonnement.
    lister(): Promise<Abonnement[]> {
        //Appel de la méthode listerAbonnements() de l'API Electron pour récupérer la liste des abonnements 
        // grace à la méthode getApi() de l'instance ElectronService.
        return this.electron.getApi().listerAbonnements();
    }

    ajouter(data: CreerAbonnementInput): Promise<Abonnement> {
        return this.electron.getApi().ajouterAbonnement(data);
    }

    supprimer(id: number): Promise<void> {
        return this.electron.getApi().supprimerAbonnement(id);
    }
}