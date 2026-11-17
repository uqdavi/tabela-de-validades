import { useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import type { Produto } from '@/data/produtosPadrao';
import { moverSelecionado } from '@/lib/produtos';

export type ModoProdutoLista = 'todos' | 'selecionados';

type Props = {
  produtos: Produto[];
  filtro: string;
  modo: ModoProdutoLista;
  destaqueId: string | undefined;
  onChange: (produtos: Produto[]) => void;
  onEdit: (p: Produto) => void;
  onRemove: (p: Produto) => void;
  onIrParaTodos: () => void;
};

function ProdutoItem({
  produto: p,
  disabled,
  draggable,
  destacado,
  onToggle,
  onEdit,
  onRemove,
}: {
  produto: Produto;
  disabled: boolean;
  draggable: boolean;
  destacado: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: p.id,
    disabled: !draggable || disabled,
  });

  return (
    <div
      ref={setNodeRef}
      id={`produto-${p.id}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`product-row ${p.selecionado ? 'is-selected' : ''} ${isDragging ? 'is-dragging' : ''} ${destacado ? 'is-highlighted' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={p.selecionado}
      aria-label={`${p.selecionado ? 'Desmarcar' : 'Selecionar'} produto ${p.nome}`}
      onClick={onToggle}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || (event.key !== ' ' && event.key !== 'Enter')) {
          return;
        }
        event.preventDefault();
        onToggle();
      }}
    >
      {draggable && (
        <Button
          variant="ghost"
          size="icon"
          className="drag-handle"
          disabled={disabled}
          title={`Reordenar ${p.nome}`}
          aria-label={`Reordenar ${p.nome}`}
          onClick={event => event.stopPropagation()}
          {...attributes}
          {...listeners}
        >
          <GripVertical />
        </Button>
      )}
      <Checkbox
        checked={p.selecionado}
        onCheckedChange={onToggle}
        onClick={event => event.stopPropagation()}
        aria-label={`${p.selecionado ? 'Desmarcar' : 'Selecionar'} ${p.nome}`}
      />
      <div className="product-main">
        <span className="product-name" title={p.nome}>
          {p.nome}
        </span>
        <div className="product-expiry">
          <span className="expiry-refrigerated">
            Refrig. <b>{p.refrigerado}</b>
          </span>
          <span className="expiry-divider">·</span>
          <span className="expiry-frozen">
            Cong. <b>{p.congelado}</b>
          </span>
        </div>
      </div>
      <div className="product-actions">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Editar ${p.nome}`}
          title="Editar produto"
          onClick={event => {
            event.stopPropagation();
            onEdit();
          }}
        >
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Remover ${p.nome}`}
          title="Remover produto"
          onClick={event => {
            event.stopPropagation();
            onRemove();
          }}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}

export function ProdutoLista({
  produtos,
  filtro,
  modo,
  destaqueId,
  onChange,
  onEdit,
  onRemove,
  onIrParaTodos,
}: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const busca = filtro.toLocaleLowerCase('pt-BR');
  const visiveis = produtos.filter(
    p => (modo === 'todos' || p.selecionado) && p.nome.toLocaleLowerCase('pt-BR').includes(busca),
  );
  const selecionados = produtos.filter(p => p.selecionado);
  const semSelecionados = modo === 'selecionados' && selecionados.length === 0;
  const semResultado = visiveis.length === 0 && filtro.trim().length > 0;

  useEffect(() => {
    if (!destaqueId) return;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(`produto-${destaqueId}`)
        ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [destaqueId, filtro, modo]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (modo !== 'selecionados' || filtro || !over || active.id === over.id) return;
        onChange(moverSelecionado(produtos, String(active.id), String(over.id)));
      }}
    >
      <SortableContext items={visiveis.map(p => p.id)} strategy={verticalListSortingStrategy}>
        <div className="product-list">
          {visiveis.map(p => (
            <ProdutoItem
              key={p.id}
              produto={p}
              draggable={modo === 'selecionados'}
              destacado={destaqueId === p.id}
              disabled={Boolean(filtro)}
              onToggle={() =>
                onChange(
                  produtos.map(item =>
                    item.id === p.id ? { ...item, selecionado: !item.selecionado } : item,
                  ),
                )
              }
              onEdit={() => onEdit(p)}
              onRemove={() => onRemove(p)}
            />
          ))}
          {!visiveis.length &&
            (semSelecionados ? (
              <div className="search-empty selected-empty">
                <SearchX />
                <p>Nenhum produto selecionado. Marque produtos na aba Todos.</p>
                <Button variant="outline" size="sm" onClick={onIrParaTodos}>
                  Ir para Todos
                </Button>
              </div>
            ) : semResultado ? (
              <div className="search-empty">
                <SearchX />
                <p>Nenhum produto encontrado para “{filtro.trim()}”.</p>
              </div>
            ) : (
              <div className="search-empty">
                <SearchX />
                <p>Nenhum produto no catálogo.</p>
              </div>
            ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
