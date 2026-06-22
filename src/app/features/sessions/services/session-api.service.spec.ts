import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SessionApiService } from './session-api.service';
import { Session } from '../interfaces/session.interface';

describe('SessionApiService', () => {
  let service: SessionApiService;
  let httpMock: HttpTestingController;

  // ---------------------------------------------------------
  // 🔹 Configuration du module de test
  // ---------------------------------------------------------
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SessionApiService]
    });

    service = TestBed.inject(SessionApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  // Nettoyage après chaque test
  afterEach(() => {
    httpMock.verify(); // ✅ Vérifie qu'aucune requête HTTP n'est en attente
  });

  // ---------------------------------------------------------
  // 🔹 TEST DE L'INSTANTIATION DU SERVICE
  // ---------------------------------------------------------
  it('should be created', () => {
    // ✅ Vérifie que le service est bien instancié
    expect(service).toBeTruthy();
  });

  // ---------------------------------------------------------
  // 🔹 TESTS UNITAIRES DES MÉTHODES HTTP
  // ---------------------------------------------------------

  it('should retrieve all sessions', () => {
    // 🧩 Données simulées
    const mockSessions: Session[] = [
      { id: 1, name: 'Session 1', description: 'Desc 1', date: new Date(), teacher_id: 1, users: [] }
    ];

    // 🧠 Appel de la méthode all()
    service.all().subscribe(sessions => {
      // ✅ Vérifie que les sessions retournées sont correctes
      expect(sessions).toEqual(mockSessions);
    });

    // 🔹 Vérification de la requête HTTP
    const req = httpMock.expectOne('api/session');
    expect(req.request.method).toBe('GET');
    req.flush(mockSessions);
  });

  it('should retrieve session details', () => {
    const mockSession: Session = { id: 1, name: 'Session 1', description: 'Desc 1', date: new Date(), teacher_id: 1, users: [] };

    service.detail('1').subscribe(session => {
      // ✅ Vérifie que la session retournée est correcte
      expect(session).toEqual(mockSession);
    });

    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockSession);
  });

  it('should delete a session', () => {
    service.delete('1').subscribe(response => {
      // ✅ Vérifie la réponse (null pour delete)
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should create a session', () => {
    const newSession: Session = { name: 'New Session', description: 'Desc', date: new Date(), teacher_id: 2, users: [] };

    service.create(newSession).subscribe(session => {
      // ✅ Vérifie que la session créée est correcte
      expect(session).toEqual(newSession);
    });

    const req = httpMock.expectOne('api/session');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newSession);
    req.flush(newSession);
  });

  it('should update a session', () => {
    const updatedSession: Session = { 
      id: 1,
      name: 'Updated Session',
      description: 'Desc',
      date: new Date(),
      teacher_id: 1,
      users: [1, 2, 3]
    };

    service.update('1', updatedSession).subscribe(session => {
      // ✅ Vérifie que la session mise à jour est correcte
      expect(session).toEqual(updatedSession);
    });

    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedSession);
    req.flush(updatedSession);
  });

  it('should participate in a session', () => {
    service.participate('1', '10').subscribe(response => {
      // ✅ Vérifie la réponse (void)
      expect(response).toBeUndefined();
    });

    const req = httpMock.expectOne('api/session/1/participate/10');
    expect(req.request.method).toBe('POST');
    req.flush(null);
  });

  it('should un-participate from a session', () => {
    service.unParticipate('1', '10').subscribe(response => {
      // ✅ Vérifie la réponse (void)
      expect(response).toBeUndefined();
    });

    const req = httpMock.expectOne('api/session/1/participate/10');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

});
