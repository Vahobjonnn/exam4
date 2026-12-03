"use client";
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import React from 'react'
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from '@/components/ui/input';
const Todos = () => {
    const { data } =
        useQuery({
            queryKey: ["todos"],
            queryFn: async () => {
                const { data } = await axios.get("https://to-dos-api.softclub.tj/api/todos");
                return data;
            },
        });
    const { data: usersData } =
        useQuery({
            queryKey: ["users"],
            queryFn: async () => {
                const { data } = await axios.get("https://to-dos-api.softclub.tj/api/users");
                return data;
            },
        });
        function handleDelete(id) {
       try {
            axios.delete(`https://to-dos-api.softclub.tj/api/todos/${id}`);
            
        } catch (error) {
            console.error(error);
        }
    }   
    async function handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData();
       formData.append("images ", e.target[0].files[0]);
        formData.append("name", e.target.Name.value);
        formData.append("description", e.target.Description.value);
        formData.append("userId", e.target.priority.value);
        formData.append("dueDate", e.target.date.value);    
        console.log(formData);             
    }      
    return (
        <>
            <Dialog>
                <DialogTrigger>Open</DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Are you absolutely sure?</DialogTitle>
                        <DialogDescription>
                            <form onSubmit={handleSubmit} className='flex flex-col gap-4' action="">
                                <Input type="file" />
                                <Input placeholder="Name" name="Name" />
                                <Input placeholder="Description" name="Description" />
                                <select className='w-[350px] p-3' name="priority" id="priority">
                                    {usersData?.data.map((el) => {
                                        return <option value={el.id}>{el.name}</option>
                                    })}
                                </select>
                                <Input type="date" name="date" />
                                <button className='p-3 bg-blue-500 text-white' type="submit">Submit</button>       
                            </form>
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
            <div className="grid grid-cols-5 gap-4 p-4 bg-white text-3xl">
                {data?.data.map((el) => {
                    return <div className='flex flex-col gap-2 p-4 bg-gray-200 text-black' key={el.id}>
                        <Carousel className="w-[200px] mx-auto">
                            <CarouselContent className="w-[200px] h-[200px]">
                                {el.images?.map((img) => {
                                    return <CarouselItem key={img.url}>
                                        <img className='w-[200px]' src={img.url} alt="" />
                                    </CarouselItem >
                                })}
                            </CarouselContent>
                            <CarouselPrevious />
                            <CarouselNext />
                        </Carousel>

                        <h1>{el.name}</h1>
                        <h1>{el.description}</h1>
                        <h1>{el.isCompleted ? "Completed" : "Pending.."}</h1>
                        <h1>{el.priority}</h1>
                        <h1>{el.dueDate}</h1>
                        <button onClick={() => handleDelete(el.id)}>DELETE</button>
                    </div>
                })}
            </div>
        </>
    )
}

export default Todos