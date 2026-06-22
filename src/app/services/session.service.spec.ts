import { SessionService } from './session.service';
import { SessionInformation } from '../interfaces/sessionInformation.interface';
import { TestBed } from '@angular/core/testing';

describe('SessionService', () => {
  let service: SessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionService);
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 1 : le service doit être créé
  // ----------------------------------------------------------------
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 2 : par défaut, l’utilisateur n’est pas connecté
  // ----------------------------------------------------------------
  it('should have isLogged = false by default', () => {
    expect(service.isLogged).toBe(false);
    expect(service.sessionInformation).toBeUndefined();
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 3 : $isLogged() doit émettre la valeur actuelle
  // ----------------------------------------------------------------
  it('should emit the current login state via $isLogged()', (done) => {
    service.$isLogged().subscribe((value) => {
      expect(value).toBe(false); // valeur initiale
      done();
    });
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 4 : logIn() doit mettre à jour l’état et la session
  // ----------------------------------------------------------------
  it('should log in and update session info', (done) => {
    const mockUser: SessionInformation = {
      token: 'abc123',
      type: 'Bearer',
      id: 1,
      admin: true,
      username: 'johndoe',
      firstName: 'John',
      lastName: 'Doe',
    };

    service.$isLogged().subscribe((value) => {
      if (value) {
        expect(service.isLogged).toBe(true);
        expect(service.sessionInformation).toEqual(mockUser);
        done();
      }
    });

    service.logIn(mockUser);
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 5 : logOut() doit vider la session et émettre false
  // ----------------------------------------------------------------
  it('should log out and clear session info', (done) => {
    // Simule un utilisateur déjà connecté
    const mockUser: SessionInformation = {
      token: 'abc123',
      type: 'Bearer',
      id: 1,
      admin: false,
      username: 'johndoe',
      firstName: 'John',
      lastName: 'Doe',
    };

    service.logIn(mockUser);

    // Vérifie la déconnexion
    service.$isLogged().subscribe((value) => {
      if (!value) {
        expect(service.isLogged).toBe(false);
        expect(service.sessionInformation).toBeUndefined();
        done();
      }
    });

    service.logOut();
  });

  // // ----------------------------------------------------------------
  // // 🔹 TEST 6 : next() doit propager l’état courant (indirectement testé)
  // // ----------------------------------------------------------------
  // it('should propagate state change when calling next() indirectly', (done) => {
  //   const spyNext = jest.spyOn<any, any>(service as any, 'next'); // espionne la méthode privée

  //   const mockUser: SessionInformation = {
  //     token: 'abc123',
  //     type: 'Bearer',
  //     id: 1,
  //     admin: false,
  //     username: 'leedoe',
  //     firstName: 'Lee',
  //     lastName: 'Doe',
  //   };

  //   service.logIn(mockUser);

  //   expect(spyNext).toHaveBeenCalledTimes(1);
  //   done();
  // });
});
