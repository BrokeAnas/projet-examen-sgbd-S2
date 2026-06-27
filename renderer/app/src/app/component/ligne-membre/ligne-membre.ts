import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Membre } from '../../../../types/electron';

@Component({
    selector: 'app-ligne-membre',
    imports: [CommonModule, DatePipe, RouterLink],
    templateUrl: './ligne-membre.html',
    styleUrl: './ligne-membre.css',
})

// Composant enfant qui représente une ligne d'un membre dans le tableau des membres.
// Il reçoit un objet Membre du parent via @Input et émet un événement de suppression via @Output.
export class LigneMembre {
    // Donnée reçue du parent
    @Input() membre!: Membre;

    // Événement envoyé au parent quand on clique sur "Supprimer".
    // Le parent reçoit l'id (number) du membre à supprimer.
    @Output() supprime = new EventEmitter<number>();

    onSupprimer(): void {
        this.supprime.emit(this.membre.id);
    }
}
