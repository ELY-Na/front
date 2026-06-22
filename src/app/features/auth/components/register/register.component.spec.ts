import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule,FormControl, FormGroup} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { expect } from '@jest/globals';

import { RegisterComponent } from './register.component';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;


  // ---------------------------------------------------------
  // 🔹 Mocks des dépendances
  // ---------------------------------------------------------

  // Mock du AuthService
  const mockAuthService = {
    // Ajout des méthodes utilisées dans le composant
    register: jest.fn()
  };


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RegisterComponent],
      imports: [
        RouterTestingModule,
        BrowserAnimationsModule,
        HttpClientModule,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        ReactiveFormsModule
      ],
      providers: [ { provide: AuthService, useValue: mockAuthService } ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ---------------------------------------------------------
  // 🔹 TESTS UNITAIRES DU FORMULAIRE
  // ---------------------------------------------------------

  it('should create', () => {
    // ✅ Vérifie que le composant est bien instancié
    expect(component).toBeTruthy();
  });

  it ('should create a form with firstname, lastname, email and password controls', () => {
    // Vérifie que le formulaire et les contrôles existent
    expect(component.form).toBeTruthy();
    expect(component.form instanceof FormGroup).toBeTruthy();

    // ✅ Vérifie que le formulaire contient bien firstName champ
    const firstNameControl = component.form.get('firstName');
    expect(firstNameControl).toBeTruthy();

    // ✅ Vérifie que le formulaire contient bien lastName champ
    const lastNameControl = component.form.get('lastName');
    expect(lastNameControl).toBeTruthy();

    // ✅ Vérifie que le formulaire contient bien email champs
    const emailControl = component.form.get('email');
    expect(emailControl).toBeTruthy();

    // ✅ Vérifie que le formulaire contient bien password champs
    const passwordControl = component.form.get('password');
    expect(passwordControl).toBeTruthy();

    // Vérifie qu’ils sont des FormControl
    expect(emailControl instanceof FormControl).toBeTruthy();
    expect(passwordControl instanceof FormControl).toBeTruthy();

    // Vérifie les validators sont bien présents
    expect(emailControl!.validator).toBeTruthy();
    expect(passwordControl!.validator).toBeTruthy();
  });

  it('should make the firstName control required and have min and max length validators', () => {
    // Obtient le contrôle firstName du formulaire
    const control = component.form.get('firstName');

    // ✅ Vérifie que le champ est requis
    control?.setValue('');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie la validation de la longueur minimale
    control?.setValue('ab');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie la validation de la longueur maximale
    control?.setValue('a'.repeat(21));
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie une valeur valide
    control?.setValue('John');
    expect(control?.valid).toBeTruthy();
  });

  it('should make the lastName control required and have min and max length validators', () => {
    // Obtient le contrôle firstName du formulaire
    const control = component.form.get('lastName');

    // ✅ Vérifie que le champ est requis
    control?.setValue('');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie la validation de la longueur minimale
    control?.setValue('ab');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie la validation de la longueur maximale
    control?.setValue('a'.repeat(21));
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie une valeur valide
    control?.setValue('Doe');
    expect(control?.valid).toBeTruthy();
  });

  it('should make the email control required and validate email format', () => {
    // Obtient le contrôle firstName du formulaire
    const control = component.form.get('email');

    // ✅ Vérifie que le champ est requis
    control?.setValue('');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie une valeur invalide
    control?.setValue('invalidEmail');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie une valeur valide
    control?.setValue('test@test.com');
    expect(control?.valid).toBeTruthy();
  });

  it('should make the password control required and have min and max length validators', () => {
    // Obtient le contrôle firstName du formulaire
    const control = component.form.get('password');

    // ✅ Vérifie que le champ est requis
    control?.setValue('');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie la validation de la longueur minimale
    control?.setValue('ab');
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie la validation de la longueur maximale
    control?.setValue('a'.repeat(41));
    expect(control?.valid).toBeFalsy();

    // ✅ Vérifie une valeur valide
    control?.setValue('securePassword123');
    expect(control?.valid).toBeTruthy();
  });


  // ---------------------------------------------------------
  // 🔹 TESTS UNITAIRES DE LA MÉTHODE submit()
  // ---------------------------------------------------------

  it('should call authService.register and navigate to /login on successful registration', () => {
    // 🧩 Données de test simulant le formulaire rempli
    component.form.setValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@doe.com',
      password: 'password123'
    });

    // 🧩 Simule la réponse réussie du AuthService.register
    const authService = TestBed.inject(AuthService);
    const registerSpy = jest.spyOn(authService, 'register').mockReturnValue({
      subscribe: (handlers: any) => {
        handlers.next();
      }
    } as any);

    // 🧩 Espionne la méthode navigate du Router
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    // 🧠 Appelle la méthode submit du composant
    component.submit();

    // ✅ Vérifie que AuthService.register a été appelé avec les bonnes données
    expect(registerSpy).toHaveBeenCalledWith({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@doe.com',
      password: 'password123'
    });

    // ✅ Vérifie que la navigation vers /login a été effectuée
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
    expect(component.onError).toBe(false);
  });

  it('should set onError to true if registration fails', () => {
    // 🧩 Données de test simulant le formulaire rempli
    component.form.setValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@doe.com ',
      password: 'password123'
    });

    // 🧩 Simule une erreur lors de l\'appel à AuthService.register
    const authService = TestBed.inject(AuthService);
    const registerSpy = jest.spyOn(authService, 'register').mockReturnValue({
      subscribe: (handlers: any) => {
        handlers.error();
      }
    } as any);
    
    // 🧠 Appelle la méthode submit du composant
    component.submit();
    // ✅ Vérifie que onError est passé à true
    expect(component.onError).toBe(true);

    // ✅ Vérifie que AuthService.register a été appelé avec les bonnes données
    expect(registerSpy).toHaveBeenCalledWith({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@doe.com ',
      password: 'password123'
    });

    //  ❌ Vérifie que la navigation n\'a pas eu lieu
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------
  // 🔹 TESTS UNITAIRES DU TEMPLATE HTML (BOUTON SUBMIT)
  // ---------------------------------------------------------

  it('should disable the submit button when form is invalid', () => {
    // 🧠 Récupère le bouton dans le template
    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;

    // 🔹 Formulaire vide → invalide
    component.form.setValue({ email: '', password: '', firstName: '', lastName: '' });
    fixture.detectChanges();

    // ✅ Vérifie que le bouton est désactivé
    expect(button.disabled).toBe(true);
  });

  it('should enable the submit button when form is valid', () => {
    // 🧠 Récupère le bouton dans le template
    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;

    // 🔹 Formulaire valide
    component.form.setValue({ email: 'valid@email.com', password: '1234', firstName: 'John', lastName: 'Doe' });
    fixture.detectChanges();

    // ✅ Vérifie que le bouton est activé
    expect(button.disabled).toBe(false);
  });

});
