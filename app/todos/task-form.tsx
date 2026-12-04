"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useUsers } from "../users/queries";
import { isPriority, parseId, priorities, priorityLabels, type Todo, type TodoInput } from "./queries";

export function TaskForm({ task, pending, onCancel, onSave }: {
  task?: Todo;
  pending: boolean;
  onCancel: () => void;
  onSave: (input: TodoInput, images: File[]) => void;
}) {
  const [userId, setUserId] = useState(task?.userId ?? task?.owner?.id);
  const users = useUsers().data?.data ?? [];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const values = new FormData(event.currentTarget);
    const name = String(values.get("name") ?? "").trim();
    const description = String(values.get("description") ?? "").trim();
    const priority = values.get("priority");
    const dueDate = String(values.get("dueDate") ?? "") || null;
    const assignee = parseId(values.get("userId"));
    const images = values.getAll("images").filter((value): value is File => value instanceof File && !!value.name);

    if (!name || !description || !assignee || !isPriority(priority)) return;
    onSave({ name, description, userId: assignee, priority, dueDate }, images);
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !pending) onCancel(); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg" showCloseButton={!pending}>
        <DialogHeader><DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle></DialogHeader>
        <form className="grid gap-4" onSubmit={submit}>
          <fieldset className="grid min-w-0 gap-4" disabled={pending}>
            <label className="grid gap-2">Name<Input name="name" defaultValue={task?.name} maxLength={100} required /></label>
            <label className="grid gap-2">Description<textarea name="description" defaultValue={task?.description}
              rows={4} maxLength={1000} required className="resize-y rounded-lg border p-2" /></label>
            <label className="grid gap-2">Assignee
              <select name="userId" value={userId ?? ""} required className="h-8 rounded-lg border bg-background px-2"
                onChange={(event) => setUserId(parseId(event.target.value))}>
                <option value="">Select assignee</option>
                {userId !== undefined && !users.some((user) => user.id === userId) && (
                  <option value={userId}>
                    {task?.owner?.id === userId ? task.owner.name : `User #${userId}`}
                  </option>
                )}
                {users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-2">Priority
                <select name="priority" defaultValue={task?.priority ?? "medium"} className="h-8 rounded-lg border px-2">
                  {priorities.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}
                </select>
              </label>
              <label className="grid gap-2">Due date<Input name="dueDate" type="date" defaultValue={task?.dueDate?.slice(0, 10)} /></label>
            </div>
            {!task && (
              <label className="grid gap-2">Images
                <Input name="images" type="file" accept=".jpg,.jpeg,.png,.webp,.gif" multiple required />
                <span className="text-muted-foreground">1–5 images, up to 5 MB each.</span>
              </label>
            )}
          </fieldset>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>Cancel</Button>
            <Button type="submit" disabled={pending}>{task ? "Save changes" : "Create task"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
