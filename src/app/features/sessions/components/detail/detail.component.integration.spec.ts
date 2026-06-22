import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { TitleCasePipe, UpperCasePipe } from '@angular/common';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';

import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { DetailComponent } from './detail.component';
import { SessionService } from 'src/app/services/session.service';
import { SessionApiService } from '../../services/session-api.service';
import { TeacherService } from 'src/app/services/teacher.service';

describe('DetailComponent (Integration)', () => {
  let fixture: ComponentFixture<DetailComponent>;
  let httpMock: HttpTestingController;
  let sessionService: SessionService;
  let router: Router;
  let snackBar: MatSnackBar;

  const mockSession = {
    id: 1,
    teacher_id: 10,
    users: [1, 2, 3],
    name: 'Yoga du matin',
    description: 'Une séance de yoga',
    date: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockTeacher = {
    id: 10,
    firstName: 'Alice',
    lastName: 'Durand'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetailComponent],
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        MatCardModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        ReactiveFormsModule,
        NoopAnimationsModule
      ],
      providers: [
        SessionService,
        SessionApiService,
        TeacherService,
        MatSnackBar,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' })
            }
          }
        }
      ]
    }).compileComponents();

    sessionService = TestBed.inject(SessionService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    snackBar = TestBed.inject(MatSnackBar);
  });

  afterEach(() => {
    httpMock.verify();
  });

  /**
   * Initialise le composant avec un utilisateur donné
   * @param admin indique si l’utilisateur est administrateur
   * @param userId identifiant de l’utilisateur connecté
   */
  function createComponent(admin: boolean, userId: number): void {
    sessionService.sessionInformation = {
      id: userId,
      admin
    } as any;

    fixture = TestBed.createComponent(DetailComponent);
    fixture.detectChanges();
  }

  /**
   * Mock les requêtes HTTP initiales du composant :
   * - récupération de la session
   * - récupération du teacher associé
   */
  function mockInitialRequests(): void {
    const reqSession = httpMock.expectOne('api/session/1');
    reqSession.flush(mockSession);

    const reqTeacher = httpMock.expectOne(req =>
      req.url.includes('teacher')
    );
    reqTeacher.flush(mockTeacher);

    tick();
    fixture.detectChanges();
  }

  // =======================================================
  // TEST 1 : affichage des détails de la session
  // =======================================================
  it('should display session details', fakeAsync(() => {
    // utilisateur non admin connecté
    createComponent(false, 1);

    mockInitialRequests();

    const compiled = fixture.nativeElement as HTMLElement;

    const titleCase = new TitleCasePipe();
    const upper = new UpperCasePipe();

    expect(
      compiled.querySelector('.session-name')?.textContent
    ).toContain(titleCase.transform('Yoga du matin'));

    expect(
      compiled.querySelector('.teacher-name')?.textContent
    ).toContain('Alice ' + upper.transform('Durand'));
  }));

  // =======================================================
  // TEST 2 : bouton delete visible pour admin
  // =======================================================
  it('should display delete button for admin', fakeAsync(() => {
    // utilisateur admin connecté
    createComponent(true, 1);

    mockInitialRequests();

    const deleteButton =
      fixture.nativeElement.querySelector('.delete-button');

    expect(deleteButton).toBeTruthy();
  }));

  // =======================================================
  // TEST 3 : bouton delete invisible pour non-admin
  // =======================================================
  it('should not display delete button for non-admin', fakeAsync(() => {
    createComponent(false, 1);

    mockInitialRequests();

    const deleteButton =
      fixture.nativeElement.querySelector('.delete-button');

    expect(deleteButton).toBeNull();
  }));

  // =======================================================
  // TEST 4 : suppression d’une session + navigation
  // =======================================================
  it('should delete session and navigate', fakeAsync(() => {
    // utilisateur admin connecté
    createComponent(true, 1);

    const snackSpy = jest.spyOn(snackBar, 'open');
    const navSpy = jest.spyOn(router, 'navigate')
      .mockResolvedValue(true);

    mockInitialRequests();

    // appel de la méthode delete du composant
    fixture.componentInstance.delete();

    const reqDelete = httpMock.expectOne('api/session/1');

    expect(reqDelete.request.method).toBe('DELETE');

    reqDelete.flush({});

    tick(3000);

    expect(snackSpy).toHaveBeenCalledWith(
      'Session deleted !',
      'Close',
      { duration: 3000 }
    );

    expect(navSpy).toHaveBeenCalledWith(['sessions']);
  }));

  // =======================================================
  // TEST 5 : bouton participer visible si non inscrit
  // =======================================================
  it('should display participate button when user is not participating', fakeAsync(() => {
    // utilisateur 7 absent de la session [1,2,3]
    createComponent(false, 7);

    mockInitialRequests();

    expect(fixture.componentInstance.isParticipate)
      .toBe(false);

    const participateButton =
      fixture.nativeElement.querySelector('.participate-button');

    expect(participateButton).toBeTruthy();
  }));

  // =======================================================
  // TEST 6 : bouton ne plus participer visible si inscrit
  // =======================================================
  it('should display unparticipate button when user is participating', fakeAsync(() => {
    // utilisateur 2 présent dans la session [1,2,3]
    createComponent(false, 2);

    mockInitialRequests();

    expect(fixture.componentInstance.isParticipate)
      .toBe(true);

    const unparticipateButton =
      fixture.nativeElement.querySelector('.unparticipate-button');

    expect(unparticipateButton).toBeTruthy();
  }));

  // =======================================================
  // TEST 7 : fetchSession est appelé à l’initialisation
  // =======================================================
  it('should call fetchSession on init', fakeAsync(() => {
    createComponent(false, 1);

    mockInitialRequests();

    tick();
    fixture.detectChanges();

    expect(fixture.componentInstance.session).toEqual(mockSession);
    expect(fixture.componentInstance.teacher).toEqual(mockTeacher);
  }));

  // // =======================================================
  // // TEST 8 : suppression d’une session via le bouton delete
  // // =======================================================
  it('should call delete method when delete button is clicked', fakeAsync(() => {
    createComponent(true, 1);

    mockInitialRequests();

    const deleteSpy = jest
      .spyOn(fixture.componentInstance, 'delete')
      .mockImplementation(() => {});

    const deleteButton =
      fixture.nativeElement.querySelector('.delete-button');

    deleteButton.click();

    expect(deleteSpy).toHaveBeenCalled();
  }));

});