import { Injectable, inject } from '@angular/core';
import { Membre, CreerMembreInput } from '../../../types/electron';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class MembreService {
    private electron = inject(ElectronService);

    lister(): Promise<Membre[]> {
        return this.electron.getApi().listerMembres();
    }

    ajouter(data: CreerMembreInput): Promise<Membre> {
        return this.electron.getApi().ajouterMembre(data);
    }

    modifier(id: number, data: CreerMembreInput): Promise<Membre> {
        return this.electron.getApi().modifierMembre(id, data);
    }

    supprimer(id: number): Promise<void> {
        return this.electron.getApi().supprimerMembre(id);
    }

    // Déclenche une transaction Prisma côté Main Process.
    activerSuspendus(): Promise<Membre[]> {
        return this.electron.getApi().activerSuspendus();
    }
}
