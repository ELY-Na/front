import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { expect } from '@jest/globals';

import { User } from '../interfaces/user.interface';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  // HttpClientModule = pour exécuter de vraies requêtes HTTP (vers un vrai backend).
  // HttpClientTestingModule = pour simuler des requêtes HTTP dans les tests unitaires, sans faire de vraies requêtes réseau.
  // Permet d'utiliser httpMock.expectOne() pour intercepter et tester les requêtes HTTP effectuées par le service.
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule  // ✅ Utilise le bon module pour les tests HTTP
      ],
      providers: [UserService]
    });

    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // ✅ Vérifie qu'aucune requête HTTP n’est en attente
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 1 : le service doit être créé
  // ----------------------------------------------------------------
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 2 : getById() doit faire un GET vers le bon endpoint
  // ----------------------------------------------------------------
  it('should call GET with the correct URL when getById() is called', () => {
    const mockUser: User = {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      admin: true,
      password: 'hashedpassword',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-10')
    };

    service.getById('1').subscribe(user => {
      expect(user).toEqual(mockUser);
    });

    const req = httpMock.expectOne('api/user/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 3 : delete() doit faire un DELETE vers le bon endpoint
  // ----------------------------------------------------------------
  it('should call DELETE with the correct URL when delete() is called', () => {
    service.delete('123').subscribe(response => {
      expect(response).toEqual({ success: true });
    });

    const req = httpMock.expectOne('api/user/123');
    expect(req.request.method).toBe('DELETE');
    req.flush({ success: true });
  });
});
