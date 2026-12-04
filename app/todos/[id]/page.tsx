"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseId, priorityLabels, useAddImages, useDeleteImage, useDeleteTodo, useTodo, useToggleTodo, useUpdateTodo } from "../queries";
import { TaskForm } from "../task-form";

const maxImagesPerTodo = 10;

export default function TodoPage() {
  const { id } = useParams<{ id: string }>();
  const todoId = parseId(id);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 p-4 sm:p-8">
      <Link href="/todos" className="text-sm underline underline-offset-4">All tasks</Link>
      {todoId && <TodoDetails key={todoId} id={todoId} />}
    </main>
  );
}

function TodoDetails({ id }: { id: number }) {
  const router = useRouter();
  const task = useTodo(id);
  const update = useUpdateTodo(id);
  const toggle = useToggleTodo();
  const remove = useDeleteTodo();
  const addImages = useAddImages(id);
  const removeImage = useDeleteImage();
  const [editing, setEditing] = useState(false);
  const pending = update.isPending || toggle.isPending || remove.isPending || addImages.isPending || removeImage.isPending;

  const todo = task.data;
  if (!todo) return null;

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const files = new FormData(form).getAll("images").filter((value): value is File => value instanceof File && !!value.name);
    if (files.length) addImages.mutate(files, { onSuccess: () => form.reset() });
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold wrap-break-word">{todo.name}</h1>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={pending} onClick={() => { update.reset(); setEditing(true); }}>Edit</Button>
          <Button variant="destructive" disabled={pending} onClick={() => {
            if (window.confirm(`Delete “${todo.name}” and its images?`)) {
              remove.mutate(id, { onSuccess: () => router.push("/todos") });
            }
          }}>Delete task</Button>
        </div>
      </header>
      <section className="space-y-4 rounded-xl border p-4 sm:p-5" aria-label="Task details">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-muted px-3 py-1 text-sm font-medium">{todo.isCompleted ? "Completed" : "Active"}</span>
          <Button variant="outline" disabled={pending} onClick={() => toggle.mutate(id)}>
            {todo.isCompleted ? "Reopen task" : "Mark completed"}
          </Button>
        </div>
        <p className="whitespace-pre-wrap wrap-break-word">{todo.description}</p>
        <dl className="grid grid-cols-2 gap-3 border-t pt-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted-foreground">Assignee</dt><dd>{todo.owner?.name ?? "Unassigned"}</dd></div>
          <div><dt className="text-muted-foreground">Priority</dt><dd>{priorityLabels[todo.priority]}</dd></div>
          <div><dt className="text-muted-foreground">Due date</dt><dd>{todo.dueDate ?? "—"}</dd></div>
        </dl>
      </section>
      <section className="space-y-4 rounded-xl border p-4 sm:p-5" aria-labelledby="task-images">
        <h2 id="task-images" className="text-lg font-semibold">Images ({todo.images.length}/{maxImagesPerTodo})</h2>
        {!!todo.images.length && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {todo.images.map((image, index) => (
              <figure key={image.id} className="grid gap-2 overflow-hidden rounded-lg border p-2">
                <a href={image.url} target="_blank" rel="noreferrer">
                  <img src={image.url} alt={`Task image ${index + 1}`} loading="lazy" className="aspect-square w-full rounded-md bg-muted object-cover" />
                </a>
                <Button variant="destructive" disabled={pending} onClick={() => {
                  if (window.confirm("Remove this image?")) removeImage.mutate(image.id);
                }}>Remove image {index + 1}</Button>
              </figure>
            ))}
          </div>
        )}
        {todo.images.length < maxImagesPerTodo && (
          <form key={todo.images.length} className="flex flex-wrap items-end gap-3" onSubmit={upload}>
            <label className="grid max-w-full gap-2 text-sm">Add images
              <Input type="file" name="images" accept=".jpg,.jpeg,.png,.webp,.gif" multiple required disabled={pending} />
            </label>
            <Button type="submit" disabled={pending}>Upload</Button>
          </form>
        )}
      </section>
      {editing && (
        <TaskForm task={todo} pending={update.isPending} onCancel={() => setEditing(false)}
          onSave={(input) => update.mutate(input, { onSuccess: () => setEditing(false) })} />
      )}
    </>
  );
}
