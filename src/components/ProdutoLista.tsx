import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy, sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import type { Produto } from '@/data/produtosPadrao';
type Props = { produtos: Produto[]; filtro: string; onChange: (produtos: Produto[]) => void; onEdit: (p: Produto) => void; onRemove: (p: Produto) => void };
function ProdutoItem({ produto: p, disabled, onToggle, onEdit, onRemove }: { produto: Produto; disabled: boolean; onToggle: () => void; onEdit: () => void; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: p.id, disabled });
  return <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`product-row ${p.selecionado ? 'is-selected' : ''} ${isDragging ? 'is-dragging' : ''}`} role="button" tabIndex={0} aria-pressed={p.selecionado} aria-label={`${p.selecionado ? 'Desmarcar' : 'Selecionar'} produto ${p.nome}`} onClick={onToggle} onKeyDown={event => { if (event.target !== event.currentTarget || (event.key !== ' ' && event.key !== 'Enter')) return; event.preventDefault(); onToggle(); }}>
    <Button variant="ghost" size="icon" className="drag-handle" disabled={disabled} title={`Reordenar ${p.nome}`} aria-label={`Reordenar ${p.nome}`} onClick={event => event.stopPropagation()} {...attributes} {...listeners}><GripVertical/></Button>
    <Checkbox checked={p.selecionado} onCheckedChange={onToggle} onClick={event => event.stopPropagation()} aria-label={`${p.selecionado ? 'Desmarcar' : 'Selecionar'} ${p.nome}`}/>
    <div className="product-main"><span className="product-name">{p.nome}</span><div className="product-expiry"><span>Refrig. <b>{p.refrigerado}</b></span><span className="expiry-divider">·</span><span>Cong. <b>{p.congelado}</b></span></div></div>
    <div className="product-actions"><Button variant="ghost" size="icon" aria-label={`Editar ${p.nome}`} title="Editar produto" onClick={event => { event.stopPropagation(); onEdit(); }}><Pencil/></Button><Button variant="ghost" size="icon" aria-label={`Remover ${p.nome}`} title="Remover produto" onClick={event => { event.stopPropagation(); onRemove(); }}><Trash2/></Button></div>
  </div>;
}
export function ProdutoLista({ produtos, filtro, onChange, onEdit, onRemove }: Props) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const visible = produtos.filter(p => p.nome.toLocaleLowerCase('pt-BR').includes(filtro.toLocaleLowerCase('pt-BR')));
  return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({active, over}) => { if (filtro || !over || active.id === over.id) return; onChange(arrayMove(produtos, produtos.findIndex(p => p.id === active.id), produtos.findIndex(p => p.id === over.id))); }}>
    <SortableContext items={visible.map(p => p.id)} strategy={verticalListSortingStrategy}><div className="product-list">{visible.map(p => <ProdutoItem key={p.id} produto={p} disabled={Boolean(filtro)} onToggle={() => onChange(produtos.map(item => item.id === p.id ? {...item, selecionado: !item.selecionado} : item))} onEdit={() => onEdit(p)} onRemove={() => onRemove(p)}/>)}
      {!visible.length && <div className="search-empty"><SearchX/><p>Nenhum produto encontrado</p></div>}
    </div></SortableContext>
  </DndContext>;
}