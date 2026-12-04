"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import { useUsers } from "../users/queries";
import { parseId, priorityLabels, useCreateTodo, useTodos, useToggleTodo, type Todo } from "./queries";
import { TaskForm } from "./task-form";

export default function TodosPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-8">
      <Suspense fallback={null}><TodoList /></Suspense>
    </main>
  );
}

function TodoList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = parseId(searchParams.get("userId"));
  const [search, setSearch] = useState<string>();
  const [adding, setAdding] = useState(false);
  const todos = useTodos({ search, userId });
  const users = useUsers().data?.data ?? [];
  const create = useCreateTodo();
  const toggle = useToggleTodo();

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Todos</h1>
        <Button onClick={() => { create.reset(); setAdding(true); }}>New task</Button>
      </header>
      <section className="flex flex-wrap items-end gap-4 rounded-xl border p-4 text-sm" aria-label="Task filters">
        <form className="flex gap-2" onSubmit={(event) => {
          event.preventDefault();
          const value = String(new FormData(event.currentTarget).get("search") ?? "").trim();
          setSearch(value || undefined);
        }}>
          <Input type="search" name="search" aria-label="Search tasks" placeholder="Search tasks" />
          <Button type="submit" variant="outline">Search</Button>
        </form>
        <label className="grid gap-2 font-medium">Assignee
          <select value={userId ?? ""} className="h-8 min-w-32 rounded-lg border bg-background px-2 font-normal"
            onChange={(event) => {
              const id = parseId(event.target.value);
              router.replace(id ? `/todos?userId=${id}` : "/todos", { scroll: false });
            }}>
            <option value="">All assignees</option>
            {userId !== undefined && !users.some((user) => user.id === userId) && (
              <option value={userId}>User #{userId}</option>
            )}
            {users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
          </select>
        </label>
      </section>
      {todos.data && (todos.data.data.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {todos.data.data.map((todo) => (
              <TodoCard key={todo.id} todo={todo} pending={toggle.isPending} onToggle={() => toggle.mutate(todo.id)} />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">Showing {todos.data.data.length} of {todos.data.totalCount}</p>
        </>
      ) : <p>No tasks found.</p>)}
      {adding && (
        <TaskForm pending={create.isPending} onCancel={() => setAdding(false)}
          onSave={(input, images) => create.mutate({ input, images }, {
            onSuccess: (todo) => { setAdding(false); router.push(`/todos/${todo.id}`); },
          })} />
      )}
    </>
  );
}

function TodoCard({ todo, pending, onToggle }: { todo: Todo; pending: boolean; onToggle: () => void }) {
  return (
    <article className="grid content-start gap-3 overflow-hidden rounded-xl border bg-card p-4">
      {!!todo.images.length && (
        <Carousel className="mx-7 min-w-0" aria-label={`Images for ${todo.name}`}>
          <CarouselContent>
            {todo.images.map((image) => (
              <CarouselItem key={image.id}>
                <img src={image.url} alt={todo.name} loading="lazy"
                  className="aspect-[2/1] w-full rounded-lg bg-muted object-cover" />
              </CarouselItem>
            ))}
          </CarouselContent>
          {todo.images.length > 1 && <><CarouselPrevious className="-left-8" /><CarouselNext className="-right-8" /></>}
        </Carousel>
      )}
      <h2 className="text-lg font-semibold"><Link href={`/todos/${todo.id}`} className="hover:underline">{todo.name}</Link></h2>
      <p className="line-clamp-2 wrap-break-word text-sm text-muted-foreground">{todo.description}</p>
      <p className="text-sm">{todo.owner?.name ?? "Unassigned"} · {priorityLabels[todo.priority]}{todo.dueDate ? ` · ${todo.dueDate}` : ""}</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={todo.isCompleted} disabled={pending}
          aria-label={`Completed: ${todo.name}`} onChange={onToggle} />
        {todo.isCompleted ? "Completed" : "Active"}
      </label>
    </article>
  );
}
