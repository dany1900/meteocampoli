// file.service.ts
import {Injectable} from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable, from, switchMap} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FileService {
  constructor(private http: HttpClient) {
  }

  // Metodo per caricare e parsare un file CSV
  loadCSV(filePath: string): Observable<any[]> {
    // mcCsvV57: propagate HTTP errors and cancel the request on unsubscribe.
    return this.http.get(filePath, {responseType: 'text'}).pipe(
      switchMap(data => from(this.parseCSV(data, '', false)))
    );
  }

  // Metodo per ottenere il CSV da un URL
  getCSV(url: string): Observable<any> {
    // Definire le intestazioni
    const headers = new HttpHeaders({
      'Content-Type': 'text/csv',
      'Accept': 'text/csv'
    });
    return this.http.get(url, {
      headers: headers,
      responseType: 'text'
    });
  }

  // Metodo per parsare il CSV
  async parseCSV(csvData: string, delimiter: string, skipEmptyLines = true): Promise<any[]> {
    const Papa = await import('papaparse');
    return Papa.parse(csvData, {header: true, skipEmptyLines, delimiter}).data;
  }

  getParsedCSV(url: string, delimiter: string): Observable<any[]> {
    return this.getCSV(url).pipe(switchMap(data => from(this.parseCSV(data, delimiter))));
  }
}
