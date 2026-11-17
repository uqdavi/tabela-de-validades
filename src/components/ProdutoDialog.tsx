import { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ValidadeCombobox } from './ValidadeCombobox';
import type { Produto } from '@/data/produtosPadrao';
export function ProdutoDialog({ produto, onClose, onSave }: { produto: Produto | null; onClose: () => void; onSave: (produto: Produto) => void }) {
  const [nome, setNome] = useState(produto?.nome ?? '');
  const [refrigerado, setRefrigerado] = useState(produto?.refrigerado ?? '3 dias');
  const [congelado, setCongelado] = useState(produto?.congelado ?? '-');
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent><DialogHeader><DialogTitle>{produto ? 'Editar produto' : 'Adicionar produto'}</DialogTitle><DialogDescription>Defina o nome e os prazos de validade.</DialogDescription></DialogHeader>
    <form onSubmit={e => { e.preventDefault(); if (!nome.trim() || !refrigerado.trim() || !congelado.trim()) return; onSave({ id: produto?.id ?? crypto.randomUUID(), nome: nome.trim().toUpperCase(), refrigerado: refrigerado.trim(), congelado: congelado.trim(), selecionado: produto?.selecionado ?? false }); }} className="space-y-5">
      <div className="space-y-2"><label htmlFor="nome-produto" className="field-label">Nome do produto</label><Input autoFocus id="nome-produto" placeholder="EX.: MOLHO DE TOMATE" value={nome} onChange={e => setNome(e.target.value.toUpperCase())} required maxLength={180}/></div>
      <div className="grid gap-4 sm:grid-cols-2"><ValidadeCombobox label="Refrigerado (≤ 5 °C)" value={refrigerado} onChange={setRefrigerado}/><ValidadeCombobox label="Congelado (≤ –18 °C)" value={congelado} onChange={setCongelado}/></div>
      <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!nome.trim() || !refrigerado.trim() || !congelado.trim()}>{produto ? <Check/> : <Plus/>}{produto ? 'Salvar alterações' : 'Adicionar produto'}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}