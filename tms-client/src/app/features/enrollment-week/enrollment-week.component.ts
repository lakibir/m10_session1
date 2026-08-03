import { Component } from '@angular/core';
import { EnrollmentListComponent } from '../enrollment-list/enrollment-list.component';
import { EnrollmentSummaryComponent } from '../enrollment-summary/enrollment-summary.component';

@Component({
  selector: 'app-enrollment-week',
  standalone: true,
  imports: [EnrollmentListComponent, EnrollmentSummaryComponent],
  templateUrl: './enrollment-week.component.html',
  styleUrl: './enrollment-week.component.scss',
})
export class EnrollmentWeekComponent {}