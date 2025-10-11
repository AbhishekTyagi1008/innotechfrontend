import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { from, map, Observable, switchMap } from 'rxjs';
import { Auth } from '@angular/fire/auth'; // ✅ Modular API

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private auth = inject(Auth); // ✅ Use inject instead of constructor

  private rootUrl: string = 'https://innotech.kiet.edu/api';

  //private rootUrl: string='http://localhost:5000';//'http://64.227.131.109:5000';
  private checkRollUrl: string = `${this.rootUrl}/check-roll`;
  private submitUserUrl: string = `${this.rootUrl}/participants`;
  private checkUserByFirebase: string = `${this.rootUrl}/uid`;
  private getTeamUrl: string = `${this.rootUrl}/teams`;
  private statUrl: string = `${this.rootUrl}/stats`;

/** 🔑 Helper: get Firebase token safely */
private getAuthHeaders(): Observable<HttpHeaders> {
  // Wrap in a promise that always resolves (even if no user)
  const userPromise = this.auth.currentUser
    ? Promise.resolve(this.auth.currentUser)
    : Promise.resolve(null);

  return from(userPromise).pipe(
    switchMap(async (user) => {
      const token = await user?.getIdToken();
      return new HttpHeaders({
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      });
    })
  );
}

  /** 🔍 checkRoll now sends Bearer token */
  checkRoll(rollnumber: string): Observable<any> {
    console.log("CHECKROLL");
    return this.getAuthHeaders().pipe(
      switchMap((headers) =>
        this.http.post<any>(this.checkRollUrl, { rollnumber }, { headers })
      )
    );
  }

  submitStudent(data: any): Observable<any> {
  return this.getAuthHeaders().pipe(
    switchMap((headers) =>
      this.http.post<any>(this.submitUserUrl, data, { headers })
    )
  );
}
  getStudentByFirebaseUid(uid: string): Observable<any> {
    return this.http.get<any>(`${this.checkUserByFirebase}?uid=${uid}`, {
      headers: { 'ngrok-skip-browser-warning': '1' },
    });
  }

isInTeam(uid: string): Observable<boolean> {
    return this.http
      .get<any>(this.checkUserByFirebase + '?uid=' + uid, {
        headers: { 'ngrok-skip-browser-warning': '1' },
      })
      .pipe(map((data) => data.data.team_id !== null));
  }



 isRegistered(uid: string): Observable<boolean> 
 {
  console.log("isr");
    return this.getAuthHeaders().pipe(
      switchMap((headers) =>
        this.http
          .get<any>(`${this.checkUserByFirebase}?uid=${uid}`, {
            headers: headers,
          })
          .pipe(map((data) => data.success))
        )
      );
  }

  getTeam(uid: string): Observable<any> {
    return this.http
      .get<any>(`${this.checkUserByFirebase}?uid=${uid}`, {
        headers: { 'ngrok-skip-browser-warning': '1' },
      })
      .pipe(
        switchMap((res) => {
          const teamId = res.data.team_id;
          return this.http.get<any>(`${this.getTeamUrl}?team_id=${teamId}`, {
            headers: { 'ngrok-skip-browser-warning': '1' },
          });
        })
      );
  }

  getStats(): Observable<any> {
    return this.http.get<any>(this.statUrl);
  }
}
/*return this.http
    .get<any>(`${this.checkUserByFirebase}?uid=${uid}`, {
      headers: { 'ngrok-skip-browser-warning': '1' },
    })
    .pipe(
      map((data) => {
        console.log("✅ API Response (isInTeam):", data);
        return data.data.team_id !== null;
      })
    );*/