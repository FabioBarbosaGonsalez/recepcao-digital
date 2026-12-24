// Confere links internos, âncoras, imagens, sintaxe do JavaScript e peso das páginas.
import { execFileSync } from 'node:child_process';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const raiz = resolve(process.argv[2] ?? '.');
const PESO_MAXIMO = 1.5 * 1024 * 1024;
const erros = [];
const ignorar = (f) => f.split(sep).includes('node_modules');
const listar = (padrao) => globSync(padrao, { cwd: raiz, exclude: ignorar }).filter((f) => !ignorar(f)).map((f) => join(raiz, f));
const ler = (f) => readFileSync(f, 'utf8');
const nome = (f) => relative(raiz, f).split(sep).join('/');
const semComentarios = (html) => html.replace(/<!--[\s\S]*?-->/g, '');
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

// Devolve o arquivo local de uma referência, ou null quando ela é externa.
function resolverLocal(ref, origem) {
  if (/^([a-z][a-z\d+.-]*:|\/\/)/i.test(ref)) return null;
  const caminho = decodeURIComponent(ref.split(/[?#]/)[0]);
  if (!caminho) return origem;
  // O site fica em uma subpasta no GitHub Pages: caminho iniciado por "/" quebraria.
  if (caminho.startsWith('/')) return join(raiz, '\0');
  const alvo = resolve(dirname(origem), caminho);
  return existsSync(alvo) && statSync(alvo).isDirectory() ? join(alvo, 'index.html') : alvo;
}

const paginas = listar('**/*.html');
if (!paginas.length) erros.push('nenhuma página HTML encontrada');

for (const pagina of paginas) {
  const html = semComentarios(ler(pagina));
  const arquivos = new Set([pagina]);

  const conferir = (ref, origem) => {
    const alvo = resolverLocal(ref, origem);
    if (!alvo) return null;
    if (alvo.includes('\0') || !existsSync(alvo)) {
      erros.push(`${nome(origem)}: "${ref}" não existe`);
      return null;
    }
    return alvo;
  };

  for (const [, atributo, ref] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const alvo = conferir(ref, pagina);
    if (!alvo) continue;
    const ancora = ref.split('#')[1];
    if (ancora && alvo.endsWith('.html') && !ids(semComentarios(ler(alvo))).has(decodeURIComponent(ancora))) {
      erros.push(`${nome(pagina)}: a âncora "${ref}" não existe`);
    }
    if (atributo === 'src' || !alvo.endsWith('.html')) arquivos.add(alvo);
  }

  for (const css of [...arquivos].filter((f) => f.endsWith('.css'))) {
    for (const [, ref] of ler(css).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      const alvo = ref.startsWith('#') ? null : conferir(ref, css);
      if (alvo) arquivos.add(alvo);
    }
  }

  const peso = [...arquivos].reduce((soma, f) => soma + statSync(f).size, 0);
  console.log(`${nome(pagina)}: ${(peso / 1024).toFixed(0)} KB`);
  if (peso > PESO_MAXIMO) erros.push(`${nome(pagina)}: passa de 1,5 MB`);
}

for (const script of listar('**/*.js')) {
  try {
    execFileSync(process.execPath, ['--check', script], { stdio: 'pipe' });
  } catch (e) {
    erros.push(`${nome(script)}: erro de sintaxe\n${e.stderr}`);
  }
}

if (erros.length) {
  console.error(`\n${erros.length} problema(s):\n- ${erros.join('\n- ')}`);
  process.exit(1);
}
console.log('Tudo certo.');
