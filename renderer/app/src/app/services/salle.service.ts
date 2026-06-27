import { Injectable } from '@angular/core';
import { Salle, CreerSalleInput } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class SalleService {
    constructor(private electron: ElectronService) {}

    lister(): Promise<Salle[]> {
        return this.electron.getApi().listerSalles();
    }

    ajouter(data: CreerSalleInput): Promise<Salle> {
        return this.electron.getApi().ajouterSalle(data);
    }

    modifier(id: number, data: CreerSalleInput): Promise<Salle> {
        return this.electron.getApi().modifierSalle(id, data);
    }

    supprimer(id: number): Promise<void> {
        return this.electron.getApi().supprimerSalle(id);
    }
}
