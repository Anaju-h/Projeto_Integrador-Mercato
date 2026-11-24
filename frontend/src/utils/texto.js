/** Normaliza para busca: sem acentos e em minúsculas ("Pão de Queijo" → "pao de queijo"). */
export const semAcento = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** true se algum dos textos contém o termo (já normalizado). */
export const contem = (termo, ...textos) => !termo || textos.some((t) => semAcento(t).includes(termo));
