import { createFileRoute, ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useState, useRef, useCallback, useEffect } from 'react';
import { ClipboardList, Download, Upload, ImagePlus, X, Search, Plus, RotateCcw, CheckCheck, Square, ShieldCheck, ChevronRight, SlidersHorizontal, Eye, LoaderCircle, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Toaster, toast } from 'sonner';
import { ProdutoLista } from '@/components/ProdutoLista';
import { ProdutoDialog } from '@/components/ProdutoDialog';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { criarCatalogo, produtosValidos, tituloPadrao, type Produto } from '@/data/produtosPadrao';
import { deliverFile } from '@/lib/download';
const PdfWorkspace = lazy(() => import('@/components/pdf/PdfWorkspace'));
type Titulo = { texto: string; visivel: boolean };
const tituloValido = (v: unknown): v is Titulo => typeof v === 'object' && v !== null && 'texto' in v && typeof v.texto === 'string' && 'visivel' in v && typeof v.visivel === 'boolean';
const stringValida = (v: unknown): v is string => typeof v === 'string';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Tabela de Validades | Gerador de PDF' },
    { name: 'description', content: 'Monte e personalize sua tabela de validades para itens abertos e produzidos. Exporte um PDF com logo, produtos e prazos.' },
    { property: 'og:title', content: 'Tabela de Validades | Gerador de PDF' },
    { property: 'og:description', content: 'Organize os produtos, personalize sua tabela e exporte em PDF.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Index,
});
function Index() {
  const [produtos, setProdutos] = useLocalStorage('tv:produtos', criarCatalogo, produtosValidos);
  const [titulo, setTitulo] = useLocalStorage('tv:titulo', () => ({ texto: tituloPadrao, visivel: true }), tituloValido);
  const [rodape, setRodape] = useLocalStorage('tv:rodape', () => '', stringValida);
  const [logo, setLogo] = useState<string>();
  const [filtro, setFiltro] = useState('');
  const [edit, setEdit] = useState<Produto | null | undefined>();
  const [confirm, setConfirm] = useState<Produto | 'reset' | undefined>();
  const [tab, setTab] = useState('configurar');
  const [abaProdutos, setAbaProdutos] = useState<'todos' | 'selecionados'>('todos');
  const [produtoDestaque, setProdutoDestaque] = useState<string>();
  const [blob, setBlob] = useState<Blob>();
  const onReady = useCallback((value: Blob | undefined) => setBlob(value), []);
  const input = useRef<HTMLInputElement>(null);
  const count = produtos.filter(p => p.selecionado).length;
  useEffect(() => {
    if (!produtoDestaque) return;
    const timer = window.setTimeout(() => setProdutoDestaque(undefined), 2000);
    return () => window.clearTimeout(timer);
  }, [produtoDestaque]);
  function salvarProduto(p: Produto) {
    if (edit) {
      setProdutos(produtos.map(item => item.id === p.id ? p : item));
      setEdit(undefined);
      toast.success('Produto atualizado.');
      return;
    }
    const busca = filtro.toLocaleLowerCase('pt-BR');
    const escondidoPelaBusca = busca.length > 0 && !p.nome.toLocaleLowerCase('pt-BR').includes(busca);
    setProdutos([...produtos, p]);
    if (escondidoPelaBusca) setFiltro('');
    setProdutoDestaque(p.id);
    setEdit(undefined);
    toast.success('Produto adicionado e selecionado.');
  }
  function upload(file?: File) {
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) { toast.error('Envie uma imagem PNG ou JPG.'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('A imagem deve ter até 10 MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') setLogo(reader.result); };
    reader.onerror = () => toast.error('Não foi possível ler a imagem.');
    reader.readAsDataURL(file);
  }
  return <div className="app-shell"><Toaster position="bottom-center" richColors/>
    <header className="app-header"><div className="brand"><div className="brand-mark"><ClipboardList/></div><div><span className="brand-name">Tabela de Validades</span><span className="brand-caption">ORGANIZAÇÃO QUE DÁ SEGURANÇA</span></div></div><div className="header-right"><span className="local-note"><ShieldCheck/>Seus dados ficam neste navegador</span><span className="edition">GERADOR DE PDF</span></div></header>
    <main className="main-container"><div className="page-heading"><div><div className="breadcrumb">Documentos <ChevronRight/> Tabela de validades</div><h1>Sua tabela, do seu jeito<span>.</span></h1><p>Selecione os produtos, personalize e leve tudo para o PDF.</p></div></div>
      <div className="mobile-tabs"><Tabs value={tab} onValueChange={setTab}><TabsList className="w-full"><TabsTrigger value="configurar" className="flex-1"><SlidersHorizontal className="size-4 mr-2"/>Configurar</TabsTrigger><TabsTrigger value="preview" className="flex-1"><Eye className="size-4 mr-2"/>Pré-visualização</TabsTrigger></TabsList></Tabs></div>
      <div className={`workspace mobile-${tab}`}><div className="configuration">
        <section className="config-section personalization"><div className="section-heading"><span className="section-number">01</span><h2>Personalização</h2><span className="section-caption">A identidade da sua empresa</span></div>
          <div className="logo-field"><label className="field-label">Logo da empresa <span className="optional">Opcional</span></label><input ref={input} type="file" accept="image/png,image/jpeg" className="sr-only" aria-label="Enviar logo da empresa" onChange={e => { upload(e.target.files?.[0]); e.target.value = ''; }}/>
            <div className="logo-dropzone" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(e.dataTransfer.files[0]); }}>
              <div className="upload-symbol">{logo ? <img src={logo} alt="Logo enviada"/> : <ImagePlus/>}</div><div className="upload-copy"><strong>{logo ? 'Logo adicionada' : 'Adicione a logo da empresa'}</strong><span>PNG ou JPG · Até 10 MB</span></div>
              {logo ? <Button variant="ghost" size="icon" title="Remover logo" aria-label="Remover logo" onClick={() => setLogo(undefined)}><X/></Button> : <Button variant="outline" size="sm" onClick={() => input.current?.click()}><Upload/>Enviar</Button>}
            </div><p className="field-hint">Envie a logo da empresa para a qual está gerando a tabela.</p>
          </div>
          <div className="title-field"><div className="flex items-center justify-between gap-2"><label htmlFor="titulo" className="field-label">Título da tabela</label><label className="switch-label" htmlFor="exibir-titulo">Exibir título<Switch id="exibir-titulo" checked={titulo.visivel} onCheckedChange={visivel => setTitulo({...titulo, visivel})}/></label></div><Textarea id="titulo" rows={2} value={titulo.texto} maxLength={120} onChange={e => setTitulo({...titulo, texto: e.target.value})}/></div>
          <div className="footer-field"><label htmlFor="rodape" className="field-label">Rodapé <span className="optional">Opcional</span></label><Textarea id="rodape" rows={2} placeholder="Mensagem opcional que aparece ao final da tabela" value={rodape} onChange={e => setRodape(e.target.value)}/></div>
        </section>
        <section className="config-section catalog-section"><div className="section-heading"><span className="section-number">02</span><h2>Produtos</h2><span className="selection-count"><strong>{count}</strong> de {produtos.length} selecionados</span></div>
          <Tabs value={abaProdutos} onValueChange={value => setAbaProdutos(value as 'todos' | 'selecionados')} className="product-tabs">
            <TabsList className="product-tabs-list" aria-label="Exibir produtos por seleção"><TabsTrigger value="todos">Todos</TabsTrigger><TabsTrigger value="selecionados">Selecionados ({count})</TabsTrigger></TabsList>
            <div className="catalog-tools"><div className="search-field"><Search/><Input aria-label="Buscar produto" placeholder="Buscar produto…" value={filtro} onChange={e => setFiltro(e.target.value)}/>{filtro && <Button variant="ghost" size="icon" aria-label="Limpar busca" onClick={() => setFiltro('')}><X/></Button>}</div><Button variant="outline" onClick={() => setEdit(null)}><Plus/>Adicionar produto</Button></div>
            <div className="selection-tools"><Button variant="ghost" size="sm" onClick={() => setProdutos(produtos.map(p => ({...p, selecionado: true})))}><CheckCheck/>Marcar todos</Button><span className="tool-divider"/><Button variant="ghost" size="sm" onClick={() => setProdutos(produtos.map(p => ({...p, selecionado: false})))}><Square/>Desmarcar todos</Button></div>
            <TabsContent value="todos" className="product-tab-content"><ProdutoLista produtos={produtos} filtro={filtro} modo="todos" destaqueId={produtoDestaque} onChange={setProdutos} onEdit={setEdit} onRemove={setConfirm} onIrParaTodos={() => setAbaProdutos('todos')}/></TabsContent>
            <TabsContent value="selecionados" className="product-tab-content">{Boolean(filtro) && <p className="filter-notice">Limpe a busca para reordenar.</p>}<ProdutoLista produtos={produtos} filtro={filtro} modo="selecionados" destaqueId={produtoDestaque} onChange={setProdutos} onEdit={setEdit} onRemove={setConfirm} onIrParaTodos={() => setAbaProdutos('todos')}/></TabsContent>
          </Tabs>
          <div className="catalog-footer"><span>{produtos.length} produtos no catálogo</span><Button variant="ghost" size="sm" onClick={() => setConfirm('reset')}><RotateCcw/>Restaurar catálogo padrão</Button></div>
        </section>
      </div><div className="preview-column"><ClientOnly fallback={<div className="preview-loading"><LoaderCircle className="animate-spin"/></div>}><Suspense fallback={<div className="preview-loading"><LoaderCircle className="animate-spin"/></div>}><PdfWorkspace produtos={produtos} titulo={titulo.visivel ? titulo.texto : undefined} rodape={rodape} logo={logo} onReady={onReady}/></Suspense></ClientOnly><p className="preview-footnote"><ShieldCheck/>Tudo salvo automaticamente, só neste navegador.</p></div></div>
      <footer className="app-footer"><span>Tabela de Validades</span><span>Feito para simplificar a rotina da sua cozinha.</span><span className="footer-local"><Check/>Sem login. Sem complicação.</span></footer>
    </main>
    <aside className="export-bar" aria-label="Ações de exportação"><span className="export-count" aria-live="polite">{count === 0 ? 'Nenhum produto selecionado' : <><strong>{count}</strong> {count === 1 ? 'produto selecionado' : 'produtos selecionados'}</>}</span><Button size="lg" aria-label={count > 0 && !blob ? 'Preparando PDF' : 'Exportar PDF'} disabled={!count || !blob} onClick={() => { if (blob) { void deliverFile(blob, 'tabela-de-validades.pdf'); toast.success('Seu PDF está pronto.'); } }}>{count > 0 && !blob ? <LoaderCircle className="animate-spin"/> : <Download/>}{count > 0 && !blob ? 'Preparando PDF…' : 'Exportar PDF'}</Button></aside>
    {edit !== undefined && <ProdutoDialog key={edit?.id ?? 'new'} produto={edit} produtos={produtos} onClose={() => setEdit(undefined)} onSave={salvarProduto}/>}
    <Dialog open={confirm !== undefined} onOpenChange={open => { if (!open) setConfirm(undefined); }}><DialogContent><DialogHeader><DialogTitle>{confirm === 'reset' ? 'Restaurar catálogo padrão?' : 'Remover produto?'}</DialogTitle><DialogDescription>{confirm === 'reset' ? 'Os produtos personalizados e as seleções serão substituídos pelos 39 produtos originais. Esta ação não pode ser desfeita.' : `O produto ${confirm?.nome ?? ''} será removido do catálogo. Esta ação não pode ser desfeita.`}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setConfirm(undefined)}>Cancelar</Button><Button variant="destructive" onClick={() => { if (confirm === 'reset') { setProdutos(criarCatalogo()); setFiltro(''); } else if (confirm) setProdutos(produtos.filter(p => p.id !== confirm.id)); setConfirm(undefined); toast.success(confirm === 'reset' ? 'Catálogo padrão restaurado.' : 'Produto removido.'); }}>{confirm === 'reset' ? 'Restaurar catálogo' : 'Remover produto'}</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}
