import { TestBed } from '@angular/core/testing';

import { SconceptosService } from './sconceptos.service';

describe('SconceptosService', () => {
  let service: SconceptosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SconceptosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
