import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { expect } from '@jest/globals';

import { SessionService } from 'src/app/services/session.service';
import { LoginComponent } from './login.component';
import { SessionInformation } from 'src/app/interfaces/sessionInformation.interface';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  // ---------------------------------------------------------
  // 🔹 Mocks des dépendances
  // ---------------------------------------------------------

  // Mock du AuthService
  const mockAuthService = {
    login: jest.fn()
  };

  // Mock du SessionService
  const mockSessionService = {
    logIn: jest.fn()
  };

  beforeEach(async () => {
    // 🧹 Réinitialise les mocks avant chaque test
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [
        RouterTestingModule,
        BrowserAnimationsModule,
        HttpClientModule,
        MatCardModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule
      ],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: SessionService, useValue: mockSessionService }
      ]
    }).compileComponents();

    // 🧠 Création du composant
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;

    // 🧠 Récupère l’instance réelle du Router fourni par RouterTestingModule
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate'); // espionne les appels à navigate

     // ⚡ Déclenche le cycle de détection initial
    fixture.detectChanges();
  });

  // ---------------------------------------------------------
  // 🔹 TESTS UNITAIRES DU FORMULAIRE
  // ---------------------------------------------------------

  it('should create', () => {
    // ✅ Vérifie que le composant est bien instancié
    expect(component).toBeTruthy();
  });

  it('should create form with email and password controls', () => {
    // Vérifie que le formulaire et les contrôles existent
    expect(component.form).toBeTruthy();
    expect(component.form instanceof FormGroup).toBeTruthy();

    const emailControl = component.form.get('email');
    const passwordControl = component.form.get('password');

    // Vérifie que les contrôles existent
    expect(emailControl).toBeTruthy();
    expect(passwordControl).toBeTruthy();

    // Vérifie qu’ils sont des FormControl
    expect(emailControl instanceof FormControl).toBeTruthy();
    expect(passwordControl instanceof FormControl).toBeTruthy();

    // Vérifie les validators sont bien présents
    expect(emailControl!.validator).toBeTruthy();
    expect(passwordControl!.validator).toBeTruthy();
  });

  it ('should make the email control required', () => {
    // Récupère le contrôle email
    const control = component.form.get('email');

    // Définit une valeur vide
    control?.setValue('');

    // Vérifie que le contrôle est invalide la valeur vide
    expect(control?.valid).toBeFalsy();
  });
  
  it ('should make the password control required', () => {
    // Récupère le contrôle password
    const control = component.form.get('password');

    // Définit une valeur vide
    control?.setValue('');

    // Vérifie que le contrôle est invalide la valeur vide
    expect(control?.valid).toBeFalsy();
  });

  it ('should make the email control a valid email', () => {
  // Récupère le contrôle email
    const control = component.form.get('email');

    // Définit une valeur invalide
    control?.setValue('invalidEmail');

    // Vérifie que le contrôle est invalide pour une valeur non email
    expect(control?.valid).toBeFalsy();
  });

  it ('should make the password control have a minimum length of 3', () => {
    // Récupère le contrôle password
    const control = component.form.get('password');

    // Définit une valeur trop courte
    control?.setValue('12');

    // Vérifie que le contrôle est invalide pour une valeur trop courte
    expect(control?.valid).toBeFalsy();
  });

  // ---------------------------------------------------------
  // 🔹 TESTS UNITAIRES DE LA MÉTHODE submit()
  // ---------------------------------------------------------

  it('should call authService.login() and navigate on success', () => {
    // 🧩 Données de test simulant la réponse du backend
    const mockResponse: SessionInformation = {
      token: 'abc123',
      type: 'Bearer',
      id: 1,
      username: 'johndoe',
      firstName: 'John',
      lastName: 'Doe',
      admin: false
    };

    // 🧠 Récupère le Router et espionne la méthode navigate
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // 🧠 Simule une réponse réussie du service AuthService
    mockAuthService.login.mockReturnValue(of(mockResponse));

    // 📝 Remplit le formulaire avec des valeurs valides
    component.form.setValue({ email: 'test@test.com', password: '1234' });

    // ⚡ Exécute la méthode submit()
    component.submit();

    // ✅ Vérifie les appels attendus
    expect(mockAuthService.login).toHaveBeenCalledWith({
      email: 'test@test.com',
      password: '1234'
    });

    // Vérifie que la session a été enregistrée
    expect(mockSessionService.logIn).toHaveBeenCalledWith(mockResponse);

    // Vérifie la navigation vers /sessions
    expect(navigateSpy).toHaveBeenCalledWith(['/sessions']);
    expect(component.onError).toBe(false);
  });

  it('should set onError to true if login fails', () => {
    // 🧠 Récupère le Router et espionne la méthode navigate
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // 🧠 Simule une erreur de connexion (Observable en échec)
    mockAuthService.login.mockReturnValue(throwError(() => new Error('Erreur de connexion')));

    // 📝 Remplit le formulaire
    component.form.setValue({ email: 'test@test.com', password: '1234' });

    // ⚡ Exécute la méthode submit()
    component.submit();

    // ✅ Vérifie que onError passe à true
    expect(component.onError).toBe(true);

    // ❌ Vérifie que ni la session ni la navigation n’ont été appelées
    expect(mockSessionService.logIn).not.toHaveBeenCalled();

    // Vérifie que la navigation n’a pas eu lieu
    expect(navigateSpy).not.toHaveBeenCalled();
    expect(component.onError).toBe(true);
  });

  // ---------------------------------------------------------
  // 🔹 TESTS UNITAIRES DU TEMPLATE HTML (BOUTON SUBMIT)
  // ---------------------------------------------------------

  it('should disable the submit button when form is invalid', () => {
    // 🧠 Récupère le bouton dans le template
    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;

    // 🔹 Formulaire vide → invalide
    component.form.setValue({ email: '', password: '' });
    fixture.detectChanges();

    // ✅ Vérifie que le bouton est désactivé
    expect(button.disabled).toBe(true);
  });

  it('should enable the submit button when form is valid', () => {
    // 🧠 Récupère le bouton dans le template
    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;

    // 🔹 Formulaire valide
    component.form.setValue({ email: 'valid@email.com', password: '1234' });
    fixture.detectChanges();

    // ✅ Vérifie que le bouton est activé
    expect(button.disabled).toBe(false);
  });
});
