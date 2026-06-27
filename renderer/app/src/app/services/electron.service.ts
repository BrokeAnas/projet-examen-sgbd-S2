import { Injectable } from '@angular/core';
import { ElectronAPI } from '../../../types/electron';

@Injectable({ providedIn: 'root' })
// Ce service encapsule l'accès à l'API Electron exposée via le preload.
export class ElectronService {
    isElectron(): boolean {
        // window.api est défini uniquement dans Electron, grâce au preload.
        return !!window.api;
    }

    // Retourne l'API Electron, ou lance une erreur si on n'est pas dans Electron.
    getApi(): ElectronAPI {
        if (!this.isElectron()) {
            throw new Error('Application non lancée dans Electron.');
        }
        return window.api;
    }
}
