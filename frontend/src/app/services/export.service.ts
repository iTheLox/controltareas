/**
 * Servicio utilitario para exportar datos a CSV.
 * No depende de Angular Material ni librerías externas.
 * Genera un Blob con BOM UTF-8 para que Excel reconozca acentos y ñ.
 */

import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ExportService {
  /** Descarga un arreglo de objetos como CSV */
  downloadAsCSV<T extends Record<string, any>>(
    rows: T[],
    filename: string,
    headers?: string[]
  ): void {
    if (!rows || rows.length === 0) {
      // Crea CSV vacío con encabezados si se pasaron
      const csv = (headers ?? []).join(',') + '\n';
      this.triggerDownload(csv, filename);
      return;
    }

    const cols = headers ?? Object.keys(rows[0]);

    // Construye filas CSV escapando comas, dobles comillas y saltos de línea
    const lines = [cols.join(',')];
    for (const row of rows) {
      const line = cols
        .map((key) => this.escapeCSV(this.valueToString(row[key])))
        .join(',');
      lines.push(line);
    }

    const csv = lines.join('\n');
    this.triggerDownload(csv, filename);
  }

  /** Escapa valores según reglas CSV (RFC 4180) */
  private escapeCSV(value: string): string {
    const needsQuotes = /[",\n]/.test(value);
    let out = value.replace(/"/g, '""'); // duplica comillas
    if (needsQuotes) out = `"${out}"`;
    return out;
  }

  /** Normaliza cualquier valor a string legible en CSV */
  private valueToString(v: unknown): string {
    if (v === null || v === undefined) return '';
    if (v instanceof Date) return v.toISOString();
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
  }

  /** Dispara la descarga en el navegador con BOM UTF-8 */
  private triggerDownload(csv: string, filename: string): void {
    const BOM = '\uFEFF'; // Byte Order Mark para Excel
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = url;
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;

    document.body.appendChild(link);
    link.click();

    URL.revokeObjectURL(url);
    document.body.removeChild(link);
  }
}
