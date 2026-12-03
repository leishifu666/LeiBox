/** A data document stays opaque to the host while its remote child frames retain their own origins. */
export function isolatedPreviewDocument(html: string, sourceUrl: string): string {
  const base = sourceUrl.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  const document = html.replace(/<head(?:\s[^>]*)?>/i, head => `${head}<base href="${base}">`);
  return `data:text/html;charset=utf-8,${encodeURIComponent(document)}`;
}
