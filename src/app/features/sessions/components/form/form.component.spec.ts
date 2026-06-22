import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router, ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Location } from '@angular/common';
import { NgZone } from '@angular/core';
import { of } from 'rxjs';

import { FormComponent } from './form.component';
import { SessionService } from 'src/app/services/session.service';
import { SessionApiService } from '../../services/session-api.service';
import { TeacherService } from 'src/app/services/teacher.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('FormComponent', () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;
  let router: Router;
  let location: Location;
  let ngZone: NgZone;
  let httpMock: HttpTestingController;
  let sessionApi: SessionApiService;

  // --------------------------
  // 🧩 Mocks des services
  // --------------------------
  const mockActivatedRoute = {
    snapshot: {
      paramMap: {
        get: jest.fn().mockReturnValue('123')
      }
    }
  };

  const mockSnackBar = {
    open: jest.fn()
  };

  const mockSessionService = {
    sessionInformation: { admin: true }
  };

  const mockSessionApiService = {
    create: jest.fn().mockReturnValue(of({})),
    update: jest.fn().mockReturnValue(of({})),
    detail: jest.fn().mockReturnValue(of({
      id: 123,
      name: 'Yoga Test',
      date: '2025-10-16',
      teacher_id: 10,
      description: 'Cours test',
      users: []
    }))
  };

  const mockTeacherService = {
    all: jest.fn().mockReturnValue(of([]))
  };

  // --------------------------
  // ⚙️ Configuration du TestBed
  // --------------------------
  beforeEach(async () => {
    // 🧱 Prépare le module de test avec les dépendances nécessaires
    await TestBed.configureTestingModule({
      imports: [
        // Fournit un router de test avec une route simulée
        RouterTestingModule.withRoutes([
          { path: 'sessions', component: FormComponent }
        ]),
        HttpClientTestingModule,
        HttpClientModule,
        MatCardModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        MatSelectModule,
        BrowserAnimationsModule
      ],
      declarations: [FormComponent],
      providers: [
        // Injection des mocks pour remplacer les vrais services
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: MatSnackBar, useValue: mockSnackBar },
        { provide: SessionService, useValue: mockSessionService },
        { provide: SessionApiService, useValue: mockSessionApiService },
        { provide: TeacherService, useValue: mockTeacherService }
      ]
    }).compileComponents();

    // 🧩 Création du composant à tester
    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;

    // Création des instances des services mockés
    sessionApi = TestBed.inject(SessionApiService);
    httpMock = TestBed.inject(HttpTestingController);

    // 🔍 Injection des dépendances Angular de test
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    ngZone = TestBed.inject(NgZone);

    // 🔄 Détection initiale des changements
    fixture.detectChanges();
  });

  // --------------------------
  // 🔹 TESTS UNITAIRES
  // --------------------------

  // 🧪 Vérifie que le composant est bien créé
  it('should create the component', () => {
    // Vérifie que l’instance du composant existe
    expect(component).toBeTruthy();
  });

  // 🧪 Vérifie la redirection d’un utilisateur non-admin vers /sessions
  it('should redirect non-admin users to /sessions', fakeAsync(() => {
    // Simule un utilisateur non administrateur
    (mockSessionService.sessionInformation as any).admin = false;

    // Exécute le code de redirection dans la zone Angular
    ngZone.run(() => {
      component.ngOnInit(); // Initialise le composant
      tick(); // Simule le temps asynchrone
    });

    // Vérifie que la redirection a bien eu lieu
    expect(location.path()).toBe('/sessions');

    // ✅ Restaure l’état admin
    (mockSessionService.sessionInformation as any).admin = true;
  }));

  // 🧪 Vérifie l’initialisation du formulaire en mode création
  it('should initialize form for creation when URL does not contain "update"', () => {
    // Simule une URL correspondant à la création
    jest.spyOn(router, 'url', 'get').mockReturnValue('/sessions/create');

    // Appelle la méthode d’initialisation
    component.ngOnInit();

    // Vérifie que le mode création est activé
    expect(component.onUpdate).toBe(false);
    // Vérifie que le formulaire est bien créé
    expect(component.sessionForm).toBeDefined();
  });

  // 🧪 Vérifie l’initialisation du formulaire en mode mise à jour
  it('should initialize form with session data when URL contains "update"', fakeAsync(() => {
    // Force une URL avec "update"
    jest.spyOn(router, 'url', 'get').mockReturnValue('/sessions/update/123');

    // Exécute ngOnInit dans la zone Angular
    ngZone.run(() => {
      component.ngOnInit();
      tick();
    });

    // Vérifie que le composant est bien en mode mise à jour
    expect(component.onUpdate).toBe(true);
    // Vérifie que la méthode detail() du service a été appelée
    expect(mockSessionApiService.detail).toHaveBeenCalledWith('123');
  }));

  // 🧪 Vérifie que tous les champs requis sont présents dans le formulaire
  it('should initialize all required form controls', () => {
    // Initialise le composant
    component.ngOnInit();

    // Liste des champs attendus
    const controls = ['name', 'date', 'teacher_id', 'description'];

    // Vérifie que chaque champ est bien présent
    controls.forEach(control => {
      expect(component.sessionForm?.controls[control]).toBeDefined();
    });
  });

  // 🧪 Vérifie le comportement de submit() en mode création
  it('should call create() and navigate when submitting in creation mode', fakeAsync(() => {
    // Place le composant en mode création
    component.onUpdate = false;

    // Simule une navigation réussie
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // Crée un formulaire valide
    component.sessionForm = component['fb'].group({
      name: 'Yoga Test',
      teacher_id: 1,
      date: '2025-10-16',
      description: 'Super cours'
    });

    // Espionne la méthode create()
    const createSpy = jest.spyOn(mockSessionApiService, 'create').mockReturnValue(of({}));

    // Exécute la méthode dans la zone Angular
    ngZone.run(() => {
      component.submit(); // Appelle la méthode à tester
      tick(); // Simule le délai asynchrone
    });

    // Vérifie que la méthode create() a bien été appelée
    expect(createSpy).toHaveBeenCalled();
    // Vérifie que le message de succès s’affiche
    expect(mockSnackBar.open).toHaveBeenCalledWith('Session created !', 'Close', { duration: 3000 });
  }));

  // 🧪 Vérifie le comportement de submit() en mode mise à jour
  it('should call update() and navigate when submitting in update mode', fakeAsync(() => {
    // Active le mode mise à jour
    component.onUpdate = true;
    (component as any).id = '123';

    // Simule la navigation
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // Définit un formulaire valide
    component.sessionForm = component['fb'].group({
      name: 'Yoga Update',
      date: '2025-10-16',
      teacher_id: 10,
      description: 'Mise à jour test'
    });

    // Espionne la méthode update()
    const updateSpy = jest.spyOn(mockSessionApiService, 'update').mockReturnValue(of({}));

    // Exécute la méthode dans la zone Angular
    ngZone.run(() => {
      component.submit(); // Appelle la méthode à tester
      tick();
    });

    // Vérifie que update() a été appelée avec les bons paramètres
    expect(updateSpy).toHaveBeenCalledWith('123', expect.any(Object));
    // Vérifie que le message de succès est affiché
    expect(mockSnackBar.open).toHaveBeenCalledWith('Session updated !', 'Close', { duration: 3000 });
  }));

  // 🧪 Vérifie la récupération de la valeur du formulaire avant l’envoi
  it('should correctly extract sessionForm value before passing it to create()', fakeAsync(() => {
    // Mode création
    component.onUpdate = false;
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // Définit un formulaire complet
    component.sessionForm = component['fb'].group({
      name: 'Test Session',
      date: '2025-10-16',
      teacher_id: 5,
      description: 'Cours test'
    });

    // Espionne la méthode create()
    const createSpy = jest.spyOn(mockSessionApiService, 'create').mockReturnValue(of({}));

    // Exécute la méthode dans la zone Angular
    ngZone.run(() => {
      component.submit();
      tick();
    });

    // Vérifie que la bonne valeur du formulaire est envoyée au service
    expect(createSpy).toHaveBeenCalledWith({
      name: 'Test Session',
      date: '2025-10-16',
      teacher_id: 5,
      description: 'Cours test'
    });

    // Vérifie que le message de succès est affiché
    expect(mockSnackBar.open).toHaveBeenCalledWith('Session created !', 'Close', { duration: 3000 });
  }));

  // Vérifie que le bouton submit est désactivé si le formulaire est invalide
  it('should have submit button disabled when form is invalid', () => {
    // Initialise le composant
    component.ngOnInit();

    // Récupère l’élément du bouton submit
    const compiled = fixture.nativeElement as HTMLElement;
    const submitButton = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;

    // Vérifie que le formulaire est invalide au départ
    expect(component.sessionForm?.invalid).toBe(true);
    // Vérifie que le bouton est désactivé
    expect(submitButton.disabled).toBe(true);

    // Remplit le formulaire avec des valeurs valides
    component.sessionForm?.setValue({
      name: 'Valid Name',
      date: '2025-10-16',
      teacher_id: 1,
      description: 'Valid description'
    });

    // Déclenche la détection des changements pour mettre à jour le DOM
    fixture.detectChanges();

    // Vérifie que le formulaire est maintenant valide
    expect(component.sessionForm?.valid).toBe(true);
    // Vérifie que le bouton est activé
    expect(submitButton.disabled).toBe(false);
  });

  // --------------------------
  // ✅ Test spécifique : Vérifie que la valeur extraite du formulaire
  // correspond bien à l'objet envoyé à l'API (ligne : "const session = this.sessionForm?.value as Session;")
  // --------------------------
  it('should correctly extract sessionForm value before passing it to create()', fakeAsync(() => {
    // Force le mode création
    component.onUpdate = false;

    // Simule une navigation réussie
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // Crée un formulaire avec des valeurs de test
    component.sessionForm = component['fb'].group({
      name: 'Test Session',
      date: '2025-10-16',
      teacher_id: 5,
      description: 'Cours test'
    });

    // Espionne l’appel à create()
    const createSpy = jest.spyOn(mockSessionApiService, 'create').mockReturnValue(of({}));

    // Exécute la méthode dans la zone Angular
    ngZone.run(() => {
      component.submit();
      tick();
    });

    // ✅ Vérifie que la valeur extraite du formulaire correspond exactement à celle passée à l'API
    expect(createSpy).toHaveBeenCalledWith({
      name: 'Test Session',
      date: '2025-10-16',
      teacher_id: 5,
      description: 'Cours test'
    });

    // ✅ Vérifie que le message de succès a bien été affiché
    expect(mockSnackBar.open).toHaveBeenCalledWith('Session created !', 'Close', { duration: 3000 });
  }));

  // --------------------------
  // ✅ Test complémentaire : Vérifie que la valeur extraite du formulaire
  // est bien transmise à update() (branche else du submit())
  // --------------------------
  it('should correctly extract sessionForm value before passing it to update()', fakeAsync(() => {
    // Force le mode mise à jour
    component.onUpdate = true;
    (component as any).id = '999';

    // Simule une navigation réussie
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // Crée un formulaire avec des valeurs de test
    component.sessionForm = component['fb'].group({
      name: 'Updated Session',
      date: '2025-11-01',
      teacher_id: 7,
      description: 'Mise à jour de test'
    });

    // Espionne l’appel à update()
    const updateSpy = jest.spyOn(mockSessionApiService, 'update').mockReturnValue(of({}));

    // Exécute la méthode dans la zone Angular
    ngZone.run(() => {
      component.submit();
      tick();
    });

    // ✅ Vérifie que la valeur extraite du formulaire correspond exactement à celle passée à update()
    expect(updateSpy).toHaveBeenCalledWith('999', {
      name: 'Updated Session',
      date: '2025-11-01',
      teacher_id: 7,
      description: 'Mise à jour de test'
    });

    // ✅ Vérifie que le message de succès a bien été affiché
    expect(mockSnackBar.open).toHaveBeenCalledWith('Session updated !', 'Close', { duration: 3000 });
  }));


  // ✅ Test de la branche "sessionForm undefined" du submit()
  // --------------------------
  it('should handle submit() when sessionForm is undefined (calls create with undefined)', fakeAsync(() => {
    // 🧼 Réinitialise les mocks
    jest.clearAllMocks();

    // Force sessionForm à être undefined
    (component as any).sessionForm = undefined;
    component.onUpdate = false;

    // ⚙️ Espions des appels
    const createSpy = jest.spyOn(mockSessionApiService, 'create').mockReturnValue(of({}));
    const updateSpy = jest.spyOn(mockSessionApiService, 'update').mockReturnValue(of({}));

    // 🧩 Exécute submit()
    ngZone.run(() => {
      component.submit();
      tick();
    });

    // ✅ Vérifie que create() est bien appelée (car pas de garde dans le code)
    expect(createSpy).toHaveBeenCalledWith(undefined);
    // ✅ Vérifie que update() n’est pas appelée
    expect(updateSpy).not.toHaveBeenCalled();
  }));
});