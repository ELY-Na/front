import { ComponentFixture, fakeAsync, TestBed } from "@angular/core/testing";
import { LoginComponent } from "./login.component";
import { RouterTestingModule } from "@angular/router/testing";
import { MatCardModule } from "@angular/material/card";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { MatIconModule } from "@angular/material/icon";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { ReactiveFormsModule } from "@angular/forms";
import { BrowserAnimationsModule, NoopAnimationsModule } from "@angular/platform-browser/animations";
import { AuthService } from "../../services/auth.service";
import { SessionService } from "src/app/services/session.service";
import { snakeCase } from "cypress/types/lodash";
import { Router } from "@angular/router";
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';



describe('LoginComponent (Integration)', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let sessionService: SessionService;
  let router: Router;
  let snackbar: MatSnackBar;
  
  // ---------------------------------------------------------
  // 🔹 Mocks des dépendances
  // ---------------------------------------------------------

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [
        RouterTestingModule.withRoutes([{ path: 'sessions', component: LoginComponent }]),
        HttpClientTestingModule,
        MatCardModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        NoopAnimationsModule,
        MatSnackBarModule
        // BrowserAnimationsModule
      ]
      // ,
      // providers: [
      //   // { provide: AuthService, useValue: mockAuthService },
      //   // { provide: SessionService, useValue: mockSessionService }
      // ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
    snackbar = TestBed.inject(MatSnackBar);

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });


  it('should call AuthService.login and redirect to /sessions on success (integration)', fakeAsync(() => {
    component.form.setValue({
      email: 'john@doe.com',
      password: 'password123'
    });

    const navigateSpy = jest.spyOn(router, 'navigate');
    const logInSpy = jest.spyOn(sessionService, 'logIn');
    const snackSpy = jest.spyOn(snackbar, 'open');

    component.submit();

  }));


});