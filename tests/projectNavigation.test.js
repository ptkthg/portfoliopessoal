import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { navItems, portfolioData } from '../src/data/portfolioData.js';
import { projectsFor } from '../src/projectNavigation.js';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const component = read('src/Portfolio.jsx');
const styles = read('src/editorial.css');

test('menu segue a ordem das seções, sem ids repetidos', () => {
  const ids = navItems.map(({ id }) => id);
  assert.deepEqual(ids, ['hero', 'projetos', 'estudo-de-caso', 'trajetoria', 'atuacao', 'sobre', 'contato']);
  assert.equal(new Set(ids).size, ids.length);
});

test('cada item do menu e cada âncora antiga existe na página', () => {
  const anchors = [...navItems.map(({ id }) => id), ...portfolioData.projectGroups.map(({ id }) => id), 'areas', 'skills'];
  for (const id of anchors) assert.ok(component.includes(`id="${id}"`) || component.includes(`id={${JSON.stringify(id)}}`) || component.includes('id={group.id}'), id);
});

test('cada projeto aparece exatamente uma vez, com os destaques primeiro', () => {
  const shown = portfolioData.projectGroups.flatMap((group) => projectsFor(group).map((project) => project.title));
  assert.deepEqual([...shown].sort(), portfolioData.projects.map((project) => project.title).sort());
  assert.deepEqual(shown.slice(0, 4), ['Perito', 'Hookshade', 'KQL Detection as Code', 'Terraform GitHub Seguro']);
});

test('nenhum grupo de projetos fica vazio', () => {
  for (const group of portfolioData.projectGroups) {
    assert.ok(projectsFor(group).length > 0, group.id);
  }
});

test('abas de competências apontam para grupos existentes e cobrem todos', () => {
  const ids = portfolioData.skillGroups.map((group) => group.id);
  assert.equal(new Set(ids).size, ids.length, 'ids duplicados');
  const used = portfolioData.skillCategories.flatMap((category) => category.groups);
  for (const id of used) assert.ok(ids.includes(id), id);
  assert.deepEqual([...used].sort(), [...ids].sort());
});

test('projectsFor funciona passado direto ao flatMap (ignora índice e array)', () => {
  const direct = portfolioData.projectGroups.flatMap(projectsFor).map((project) => project.title);
  const wrapped = portfolioData.projectGroups.flatMap((group) => projectsFor(group)).map((project) => project.title);
  assert.deepEqual(direct, wrapped);
});

test('outros projetos reúne todos os que não são destaque', () => {
  const outros = portfolioData.projectGroups.find((group) => group.id === 'projetos-outros');
  assert.ok(outros?.compact);
  assert.deepEqual(projectsFor(outros).map((p) => p.title), portfolioData.projects.filter((p) => !p.featured).map((p) => p.title));
});

test('todo projeto tem logo em disco e cor de marca', () => {
  for (const { title, logo, accent } of portfolioData.projects) {
    assert.match(logo ?? '', /^\/assets\/logos\/[a-z-]+\.svg$/, title);
    assert.ok(existsSync(new URL('../public' + logo, import.meta.url)), title);
    assert.match(accent ?? '', /^#[0-9a-f]{6}$/, title);
  }
  const logos = portfolioData.projects.map(({ logo }) => logo);
  assert.equal(new Set(logos).size, logos.length, 'logos repetidas');
});

test('textos visíveis dos projetos não usam o rótulo "demonstração"', () => {
  for (const { title, description, mediaCaption = '' } of portfolioData.projects) {
    assert.doesNotMatch(description + mediaCaption, /demonstra[çc][ãa]o/i, title);
  }
});

test('o site não se anuncia como disponível para vagas', () => {
  const text = component + read('src/data/portfolioData.js');
  assert.doesNotMatch(text, /DISPON[ÍI]VEL|oportunidades|vagas/i);
});

test('fontes vêm do próprio site, sem Google Fonts', () => {
  for (const file of ['index.html', 'vercel.json', 'src/editorial.css', 'src/main.jsx']) {
    assert.doesNotMatch(read(file), /fonts\.(googleapis|gstatic)\.com/, file);
  }
});

test('nenhum texto do CSS fica abaixo de 12 px', () => {
  const sizes = [];
  for (const [, value] of styles.matchAll(/(?:font(?:-size)?|--text-[\w-]+)\s*:\s*([^;}]+)/g)) {
    for (const [, px] of value.matchAll(/(\d+(?:\.\d+)?)px/g)) sizes.push([value.trim(), Number(px)]);
  }
  assert.ok(sizes.length > 5, 'nenhum tamanho encontrado');
  assert.deepEqual(sizes.filter(([, px]) => px < 12), []);
});
