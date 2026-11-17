import { useEffect, useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { Download, LoaderCircle, Maximize2, FileText, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { TabelaValidadesPDF, type TabelaProps } from './TabelaValidadesPDF';
import { deliverFile } from '@/lib/download';
import { PdfPages } from './PdfPages';
type Props = TabelaProps & { onReady: (blob: Blob | undefined) => void };
export default function PdfWorkspace({ onReady, ...props }: Props) {
  const [debounced, setDebounced] = useState(props);
  const [blob, setBlob] = useState<Blob>();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [error, setError] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => { onReady(undefined); setBlob(undefined); const timer = setTimeout(() => setDebounced(props), 400); return () => clearTimeout(timer); }, [props.logo, props.titulo, props.produtos, props.rodape]);
  useEffect(() => {
    let active = true;
    setError(false);
    pdf(<TabelaValidadesPDF {...debounced}/>).toBlob().then(result => { if (active) { setBlob(result); onReady(result); } }).catch((err) => { console.error('[PDF] falha ao gerar:', err); if (active) { setError(true); toast.error('Não foi possível gerar o PDF. Confira os dados e tente novamente.'); } });
    return () => { active = false; };
  }, [debounced]);
  const count = props.produtos.filter(p => p.selecionado).length;
  function abrirNoLeitor() {
    if (!blob || count === 0) return;
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  return <section className={`preview-pane ${wide ? 'preview-expanded' : ''}`}>
    <div className="preview-toolbar"><div className="flex items-center gap-2"><Eye className="size-4 text-muted-foreground"/><h2>Pré-visualização</h2><span className="live-badge"><span/>Ao vivo</span></div><Button variant="ghost" size="icon" title={wide ? 'Fechar tela ampliada' : 'Ampliar pré-visualização'} aria-label={wide ? 'Fechar tela ampliada' : 'Ampliar pré-visualização'} onClick={() => setWide(!wide)}><Maximize2/></Button></div>
    <div className="preview-meta"><span><FileText className="size-3.5"/>A4 · Retrato</span><span>{count} {count === 1 ? 'produto' : 'produtos'}</span></div>
    <div className="preview-stage">
      <div className="mobile-preview-button"><Button variant="outline" onClick={() => setMobileOpen(true)}><Eye/>Ver pré-visualização</Button></div>
      <div className={`pdf-viewer ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Pré-visualização da tabela de validades"><PdfPages blob={blob}/></div>
      <Button variant="ghost" size="sm" className="open-pdf-button" aria-label="Abrir no leitor de PDF" disabled={!blob || count === 0} onClick={abrirNoLeitor}>Abrir no leitor de PDF</Button>
      {!count && <div className="paper-empty"><div className="empty-table-icon"><FileText/></div><h3>Sua tabela começa aqui</h3><p>Selecione os produtos que vão<br/>fazer parte da tabela.</p><div className="empty-lines"><span/><span/><span/><span/></div></div>}
      {error && <div className="preview-error">Não foi possível gerar a pré-visualização.</div>}
    </div>
    <div className="preview-bottom"><span className="flex items-center gap-2">{!blob ? <LoaderCircle className="size-3.5 animate-spin"/> : <span className="status-dot"/>}{blob ? 'Pré-visualização atualizada' : 'Atualizando pré-visualização…'}</span><Button variant="ghost" size="icon" title="Baixar PDF" aria-label="Baixar PDF" disabled={!count || !blob} onClick={() => { if (blob) void deliverFile(blob, 'tabela-de-validades.pdf'); }}><Download/></Button></div>
  </section>;
}