/** Monta o texto CSV que abre direto no Excel em português (separador ";", vírgula decimal, BOM UTF-8). */
export function montarCsv(cabecalho, linhas) {
  const celula = (v) => {
    if (v == null) return '';
    if (typeof v === 'number') return String(Math.round(v * 100) / 100).replace('.', ',');
    const texto = String(v);
    // Evita que o Excel interprete o conteúdo como fórmula (injeção de CSV)
    const s = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(texto) ? `'${texto}` : texto;
    return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `\uFEFF${[cabecalho, ...linhas].map((l) => l.map(celula).join(';')).join('\r\n')}`;
}

/**
 * Salva um CSV perguntando onde guardar ("Salvar como"), como na impressão.
 * Usa a janela de salvar do sistema quando o navegador permite (Chrome e Edge);
 * nos outros, faz o download normal para a pasta de downloads.
 * `linhas` pode ser uma lista ou uma função assíncrona que busca as linhas no servidor:
 * nesse caso a janela de salvar abre primeiro (o navegador só permite abri-la logo após o clique).
 * Retorna 'salvo', 'baixado' ou 'cancelado'.
 */
export async function baixarCsv(nomeArquivo, cabecalho, linhas) {
  const obterBlob = async () => {
    const dados = typeof linhas === 'function' ? await linhas() : linhas;
    return new Blob([montarCsv(cabecalho, dados)], { type: 'text/csv;charset=utf-8' });
  };
  const nome = `${nomeArquivo}.csv`;

  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const arquivo = await window.showSaveFilePicker({
        suggestedName: nome,
        types: [{ description: 'Planilha CSV (abre no Excel)', accept: { 'text/csv': ['.csv'] } }],
      });
      const blob = await obterBlob();
      const gravador = await arquivo.createWritable();
      await gravador.write(blob);
      await gravador.close();
      return 'salvo';
    } catch (erro) {
      if (erro?.name === 'AbortError') return 'cancelado';
      if (erro?.status !== undefined) throw erro; // falha ao buscar os dados no servidor
      // Sem permissão ou outro problema: cai no download normal
    }
  }

  const blob = await obterBlob();
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'baixado';
}

/** Mensagem do aviso depois de exportar. */
export const avisoExportacao = (resultado, nome) => (
  resultado === 'salvo' ? `${nome} salvo` : resultado === 'baixado' ? `${nome} baixado para a pasta de downloads` : null
);
