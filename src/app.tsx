import { Hono } from 'hono';
import { jsxRenderer } from 'hono/jsx-renderer';
import { logger } from 'hono/logger';

type Todo = {
  id: string;
  title: string;
  done: boolean;
};

const generateId = () =>
  (globalThis.crypto as Crypto | undefined)?.randomUUID?.() ??
  Math.random().toString(36).slice(2);

export const renderer = jsxRenderer(({ children }) => (
  <html lang="ja">
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Hono + htmx TODO</title>
      <script src="https://unpkg.com/htmx.org@1.9.3"></script>
      <script src="https://unpkg.com/hyperscript.org@0.9.9"></script>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-slate-50 text-slate-900">
      <main class="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <header class="flex items-center gap-3">
          <div class="px-3 py-1 text-sm font-semibold text-indigo-700 bg-indigo-100 border border-indigo-200 rounded-full">
            Hono
          </div>
          <h1 class="text-3xl font-semibold tracking-tight">
            <a href="/">TODOs</a>
          </h1>
        </header>
        {children}
      </main>
    </body>
  </html>
));

const AddTodo = () => (
  <form
    class="flex flex-col sm:flex-row gap-3 bg-white border border-slate-200 shadow-lg p-4 rounded-xl"
    {...{
      'hx-post': '/todo',
      'hx-target': '#todo-list',
      'hx-swap': 'afterbegin',
      _: 'on htmx:afterRequest reset() me',
    }}
  >
    <input
      class="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400"
      type="text"
      name="title"
      placeholder="やることを入力 (例: 牛乳を買う)"
      maxLength={80}
      required
    />
    <button class="inline-flex justify-center items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-200 hover:from-indigo-600 hover:to-indigo-800 transition">
      追加
    </button>
  </form>
);

const Item = ({ todo }: { todo: Todo }) => (
  <div
    id={`todo-${todo.id}`}
    class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-md"
  >
    <button
      class={`w-9 h-9 flex items-center justify-center rounded-full border-2 ${todo.done ? 'border-green-500 text-green-600' : 'border-indigo-500 text-indigo-600'} bg-white hover:bg-slate-50 transition`}
      {...{
        'hx-post': `/todo/${todo.id}/toggle`,
        'hx-target': `#todo-${todo.id}`,
        'hx-swap': 'outerHTML',
        'aria-label': '状態を切り替え',
      }}
      type="button"
    >
      {todo.done ? '✓' : ''}
    </button>
    <div
      class={`flex-1 text-base font-semibold leading-relaxed ${todo.done ? 'text-slate-400 line-through' : ''}`}
    >
      {todo.title}
    </div>
    <button
      class="px-3 py-2 text-sm rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 transition"
      {...{
        'hx-delete': `/todo/${todo.id}`,
        'hx-target': `#todo-${todo.id}`,
        'hx-swap': 'outerHTML',
      }}
      type="button"
    >
      削除
    </button>
  </div>
);

const Summary = ({ todos }: { todos: Todo[] }) => {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.done).length;
  const summary =
    total === 0
      ? 'まだタスクはありません。まずは1件追加してみましょう。'
      : `全${total}件中 ${completed}件が完了`;

  return <p class="text-sm text-slate-500">{summary}</p>;
};

const List = ({ todos }: { todos: Todo[] }) => (
  <div id="todo-list" class="space-y-3">
    {todos.length === 0 ? (
      <p class="text-sm text-slate-500 mt-3">タスクが空です。</p>
    ) : (
      todos.map((todo) => <Item todo={todo} />)
    )}
  </div>
);

const Home = ({ todos }: { todos: Todo[] }) => (
  <div class="space-y-4">
    <AddTodo />
    <Summary todos={todos} />
    <List todos={todos} />
  </div>
);

export const createApp = () => {
  const app = new Hono();
  const todos: Todo[] = [];

  app.use('*', logger());
  app.get('*', renderer);

  app.get('/', (c) => c.render(<Home todos={todos} />));

  app.post('/todo', async (c) => {
    const form = await c.req.parseBody();
    const title = typeof form.title === 'string' ? form.title.trim() : '';
    if (!title) {
      return c.text('タイトルを入力してください', 400);
    }

    const todo: Todo = {
      id: generateId(),
      title,
      done: false,
    };
    todos.unshift(todo);

    return c.html(<Item todo={todo} />);
  });

  app.post('/todo/:id/toggle', (c) => {
    const id = c.req.param('id');
    const todo = todos.find((entry) => entry.id === id);
    if (!todo) {
      return c.text('not found', 404);
    }
    todo.done = !todo.done;
    return c.html(<Item todo={todo} />);
  });

  app.delete('/todo/:id', (c) => {
    const id = c.req.param('id');
    const index = todos.findIndex((entry) => entry.id === id);
    if (index === -1) {
      return c.text('not found', 404);
    }
    todos.splice(index, 1);
    // Return empty content so htmx swaps the target to nothing.
    return c.html('');
  });

  app.get('/todos.json', (c) => c.json(todos));

  app.notFound((c) => c.text('ページが見つかりませんでした。', 404));
  app.onError((err, c) => {
    console.error(err);
    return c.text('サーバーエラーが発生しました。', 500);
  });

  return app;
};
/** @jsxImportSource hono/jsx */
