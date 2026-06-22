import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { expect } from '@jest/globals';

import { TeacherService } from './teacher.service';
import { Teacher } from '../interfaces/teacher.interface';

describe('TeacherService', () => {
  let service: TeacherService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule], // ✅ module de test HTTP
      providers: [TeacherService]
    });

    service = TestBed.inject(TeacherService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // ✅ s'assure qu'il n'y a pas de requêtes en attente
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 1 : Le service doit être créé
  // ----------------------------------------------------------------
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 2 : all() doit faire un GET vers "api/teacher"
  // ----------------------------------------------------------------
  it('should call GET on api/teacher when all() is called', () => {
    const mockTeachers: Teacher[] = [
      {
        id: 1,
        firstName: 'Alice',
        lastName: 'Dupont',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-05')
      },
      {
        id: 2,
        firstName: 'Bob',
        lastName: 'Martin',
        createdAt: new Date('2025-01-02'),
        updatedAt: new Date('2025-01-06')
      }
    ];

    service.all().subscribe((teachers) => {
      expect(teachers).toEqual(mockTeachers);
      expect(teachers.length).toBe(2);
    });

    const req = httpMock.expectOne('api/teacher');
    expect(req.request.method).toBe('GET');
    req.flush(mockTeachers);
  });

  // ----------------------------------------------------------------
  // 🔹 TEST 3 : detail() doit faire un GET vers "api/teacher/:id"
  // ----------------------------------------------------------------
  it('should call GET on api/teacher/:id when detail() is called', () => {
    const mockTeacher: Teacher = {
      id: 1,
      firstName: 'Alice',
      lastName: 'Dupont',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-05')
    };

    service.detail('1').subscribe((teacher) => {
      expect(teacher).toEqual(mockTeacher);
      expect(teacher.id).toBe(1);
      expect(teacher.firstName).toBe('Alice');
    });

    const req = httpMock.expectOne('api/teacher/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockTeacher);
  });
});
