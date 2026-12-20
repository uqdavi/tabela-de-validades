import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const assetsDir = join('.output', 'public', 'assets');
const alvo = 'fonts/Arimo-Regular.ttf';

const arquivos = readdirSync(assetsDir).filter((nome) => nome.endsWith('.js'));
const encontrado = arquivos.some((nome) => readFileSync(join(assetsDir, nome), 'utf8').includes(alvo));

if (!encontrado) {
  console.error(`[verificar:build] ERRO: "${alvo}" não encontrado em ${assetsDir}/*.js`);
  process.exit(1);
}

console.log(`[verificar:build] OK: "${alvo}" encontrado em ${assetsDir}/*.js`);
