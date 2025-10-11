import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { FileUploadModule } from 'primeng/fileupload';
import { ApiService } from '../api-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-student-form',
  imports: [SelectModule, FileUploadModule, ReactiveFormsModule],
  templateUrl: './student-form.html',
  styleUrl: './student-form.css',
})
export class StudentForm {
  studentForm!: FormGroup;
  isKiet: boolean | null = null;
  loading = false;
  kietRollNo: number | null = null;
  showForm: boolean = false;

  courses = [
    { label: 'Select a course', value: '' },
    ...['B.TECH', 'B.PHARMA', 'M.TECH', 'MCA', 'MBA'].map((c) => ({ label: c, value: c })),
  ];

  branches = [
    { label: 'Select a branch', value: '' },
    ...[
      'CSE', 'IT', 'CSE(AIML)', 'CSE(AI)', 'CSIT', 'CS', 'ECE', 'EE', 'AMIA',
      'CSE(CS)', 'CSE(DS)', 'EEE', 'ENCE', 'ECE(VLSI)', 'ME', 'B.PHARMA',
      'MCA', 'MBA', 'M.PHARMA', 'DPharma', 'KSOP',
    ].map((b) => ({ label: b, value: b })),
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    if (typeof localStorage !== 'undefined') {
      const userData = localStorage.getItem('INNOTECH_USER_DATA');
      if (!userData) {
        this.router.navigateByUrl('/login');
        return;
      }
      const uid = JSON.parse(userData).user.uid;
      if (!uid) {
        this.router.navigateByUrl('/student');
        return;
      }

      this.apiService.isRegistered(uid).subscribe((res) => {
        if (res) {
          this.apiService.isInTeam(uid).subscribe((isInTeam) => {
            this.router.navigateByUrl(isInTeam ? '/view-team' : '/team');
          });
        }
      });
    }
  }

  ngOnInit() {
    this.studentForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      college: ['', Validators.required],
      course: ['', Validators.required],
      branch: ['', Validators.required],
      year: ['', Validators.required],
      roll: ['', Validators.required],
    });
  }

  async onKietChange(event: any) {
    this.isKiet = event.value === 'yes';
    this.showForm = !this.isKiet;
    this.studentForm.reset();
    this.studentForm.enable();
  }

  async onRollSearch() {
    this.loading = true;
    const roll = this.kietRollNo ?? this.studentForm.get('roll')?.value;

    this.apiService.checkRoll(roll).subscribe({
      next: (res) => {
        const data = res?.data || {};

        // ✅ Convert Roman year to number
        const romanToInt = (r: string): number | null => {
          const map: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4 };
          return map[r] ?? null;
        };
        if (data.year !== undefined && data.year !== null) {
          let yearStr = data.year.toString().trim().toUpperCase();
          const asRoman = romanToInt(yearStr);
          if (asRoman !== null) data.year = asRoman;
          else if (/^\d+$/.test(yearStr)) data.year = parseInt(yearStr, 10);
        }

        // ✅ Clean branch and course
        let branchRaw = (data.branch || '').replace(/\(.*\)/, '').trim().toLowerCase();
        let courseRaw = (data.course || '').replace(/\(.*\)/, '').trim().toLowerCase();

        // ✅ Normalize full forms
        const mapToShort: Record<string, string> = {
          'master of business administration': 'mba',
          'master in computer applications': 'mca',
          'pharmacy': 'b.pharma',
        };

        if (mapToShort[branchRaw]) branchRaw = mapToShort[branchRaw];
        if (mapToShort[courseRaw]) courseRaw = mapToShort[courseRaw];

        // ✅ Special handling
        if (branchRaw === 'mba' || branchRaw === 'mca') {
          courseRaw = branchRaw;
        }
        if (branchRaw === 'b.pharma' || branchRaw === 'pharmacy') {
          branchRaw = 'b.pharma';
          courseRaw = 'b.pharma';
        }

        // ✅ Default fallback
        if (!courseRaw && branchRaw) {
          courseRaw = branchRaw;
        }

        // ✅ Patch values
        this.studentForm.patchValue({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          college: 'KIET Group of Institutions',
          course: courseRaw?.toUpperCase() || '',
          branch: branchRaw?.toUpperCase() || '',
          year: data.year || '',
          roll: roll,
        });

        // ✅ Make fields editable
        Object.keys(this.studentForm.controls).forEach((key) => {
          this.studentForm.get(key)?.enable();
        });

        this.showForm = true;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.warn('API Error:', err);
        alert(`⚠️ Fill manually Error: ${err.error?.error || 'Something went wrong!'}`);
        // ✅ If 404 or not found → Show empty editable form
        this.studentForm.reset();
        this.studentForm.patchValue({
          roll: roll,
          college: 'KIET Group of Institutions',
        });

        Object.keys(this.studentForm.controls).forEach((key) => {
          this.studentForm.get(key)?.enable();
        });

        this.showForm = true;
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  submit() {
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    const user = JSON.parse(localStorage.getItem('INNOTECH_USER_DATA')!);
    const userData = {
      ...this.studentForm.getRawValue(),
      rollnumber: this.studentForm.getRawValue().roll,
      firebase_uid: user.user.uid,
    };

    this.apiService.submitStudent(userData).subscribe((res) => {
      if (res.success) {
        this.router.navigateByUrl('/team');
      }
    });
  }
}
