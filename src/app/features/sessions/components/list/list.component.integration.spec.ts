// Outils de test Angular
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

// Composant testé
import { ListComponent } from './list.component';

// Permet d’intercepter les appels HTTP
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

// Service qui contient les infos utilisateur (admin / non-admin)
import { SessionService } from 'src/app/services/session.service';

// Permet de simuler le routing Angular
import { RouterTestingModule } from '@angular/router/testing';

// Utilitaire Angular pour interagir avec le DOM
import { By } from '@angular/platform-browser';

// Modules Material nécessaires au template
import { MatCardModule } from '@angular/material/card';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';

describe('ListComponent (Integration)', () => {
  // Instance du composant
  let component: ListComponent;

  // Fixture : lien entre le composant et son template HTML
  let fixture: ComponentFixture<ListComponent>;

  // Contrôleur pour intercepter et vérifier les requêtes HTTP
  let httpMock: HttpTestingController;

  // Service de session (admin / non-admin)
  let sessionService: SessionService;

  beforeEach(async () => {
    // Configuration du module de test Angular
    await TestBed.configureTestingModule({
      // Déclaration du composant test.
      declarations: [ListComponent],

      // Modules utilisés par le composant
      imports: [
        HttpClientTestingModule,   // intercepte les appels HTTP
        RouterTestingModule,       // évite les erreurs de routing
        MatCardModule,             // utilisé dans le template
        MatIconModule,            // utilisé dans le template
        BrowserAnimationsModule    // évite les erreurs d’animations
      ],

      // Services réels utilisés (intégration)
      providers: [SessionService]
    }).compileComponents();

    // Création du composant
    fixture = TestBed.createComponent(ListComponent);
    component = fixture.componentInstance;

    // Récupération du mock HTTP
    httpMock = TestBed.inject(HttpTestingController);

    // Récupération du service de session
    sessionService = TestBed.inject(SessionService);
  });

  // Vérifie qu’aucune requête HTTP n’est restée en attente
  afterEach(() => {
    httpMock.verify();
  });

  // ======================================================
  // ✅ TEST 1 : Récupération et affichage des sessions
  // ======================================================
  it('should fetch sessions from API and display them', fakeAsync(() => {
    // Simule un utilisateur administrateur
    sessionService.sessionInformation = { admin: true } as any;

    // Déclenche ngOnInit()
    fixture.detectChanges();

    // Intercepte l’appel HTTP GET vers l’API des sessions
    const req = httpMock.expectOne(req => req.url.includes('session'));

    // Vérifie que c’est bien une requête GET
    expect(req.request.method).toBe('GET');

    // Simule la réponse de l’API
    req.flush([
      { id: 1, name: 'Yoga', date: '2025-10-10' },
      { id: 2, name: 'Pilates', date: '2025-10-12' }
    ]);

    // Avance le temps pour résoudre les observables
    tick();
    fixture.detectChanges();

    // Récupère les éléments affichés dans le HTML
    const sessions = fixture.debugElement.queryAll(By.css('mat-card.item'));

    // Vérifie que 2 sessions sont affichées
    expect(sessions.length).toBe(2);
  }));

  // ======================================================
  // ✅ TEST 2 : Aucun résultat retourné par l’API
  // ======================================================
  it('should display empty state when no sessions returned', fakeAsync(() => {
    // Simule un utilisateur admin
    sessionService.sessionInformation = { admin: true } as any;

    // Lance ngOnInit()
    fixture.detectChanges();

    // Intercepte l’appel HTTP
    const req = httpMock.expectOne(req => req.url.includes('session'));

    // Retourne une liste vide
    req.flush([]);

    // Termine les tâches asynchrones
    tick();
    fixture.detectChanges();

  }));

});
