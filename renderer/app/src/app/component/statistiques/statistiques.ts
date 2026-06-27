import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatistiqueService } from '../../services/statistique.service';
import { Statistiques as Stats } from '../../../../types/electron';

@Component({
    selector: 'app-statistiques',
    imports: [CommonModule],
    templateUrl: './statistiques.html',
    styleUrl: './statistiques.css',
})

// Le signal data stocke les statistiques obtenues du backend. Il est initialisé à null et mis à jour lorsque les données sont chargées.
export class Statistiques implements OnInit {
    data = signal<Stats | null>(null);

    // Pourcentage de membres actifs : recalculé à partir du signal data.
    // Si les données ne sont pas encore chargées ou si le nombre total de membres est zéro, il retourne 0 pour éviter une division par zéro.
    // Sinon, il calcule le pourcentage en divisant le nombre de membres actifs par le nombre total de membres,
    // puis en multipliant par 100 pour obtenir un pourcentage.
    // Le résultat est arrondi à une décimale pour une présentation plus lisible.
    pourcentageActifs = computed(() => {
        const s = this.data();
        if (!s || s.nombreMembresTotal === 0) return 0;
        return Math.round((s.nombreMembresActifs / s.nombreMembresTotal) * 1000) / 10;
    });

    constructor(private statistiqueService: StatistiqueService) {}

    async ngOnInit(): Promise<void> {
        this.data.set(await this.statistiqueService.obtenir());
    }
}
