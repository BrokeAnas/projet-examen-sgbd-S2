import { Injectable } from '@angular/core';
import { Coach, CreerCoachInput } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class CoachService {
    constructor(private electron: ElectronService) {}

    lister(): Promise<Coach[]> {
        return this.electron.getApi().listerCoachs();
    }

    ajouter(data: CreerCoachInput): Promise<Coach> {
        return this.electron.getApi().ajouterCoach(data);
    }

    modifier(id: number, data: CreerCoachInput): Promise<Coach> {
        return this.electron.getApi().modifierCoach(id, data);
    }

    supprimer(id: number): Promise<void> {
        return this.electron.getApi().supprimerCoach(id);
    }
}
