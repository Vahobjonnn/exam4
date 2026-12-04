"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiError } from "@/lib/tasks-api";
import { useUsers } from "./queries";

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<boolean>();
  const users = useUsers({ search: search || undefined, status });

  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 p-4 sm:p-8">
      <h1 className="text-3xl font-semibold">Users</h1>
      <div className="flex flex-wrap items-center gap-3">
        <form className="flex gap-2" onSubmit={(event) => {
          event.preventDefault();
          setSearch(String(new FormData(event.currentTarget).get("search") ?? "").trim());
        }}>
          <Input type="search" name="search" aria-label="Search users" placeholder="Search by name" />
          <Button type="submit" variant="outline">Search</Button>
        </form>
        <select aria-label="User status" className="h-8 rounded-lg border px-3 text-sm"
          value={status?.toString() ?? ""} onChange={(event) => {
            const value = event.target.value;
            setStatus(value ? value === "true" : undefined);
          }}>
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>
      {users.isPending && <p role="status">Loading users…</p>}
      {users.isError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-destructive">
          {apiError(users.error)}
          <Button variant="outline" onClick={() => void users.refetch()}>Retry</Button>
        </div>
      )}
      {users.data && (users.data.data.length ? (
        <section className="overflow-hidden rounded-xl border" aria-label="Users list">
          <Table>
            <TableHeader><TableRow className="bg-muted/60">
              <TableHead className="pl-4">Name</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tasks</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {users.data.data.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="py-3 pl-4 font-medium">{user.name}</TableCell>
                  <TableCell>{user.age}</TableCell>
                  <TableCell>{user.status ? "Active" : "Inactive"}</TableCell>
                  <TableCell><Link href={`/todos?userId=${user.id}`} className="underline underline-offset-4">View tasks</Link></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="border-t px-4 py-3 text-sm text-muted-foreground">
            Showing {users.data.data.length} of {users.data.totalCount}
          </p>
        </section>
      ) : <p>No users found.</p>)}
    </main>
  );
}
