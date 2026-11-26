/**
 * Baixa um CSV que abre direto no Excel em português (separador ";", vírgula decimal, BOM UTF-8).
 * linhas: arrays de valores; números viram "1234,56".
 */
export function baixarCsv(nomeArquivo, cabecalho, linhas) {
  const celula = (v) => {
    if (v == null) return '';
    if (typeof v === 'number') return String(Math.round(v * 100) / 100).replace('.', ',');
    const texto = String(v);
    const s = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(texto) ? `'${texto}` : texto;
    return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = `﻿${[cabecalho, ...linhas].map((l) => l.map(celula).join(';')).join('\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${nomeArquivo}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}
