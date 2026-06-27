import { Injectable } from '@angular/core';
import { Cours, CreerCoursInput } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class CoursService {
    constructor(private electron: ElectronService) {}

    lister(): Promise<Cours[]> {
        return this.electron.getApi().listerCours();
    }

    ajouter(data: CreerCoursInput): Promise<Cours> {
        return this.electron.getApi().ajouterCours(data);
    }

    supprimer(id: number): Promise<void> {
        return this.electron.getApi().supprimerCours(id);
    }
}
