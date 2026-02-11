import { TestBed } from '@angular/core/testing';

import { DateCalculation } from './date-calculation';

describe('DateCalculation', () => {
  let service: DateCalculation;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DateCalculation);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
