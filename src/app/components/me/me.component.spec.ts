import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SessionService } from 'src/app/services/session.service';
import { MeComponent } from './me.component';
import { Router } from '@angular/router';
import { UserService } from 'src/app/services/user.service';
import { of } from 'rxjs';

describe('MeComponent', () => {
  let component: MeComponent;
  let fixture: ComponentFixture<MeComponent>;
  let snackBar: MatSnackBar;
  let compiled: HTMLElement;

  // --------------------------------------
  // 🔹 Mocks des dépendances
  // --------------------------------------

  // Mock de SessionService
  const mockSessionService = {
    //  Ajout des propriétés utilisées dans le composant
    sessionInformation: {
      admin: true,
      id: 1
    },
    // Ajout des méthodes utilisées dans le composant
    logOut: jest.fn()
  };

  // Mock de UserService → doit retourner un "observable-like"
  const mockUserService = {
    // Ajout des méthodes utilisées dans le composant
    getById: jest.fn().mockReturnValue({
      subscribe: (cb: any) => cb({ id: 1, firstName: 'John', lastName: 'Doe' })
    }),
    delete: jest.fn().mockReturnValue({
      subscribe: (cb: any) => cb({})
    })
  };

  // Mock du Router Angular
  const mockRouter = {
    // Ajout des méthodes utilisées dans le composant
    navigate: jest.fn().mockResolvedValue(true)
  };

  // Mock de MatSnackBar basé sur le vrai module
  const mockSnackBar = {
    // Ajout des méthodes utilisées dans le composant
    open: jest.fn().mockReturnValue({
      onAction: () => ({ subscribe: () => {} })
    })
  };

  // --------------------------------------
  // 🔹 Configuration du TestBed
  // --------------------------------------
  beforeEach(async () => {
    // Réinitialiser les mocks pour ne pas polluer les tests entre eux
    jest.clearAllMocks();

    // Configuration du module de test
    await TestBed.configureTestingModule({
      declarations: [MeComponent],
      imports: [
        HttpClientModule,
        MatSnackBarModule,
        MatCardModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule
      ],
      providers: [
        { provide: SessionService, useValue: mockSessionService },
        { provide: UserService, useValue: mockUserService },
        { provide: Router, useValue: mockRouter },
        { provide: MatSnackBar, useValue: mockSnackBar }
      ]
    }).compileComponents();

    // 🧠 Important : le mock est prêt AVANT la création du composant
    fixture = TestBed.createComponent(MeComponent);
    component = fixture.componentInstance;
    snackBar = TestBed.inject(MatSnackBar);
    compiled = fixture.nativeElement as HTMLElement;

    // ⚠️ Déclenche ngOnInit() => userService.getById() est déjà mocké
    fixture.detectChanges();
  });

  // --------------------------------------
  // 🔹 Tests unitaires
  // --------------------------------------

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // Test de la méthode ngOnInit
  it('should load user on ngOnInit', () => {
    const spyGetById = jest.spyOn(mockUserService, 'getById');

    component.ngOnInit(); // appelé manuellement ici pour plus de contrôle

    expect(spyGetById).toHaveBeenCalledWith('1');
    expect(component.user).toEqual({ id: 1, firstName: 'John', lastName: 'Doe' });
  });

  // Test de la méthode back
  it('should go back in history', () => {
    const spyBack = jest.spyOn(window.history, 'back').mockImplementation(() => {});
    component.back();
    expect(spyBack).toHaveBeenCalled();
    spyBack.mockRestore();
  });

  // Test de la méthode delete()
  it('should delete user, log out, navigate home and show snackbar', () => {
    const spyDelete = jest.spyOn(mockUserService, 'delete');
    const spyLogOut = jest.spyOn(mockSessionService, 'logOut');
    const spyNavigate = jest.spyOn(mockRouter, 'navigate');
    const spyOpen = jest.spyOn(snackBar, 'open');

    component.delete();

    // ✅ Vérifie les appels corrects
    expect(spyDelete).toHaveBeenCalledWith('1');
    expect(spyLogOut).toHaveBeenCalled();
    expect(spyNavigate).toHaveBeenCalledWith(['/']);
    expect(spyOpen).toHaveBeenCalledWith(
      'Your account has been deleted !',
      'Close',
      { duration: 3000 }
    );
  });

  // ----------------------------
  // Helper pour simuler un utilisateur
  // ----------------------------
  function mockUserData(isAdmin = false) {
    return {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@email.com',
      admin: isAdmin,
      createdAt: '2024-10-10T12:00:00Z',
      updatedAt: '2025-10-10T12:00:00Z',
    };
  }

  // ----------------------------
  // 🔹 Test 1 : affichage du nom complet
  // ----------------------------
  it('should display full name correctly', () => {
    // 🔹 Simule un utilisateur
    mockUserService.getById.mockReturnValue(of(mockUserData()));

    // 🔹 Relance le cycle de détection
    component.ngOnInit();
    fixture.detectChanges();

    const nameElement = compiled.querySelector('.user-fullname');
    // Vérifie que l'élément existe
    expect(nameElement).not.toBeNull();
    // 🔹 Permet d'ignorer la casse
    const text = nameElement!.textContent?.toLowerCase() || '';
    // ✅ Vérifie que l'email est bien affiché
    expect(text).toContain('john doe');
  });

  // ----------------------------
  // 🔹 Test 2 : affichage de l’email
  // ----------------------------
  it('should display user email', () => {
    // 🔹 Simule un utilisateur
    mockUserService.getById.mockReturnValue(of(mockUserData()));

    // 🔹 Relance le cycle de détection
    component.ngOnInit();
    fixture.detectChanges();

    const nameElement = compiled.querySelector('.user-email');
    // Vérifie que l'élément existe
    expect(nameElement).not.toBeNull();
    // 🔹 Permet d'ignorer la casse
    const text = nameElement!.textContent?.toLowerCase() || '';
    // ✅ Vérifie que l'email est bien affiché
    expect(text).toContain('john.doe@email.com');
  });

  // ----------------------------
  // 🔹 Test 3 : affichage des dates formatées
  // ----------------------------
  it('should display created and updated dates', () => {
    // 🔹 Simule un utilisateur
    mockUserService.getById.mockReturnValue(of(mockUserData()));

    // 🔹 Relance le cycle de détection
    component.ngOnInit();
    fixture.detectChanges();

    const createdAtElement = compiled.querySelector('.created-at');
    // Vérifie que l'élément existe
    expect(createdAtElement).not.toBeNull();
    // 🔹 Permet d'ignorer la casse
    const text = createdAtElement!.textContent?.toLowerCase() || '';
    // ✅ Vérifie que created at est bien affiché
    expect(text).toContain('2024'); // createdAt

    const updatedAtElement = compiled.querySelector('.updated-at');
    // Vérifie que l'élément existe
    expect(updatedAtElement).not.toBeNull();
    // 🔹 Permet d'ignorer la casse
    const text2 = updatedAtElement!.textContent?.toLowerCase() || '';
    // ✅ Vérifie que updated at est bien affiché
    expect(text2).toContain('2025'); // updatedAt
  });

  // ----------------------------
  // 🔹 Test 4 : affiche "You are admin" si admin
  // ----------------------------
  it('should display "You are admin" if the user is admin and not display Delete button', () => {
    // 🧩 On simule un utilisateur administrateur
    mockUserService.getById.mockReturnValue(of(mockUserData(true)));

    // 🔁 On relance la détection de changement après mise à jour des données
    component.ngOnInit();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const textContent = compiled.textContent;

    // ✅ Vérifie que le texte apparaît bien
    expect(textContent).toContain('You are admin');

    // ✅ Vérifie que le bouton delete n'est pas affiché
    const button = compiled.querySelector('.delete-btn');
    expect(button).toBeNull();
  });
  
  // Test du bouton delete dans le template et du texte "You are admin" si user non-admin
  it('should NOT display "You are admin", delete user, log out, navigate home and show snackbar when delete button is clicked if the user is not admin', () => {
    // 🧩 Simule un utilisateur non-admin pour que le bouton soit visible
    mockUserService.getById.mockReturnValue(of(mockUserData(false)));

    // Recrée le composant
    fixture = TestBed.createComponent(MeComponent);
    component = fixture.componentInstance;

    // 🧠 Espions pour vérifier les appels
    const spyDeleteMethod = jest.spyOn(component, 'delete');
    const spyUserDelete = jest.spyOn(mockUserService, 'delete');
    const spyLogOut = jest.spyOn(mockSessionService, 'logOut');
    const spyNavigate = jest.spyOn(mockRouter, 'navigate');
    const spySnackBar = jest.spyOn(snackBar, 'open');

    // Initialise le composant et DOM
    component.ngOnInit();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement

    // ✅ Vérifie que le texte n'apparaît PAS
    expect(compiled.textContent).not.toContain('You are admin');

    // Sélectionne le vrai bouton du template
    const button = compiled.querySelector('.delete-btn') as HTMLButtonElement;
    expect(button).not.toBeNull();

    // 🔹 Simule le clic sur le bouton
    button.click();
    fixture.detectChanges(); // propagation des events Angular

    // Vérifie que delete() a été appelé
    expect(spyDeleteMethod).toHaveBeenCalled();

    // Vérifie que userService.delete() a été appelé avec le bon id
    expect(spyUserDelete).toHaveBeenCalledWith('1');

    // Vérifie que sessionService.logOut() a été appelé
    expect(spyLogOut).toHaveBeenCalled();

    // Vérifie que router.navigate(['/']) a été appelé
    expect(spyNavigate).toHaveBeenCalledWith(['/']);

    // Vérifie que le snackBar a été ouvert avec le bon message
    expect(spySnackBar).toHaveBeenCalledWith(
      'Your account has been deleted !',
      'Close',
      { duration: 3000 }
    );
  });
});