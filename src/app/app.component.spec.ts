import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from './services/session.service';
import { AuthService } from './features/auth/services/auth.service';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';

// Angular Material modules utilisés dans le template
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NgZone } from '@angular/core'; // 🆕 Import de NgZone pour gérer la navigation dans la zone Angular

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let ngZone: NgZone; // 🆕 Déclaration de NgZone pour l’utiliser dans les tests

  // ---------------------------------------------------------
  // 🔹 Mocks des dépendances
  // ---------------------------------------------------------
  const mockAuthService = {};

  const mockSessionService = {
    $isLogged: jest.fn().mockReturnValue(of(true)),
    logOut: jest.fn()
  };

  // const mockRouter = {
  //   navigate: jest.fn()
  // };

  // ---------------------------------------------------------
  // 🔹 Configuration du module de test
  // ---------------------------------------------------------
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [
        RouterTestingModule, // Fournit un Router mock avec routes vides
        HttpClientModule,                   // Pour les éventuelles requêtes HttpClient
        MatToolbarModule,                   // Pour <mat-toolbar>
        MatButtonModule,                    // Pour <button mat-button>
        MatIconModule,                      // Pour <mat-icon>
        NoopAnimationsModule                // Pour éviter les erreurs liées aux animations
      ],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: SessionService, useValue: mockSessionService },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    ngZone = TestBed.inject(NgZone); // 🆕 Injection de NgZone depuis le TestBed

    // 🔹 Déclenche la détection de changements pour initialiser le template
    fixture.detectChanges();
  });

  // ---------------------------------------------------------
  // 🔹 TEST DE L'INSTANTIATION DU COMPOSANT
  // ---------------------------------------------------------
  it('should create', () => {
    // ✅ Vérifie que le composant est bien instancié
    expect(component).toBeTruthy();
  });

  // ---------------------------------------------------------
  // 🔹 TEST DE LA MÉTHODE $isLogged
  // ---------------------------------------------------------
  it('should return observable from sessionService.$isLogged', () => {
    const result = component.$isLogged();

    // ✅ Vérifie que la valeur retournée par l'observable est true
    result.subscribe(value => {
      expect(value).toBe(true);
    });

    // ✅ Vérifie que la méthode $isLogged du service a été appelée
    expect(mockSessionService.$isLogged).toHaveBeenCalled();
  });

  // ---------------------------------------------------------
  // 🔹 TEST DE LA MÉTHODE logout
  // ---------------------------------------------------------
  it('should call sessionService.logOut and navigate to ""', () => {
    // 🔹 On récupère le router injecté par RouterTestingModule
    const router = TestBed.inject(Router);
    
    // 🔹 On crée un spy sur la méthode navigate
    const navigateSpy = jest.spyOn(router, 'navigate');

    // 🆕 On exécute la méthode logout à l’intérieur de NgZone
    //    pour éviter le warning "Navigation triggered outside Angular zone"
    ngZone.run(() => {
      component.logout();
    });

    // ✅ Vérifie que logOut du service a été appelé
    expect(mockSessionService.logOut).toHaveBeenCalled();

    // ✅ Vérifie que le router a navigué vers la page d\'accueil
    expect(navigateSpy).toHaveBeenCalledWith(['']);
  });
});
