"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import axios from "axios";
export default function UsersPage() {
  const { data} =
    useQuery({
      queryKey: ["users"],
      queryFn: async () => {
        const {data}=await axios.get("https://to-dos-api.softclub.tj/api/users");
        return data;
      },
    });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-4 bg-white text-3xl">
      <Table>
        <TableCaption>A list of your recent invoices.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
         {data?.data.map((el) => (
            <TableRow className="text-xl" key={el.id}>
              <TableCell className="font-medium">{el.name}</TableCell>
              <TableCell>{el.age}</TableCell>
              <TableCell>
                {el.status ? "Active" : "Inactive"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
