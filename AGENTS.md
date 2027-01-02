# BR-GEEK — Guia para Desenvolvimento

## Arquitetura

- SPA em JavaScript puro (sem framework)
- Único `index.html` como shell
- Interfaces renderizadas via funções `render()` em objetos JS (ex: `HomePage.render()`, `WorkDetailPage.render()`)
- Roteamento via hash (`#/home`, `#/work/id`, `#/episodes/id`)
- Backend: Supabase (auth, database, storage)
- Deploy: Cloudflare Pages

## Stack de Estilos

- **CSS legado**: Customizado em `css/style.css` e injetado via `App.injectThemeCSS()` — NÃO remover
- **Tailwind CSS + DaisyUI**: Disponível via CDN (com `preflight: false`)
  - Novos componentes e telas DEVEM usar classes Tailwind/DaisyUI dentro dos template strings JS
  - CSS antigo permanece intacto até ser migrado gradualmente

## Como criar novas telas/componentes

1. Criar objeto JS com método `render()` retornando template string
2. Usar classes Tailwind/DaisyUI no HTML do template string
3. Registrar a rota no `js/app.js` dentro do `route()`
4. Adicionar `<script src="js/pages/nome.js"></script>` no `index.html`

Exemplo:

```javascript
const MinhaPage = {
  render(param) {
    return `
      <div class="max-w-4xl mx-auto p-4">
        <div class="card bg-base-200 shadow-xl">
          <div class="card-body">
            <h2 class="card-title text-accent">Título</h2>
            <p class="text-sm opacity-60">Descrição</p>
            <button class="btn btn-primary btn-sm">Ação</button>
          </div>
        </div>
      </div>
    `;
  },
  init(param) { /* carregar dados */ }
};