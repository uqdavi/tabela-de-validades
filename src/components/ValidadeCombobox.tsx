import { useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { opcoesValidade } from '@/data/produtosPadrao';
export function ValidadeCombobox({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const [other, setOther] = useState(!opcoesValidade.includes(value));
  return <div className="space-y-2"><label className="field-label">{label}</label>
    <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button variant="outline" className="w-full justify-between">{other ? 'Outro (texto livre)' : value}<ChevronsUpDown className="text-muted-foreground" /></Button></PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start"><Command><CommandInput placeholder="Pesquisar validade…"/><CommandList><CommandEmpty>Nenhuma validade encontrada.</CommandEmpty><CommandGroup>
        {[...opcoesValidade, 'Outro (texto livre)'].map(option => <CommandItem key={option} value={option} onSelect={() => { const custom = option === 'Outro (texto livre)'; setOther(custom); onChange(custom ? '' : option); setOpen(false); }}><span className="flex-1">{option}</span>{(other ? option === 'Outro (texto livre)' : option === value) && <Check className="size-4"/>}</CommandItem>)}
      </CommandGroup></CommandList></Command></PopoverContent>
    </Popover>
    {other && <Input aria-label={`${label}: texto livre`} placeholder="Digite a validade" value={value} onChange={e => onChange(e.target.value)} />}
  </div>;
}