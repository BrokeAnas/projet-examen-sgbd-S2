import { Injectable } from '@angular/core';
import { Seance, CreerSeanceInput } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class SeanceService {
    constructor(private electron: ElectronService) {}

    lister(): Promise<Seance[]> {
        return this.electron.getApi().listerSeances();
    }

    ajouter(data: CreerSeanceInput): Promise<Seance> {
        return this.electron.getApi().ajouterSeance(data);
    }

    supprimer(id: number): Promise<void> {
        return this.electron.getApi().supprimerSeance(id);
    }
}
