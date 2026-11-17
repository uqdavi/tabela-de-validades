import { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
export function PdfPages({ blob }: { blob: Blob | undefined }) {
  const [pages, setPages] = useState<string[]>([]);
  const generation = useRef(0);
  useEffect(() => {
    if (!blob) return;
    const id = ++generation.current;
    let loading: ReturnType<typeof pdfjs.getDocument> | undefined;
    async function render() {
      if (!blob) return;
      loading = pdfjs.getDocument({ data: await blob.arrayBuffer() });
      const document = await loading.promise;
      const images: string[] = [];
      for (let i = 1; i <= document.numPages; i++) {
        const page = await document.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = window.document.createElement('canvas');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        images.push(canvas.toDataURL('image/png'));
      }
      if (id === generation.current) setPages(images);
    }
    void render().catch(() => { /* The native viewer remains available if rendering is unavailable. */ });
    return () => { generation.current++; if (loading) void loading.destroy(); };
  }, [blob]);
  return <div className="pdf-pages">{pages.map((src, i) => <img key={i} src={src} alt={`Página ${i + 1} da tabela de validades`}/>)}</div>;
}