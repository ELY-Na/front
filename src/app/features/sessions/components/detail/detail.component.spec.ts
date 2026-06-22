import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterTestingModule } from '@angular/router/testing';
import { expect } from '@jest/globals'; 
import { SessionService } from '../../../../services/session.service';

import { DetailComponent } from './detail.component';
import { Router } from '@angular/router';
import { UserService } from 'src/app/services/user.service';
import { of } from 'rxjs';
import { SessionApiService } from '../../services/session-api.service';
import { TeacherService } from 'src/app/services/teacher.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Component } from '@angular/core';


describe('DetailComponent', () => {
  let component: DetailComponent;
  let fixture: ComponentFixture<DetailComponent>;
  let service: SessionService;
  let snackBar: MatSnackBar;
  let sessionApiService: SessionApiService;


  // --------------------------------------
  // 🔹 Mocks des dépendances
  // --------------------------------------

  // Mock du SessionService - ajout de sessionInformation
  const mockSessionService = {
    sessionInformation: {
      admin: true,
      id: 1
    }
  }

  const mockSessionApiService = {
    detail: jest.fn().mockReturnValue(of({
      id: 1,
      teacher_id: 10,
      users: [1, 2, 3],
      name: 'Yoga du matin'
    })),
    delete: jest.fn().mockReturnValue(of({})),
    participate: jest.fn().mockReturnValue(of({})),
    unParticipate: jest.fn().mockReturnValue(of({}))
  };

  const mockTeacherService = {
    detail: jest.fn().mockReturnValue(of({
      id: 10,
      firstName: 'Alice',
      lastName: 'Durand'
    }))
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

  // Mock de MatSnackBar basé sur le vrai module
  const mockSnackBar = {
    // Ajout des méthodes utilisées dans le composant
    open: jest.fn().mockReturnValue({
      onAction: () => ({ subscribe: () => {} })
    })
  };

  // composant fictif
  @Component({ template: '' })
  class DummyComponent {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([
          { path: 'sessions', component: DummyComponent }
        ]),
        HttpClientModule,
        MatSnackBarModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule
      ],
      declarations: [DetailComponent],
      providers: [
        { provide: SessionService, useValue: mockSessionService },
        { provide: MatSnackBar, useValue: mockSnackBar },
        { provide: UserService, useValue: mockUserService },
        { provide: TeacherService, useValue: mockTeacherService },
        { provide: SessionApiService, useValue: mockSessionApiService }
      ],
    })
      .compileComponents();

    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true); // ✅ Best practice
  
    service = TestBed.inject(SessionService);
    fixture = TestBed.createComponent(DetailComponent);
    snackBar = TestBed.inject(MatSnackBar);
    sessionApiService = TestBed.inject(SessionApiService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // --------------------------------------
  // 🔹 Tests unitaires
  // --------------------------------------

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test de la méthode ngOnInit
  it('should load user on ngOnInit', () => {
    const spy = jest.spyOn<any, any>(component as any, 'fetchSession');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    const spyGetById = jest.spyOn(mockUserService, 'getById');

  });

  // Test de la méthode back
  it('should go back in history', () => {
    const spyBack = jest.spyOn(window.history, 'back').mockImplementation(() => {});
    component.back();
    expect(spyBack).toHaveBeenCalled();
    spyBack.mockRestore();
  });

  // Test de la méthode delete
  it('should delete session and navigate', () => {
    // 🧩 Mock de la méthode delete() du SessionApiService
    mockSessionApiService.delete = jest.fn().mockReturnValue(of({}));

    // const spySnackBar = jest.spyOn(mockSnackBar, 'open');
    const spySnackBar = jest.spyOn(snackBar, 'open');

    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');

    component.delete();

    expect(spySnackBar).toHaveBeenCalledWith('Session deleted !', 'Close', { duration: 3000 });
    expect(navigateSpy).toHaveBeenCalledWith(['sessions']);
  });

  // Test de la méthode participate
  it('should participate in session', () => {
    const spy = jest.spyOn<any, any>(component as any, 'fetchSession');
    component.participate();
    expect(spy).toHaveBeenCalled();
  });

  // Test de la méthode unParticipate
  it('should unParticipate in session', () => {
    const spy = jest.spyOn<any, any>(component as any, 'fetchSession');
    component.unParticipate();
    expect(spy).toHaveBeenCalled();
  });

  it('should fetch session details and teacher, and update properties correctly', () => {
    // 🧩 Données factices
    const mockSession = {
      id: 123,
      name: 'Yoga matin',
      teacher_id: 10,
      users: [1, 2, 3]
    };
    const mockTeacher = {
      id: 10,
      firstName: 'Alice',
      lastName: 'Durand'
    };

    // 🧠 Simule les Observables
    mockSessionApiService.detail.mockReturnValue(of(mockSession));
    mockTeacherService.detail.mockReturnValue(of(mockTeacher));

    // ⚡ Appelle la méthode privée via "any"
    (component as any).fetchSession();

    // ✅ Vérifie les appels
    expect(mockSessionApiService.detail).toHaveBeenCalledWith(component.sessionId);
    expect(mockTeacherService.detail).toHaveBeenCalledWith('10');

    // ✅ Vérifie les valeurs mises à jour dans le composant
    expect(component.session).toEqual(mockSession);
    expect(component.teacher).toEqual(mockTeacher);
    expect(component.isParticipate).toBe(true);
  });

});

