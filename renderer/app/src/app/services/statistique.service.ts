import { Injectable } from '@angular/core';
import { Statistiques } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class StatistiqueService {
    constructor(private electron: ElectronService) {}

    obtenir(): Promise<Statistiques> {
        return this.electron.getApi().obtenirStatistiques();
    }
}
