import { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ValidadeCombobox } from './ValidadeCombobox';
import type { Produto } from '@/data/produtosPadrao';
import { nomeDuplicado as verificaNomeDuplicado } from '@/lib/produtos';

type Props = {
  produto: Produto | null;
  produtos: Produto[];
  onClose: () => void;
  onSave: (produto: Produto) => void;
};

export function ProdutoDialog({ produto, produtos, onClose, onSave }: Props) {
  const [nome, setNome] = useState(produto?.nome ?? '');
  const [refrigerado, setRefrigerado] = useState(produto?.refrigerado ?? '3 dias');
  const [congelado, setCongelado] = useState(produto?.congelado ?? '-');
  const duplicado = verificaNomeDuplicado(produtos, nome, produto?.id);
  const camposInvalidos = !nome.trim() || !refrigerado.trim() || !congelado.trim();

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{produto ? 'Editar produto' : 'Adicionar produto'}</DialogTitle>
          <DialogDescription>Defina o nome e os prazos de validade.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={event => {
            event.preventDefault();
            if (camposInvalidos || duplicado) return;
            onSave({
              id: produto?.id ?? crypto.randomUUID(),
              nome: nome.trim().toUpperCase(),
              refrigerado: refrigerado.trim(),
              congelado: congelado.trim(),
              selecionado: produto?.selecionado ?? true,
            });
          }}
          className="space-y-5"
        >
          <div className="space-y-2">
            <label htmlFor="nome-produto" className="field-label">Nome do produto</label>
            <Input
              autoFocus
              id="nome-produto"
              placeholder="EX.: MOLHO DE TOMATE"
              value={nome}
              onChange={event => setNome(event.target.value.toUpperCase())}
              aria-invalid={duplicado}
              aria-describedby={duplicado ? 'nome-produto-erro' : undefined}
              required
              maxLength={180}
            />
            {duplicado && (
              <p id="nome-produto-erro" className="field-error" role="alert">
                Já existe um produto com esse nome.
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ValidadeCombobox label="Refrigerado (≤ 5 °C)" value={refrigerado} onChange={setRefrigerado} />
            <ValidadeCombobox label="Congelado (≤ –18 °C)" value={congelado} onChange={setCongelado} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={camposInvalidos || duplicado}>
              {produto ? <Check /> : <Plus />}
              {produto ? 'Salvar alterações' : 'Adicionar produto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
