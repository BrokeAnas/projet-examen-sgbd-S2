import { Injectable } from '@angular/core';
import { Inscription } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class InscriptionService {
    constructor(private electron: ElectronService) {}

    inscrire(membreId: number, seanceId: number): Promise<Inscription> {
        return this.electron.getApi().inscrire(membreId, seanceId);
    }

    desinscrire(membreId: number, seanceId: number): Promise<void> {
        return this.electron.getApi().desinscrire(membreId, seanceId);
    }

    marquerPresence(membreId: number, seanceId: number, presence: boolean): Promise<Inscription> {
        return this.electron.getApi().marquerPresence(membreId, seanceId, presence);
    }
}
