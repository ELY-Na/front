import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { LoginRequest } from '../interfaces/loginRequest.interface';
import { RegisterRequest } from '../interfaces/registerRequest.interface';
import { SessionInformation } from 'src/app/interfaces/sessionInformation.interface';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  // ---------------------------------------------------------
  // 🔹 Configuration du module de test
  // ---------------------------------------------------------
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });

    // 🔹 Injection du service et du mock HttpClient
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  // ---------------------------------------------------------
  // 🔹 Vérifie que le service est bien instancié
  // ---------------------------------------------------------
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ---------------------------------------------------------
  // 🔹 TEST DE LA MÉTHODE register()
  // ---------------------------------------------------------
  it('should call POST api/auth/register with correct payload', () => {
    // 🧩 Données simulées pour le register
    const registerData: RegisterRequest = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@doe.com',
      password: 'password123'
    };

    // 🧠 Appel de la méthode register
    service.register(registerData).subscribe(response => {
      // ✅ La réponse doit être undefined (void)
      expect(response).toBeUndefined();
    });

    // 🔹 Vérifie que la requête HTTP a été envoyée correctement
    const req = httpMock.expectOne('api/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(registerData);

    // 🔹 Simule une réponse du serveur
    req.flush(null);
  });

  // ---------------------------------------------------------
  // 🔹 TEST DE LA MÉTHODE login()
  // ---------------------------------------------------------
  it('should call POST api/auth/login and return SessionInformation', () => {
    // 🧩 Données simulées pour le login
    const loginData: LoginRequest = {
      email: 'john@doe.com',
      password: 'password123'
    };

    // 🧩 Données simulées de retour du serveur
    const mockResponse: SessionInformation = {
      id: 1,
      username: 'johndoe',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      type: 'Bearer',
      token: 'fake-jwt-token'
    };

    // 🧠 Appel de la méthode login
    service.login(loginData).subscribe(response => {
      // ✅ Vérifie que la réponse correspond à ce qui est attendu
      expect(response).toEqual(mockResponse);
    });

    // 🔹 Vérifie que la requête HTTP a été envoyée correctement
    const req = httpMock.expectOne('api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(loginData);

    // 🔹 Simule la réponse du serveur
    req.flush(mockResponse);
  });

  // ---------------------------------------------------------
  // 🔹 Vérification qu'aucune requête HTTP n'est laissée en attente
  // ---------------------------------------------------------
  afterEach(() => {
    httpMock.verify();
  });
});
