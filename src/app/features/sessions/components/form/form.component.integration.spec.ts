import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
// import { BrowserAnimationsModule } from '@angular/platform-browser/animations'; --- IGNORE ---
import { NoopAnimationsModule } from '@angular/platform-browser/animations'; // désactivé les animations pour les tests

import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { FormComponent } from './form.component';
import { SessionService } from 'src/app/services/session.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpClientModule } from '@angular/common/http';
import { TeacherService } from 'src/app/services/teacher.service';
import { Router, ActivatedRoute, convertToParamMap } from '@angular/router';

describe('FormComponent (Integration)', () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;
  let httpMock: HttpTestingController;
  let sessionService: SessionService;
  let router: Router;
  let route: ActivatedRoute;
  let snackBar: MatSnackBar;

  const mockTeacherService = {
    all: () => of([
      { id: 1, name: 'Professeur Mock 1' },
      { id: 2, name: 'Professeur Mock 2' }
    ])
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FormComponent],
      imports: [
        RouterTestingModule.withRoutes([{ path: 'sessions', component: FormComponent }]),
        HttpClientTestingModule,
        HttpClientModule,
        MatCardModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        MatSelectModule,
        // BrowserAnimationsModule,
        NoopAnimationsModule
      ],
      providers: [
        SessionService,
        MatSnackBar,
        { provide: TeacherService, useValue: mockTeacherService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
    snackBar = TestBed.inject(MatSnackBar);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // ✅ TEST 1 : Chargement des données (GET)
  it('should fetch session details from API and fill the form', fakeAsync(() => {
    sessionService.sessionInformation = { admin: true } as any;

    Object.defineProperty(router, 'url', { value: '/sessions/update/123' });
    Object.defineProperty(route, 'snapshot', {
      value: { paramMap: convertToParamMap({ id: '123' }) }
    });

    fixture.detectChanges(); // ngOnInit()

    const sessionReq = httpMock.expectOne(req => req.url.includes('session/123'));
    expect(sessionReq.request.method).toBe('GET');

    sessionReq.flush({
      id: 123,
      name: 'Yoga Integration',
      date: '2025-10-16',
      teacher_id: 1,
      description: 'Cours test',
      users: []
    });

    tick();
    jest.spyOn(router, 'navigate').mockResolvedValue(true as any);
    fixture.detectChanges();

    expect(component.sessionForm?.value.name).toBe('Yoga Integration');
    expect(component.sessionForm?.value.teacher_id).toBe(1);
  }));

  // ✅ TEST 2 : Création d'une nouvelle session (POST)
  it('should create session when form is submitted', fakeAsync(() => {
    // Prépare un utilisateur admin
    sessionService.sessionInformation = { admin: true } as any;
    Object.defineProperty(router, 'url', { value: '/sessions/create' });
    fixture.detectChanges();

    // Remplit le formulaire
    component.sessionForm?.setValue({
      name: 'Test Session',
      date: '2025-10-10',
      teacher_id: 5,
      description: 'Super cours'
    });

    // Espionne snackbar + navigation
    const snackSpy = jest.spyOn(snackBar, 'open');
    const navSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true as any);

    // Soumet le formulaire
    component.submit();
    fixture.detectChanges();

    // Vérifie que la requête HTTP POST est envoyée
    const req = httpMock.expectOne('api/session');
    expect(req.request.method).toBe('POST');

    // Simule la réponse API
    req.flush({ id: 123 });

    // Libère les timers liés au Snackbar
    flush();

    // Vérifie le message + redirection
    expect(snackSpy).toHaveBeenCalledWith('Session created !', 'Close', { duration: 3000 });
    expect(navSpy).toHaveBeenCalledWith(['sessions']);
  }));

  // ✅ TEST 3 : Mise à jour d'une session existante (PUT)
  it('should update session when form is submitted in update mode', fakeAsync(() => {
    // Simule un utilisateur admin
    sessionService.sessionInformation = { admin: true } as any;

    // Force le mode update + paramètre id
    Object.defineProperty(router, 'url', { value: '/sessions/update/123' });
    Object.defineProperty(route, 'snapshot', {
      value: { paramMap: convertToParamMap({ id: '123' }) }
    });

    // Espionne navigation + snackbar
    const snackSpy = jest.spyOn(snackBar, 'open');
    const navSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true as any);

    // Déclenche ngOnInit()
    fixture.detectChanges();

    // Intercepte la requête GET des détails
    const detailReq = httpMock.expectOne('api/session/123');
    expect(detailReq.request.method).toBe('GET');

    // Simule la réponse API GET
    detailReq.flush({
      id: 123,
      name: 'Old Session',
      date: '2025-10-15',
      teacher_id: 1,
      description: 'Ancienne séance',
      users: []
    });

    tick();
    fixture.detectChanges();

    // Modifie le formulaire
    component.sessionForm?.setValue({
      name: 'Updated Yoga',
      date: '2025-10-25',
      teacher_id: 2,
      description: 'Nouvelle description'
    });

    // Envoie le formulaire
    component.submit();
    fixture.detectChanges();

    // Intercepte la requête PUT
    const updateReq = httpMock.expectOne('api/session/123');
    expect(updateReq.request.method).toBe('PUT');

    // Simule la réponse API PUT
    updateReq.flush({ id: 123 });

    tick();
    flush();

    // Vérifie affichage et redirection
    expect(snackSpy).toHaveBeenCalledWith('Session updated !', 'Close', { duration: 3000 });
    expect(navSpy).toHaveBeenCalledWith(['sessions']);
  }));

  // ✅ TEST 4 : Redirection si utilisateur non-admin
  it('should redirect if user is not admin', fakeAsync(() => {
    sessionService.sessionInformation = { admin: false } as any;
    const navSpy = jest.spyOn(router, 'navigate');
    Object.defineProperty(router, 'url', { value: '/sessions/create' });

    jest.spyOn(router, 'navigate').mockResolvedValue(true as any);
    fixture.detectChanges();
    component.ngOnInit();

    tick();

    expect(navSpy).toHaveBeenCalledWith(['/sessions']);
  }));
});
