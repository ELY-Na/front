// register.component.integration.spec.ts
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
// simple comment: modules and utilities for forms and material
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

// simple comment: http testing utilities (gives HttpClient & controller)
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

// simple comment: component and real service under test
import { RegisterComponent } from './register.component';
import { AuthService } from '../../services/auth.service';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { of } from 'rxjs';

describe('RegisterComponent (Integration)', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let component: RegisterComponent;
  let httpMock: HttpTestingController;
  let router: Router;
  let snackBar: MatSnackBar;
  let authService: AuthService;

  // simple comment: configure the TestBed with real AuthService and HttpClientTestingModule
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        RouterTestingModule.withRoutes([{ path: 'login', component: RegisterComponent }]), // dummy route
        HttpClientTestingModule,    // provides HttpClient & HttpTestingController
        MatSnackBarModule,
        NoopAnimationsModule,
        MatCardModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule
      ],
      declarations: [RegisterComponent],
      providers: [
        // AuthService is the real implementation (it injects HttpClient internally)
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    snackBar = TestBed.inject(MatSnackBar);

    fixture.detectChanges();
  });

  // simple comment: cleanup pending http requests after each test
  afterEach(() => {
    httpMock.verify();
  });

  it('should call AuthService.register and redirect to /login on success (integration)', fakeAsync(() => {
    // simple comment: fill the reactive form with valid values
    component.form.setValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@doe.com',
      password: 'password123'
    });

    // simple comment: spy on navigation and snackbar to assert later
    const navSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true as any);
    const snackSpy = jest.spyOn(snackBar, 'open');

    // simple comment: call submit() which will call AuthService.register() -> sends HTTP POST
    component.submit();

    // simple comment: expect a POST to the register endpoint (adjust URL to your API path)
    const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('/register'));
    expect(req.request.method).toBe('POST');

    // simple comment: respond with no body for Observable<void> (flush undefined)
    req.flush(null, { status: 201, statusText: 'Created' });

    // simple comment: allow any timers (Snackbar duration) to complete
    flush();

    // simple comment: assert navigation and snackbar behavior
    expect(snackSpy).not.toHaveBeenCalled(); // register() success calls navigate to /login without snack in your code — adjust if different
    expect(navSpy).toHaveBeenCalledWith(['/login']);
  }));
});
