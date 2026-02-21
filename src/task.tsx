import { useEffect, useState } from "react";
import { supabase } from "./supabase-client";
import type { Session } from "@supabase/supabase-js";

interface Task {
  id: number;
  title: string;
  description: string;
  created_at: string;
}

type TTaskProps = {
  session: Session;
};

const Task = ({ session }: TTaskProps) => {
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
  });
  const [tasks, setTasks] = useState<Task[]>([]);

  const fetchTask = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", {
        ascending: true,
      });

      const { data:tesData } = await supabase.auth.getUser()
        console.log("tes Data User Get : ", tesData.user)

    if (error) {
      alert(error);
      return;
    }
    setTasks(data);
  };

  useEffect(() => {
    fetchTask();
    
  }, []);

  useEffect(() => {
    const channel = supabase.channel("tasks-channel");
    channel
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks",  },
        (payload) => {
          console.log("Change:", payload);

        if (payload.eventType === "INSERT") {
          setTasks((prev) => [...prev, payload.new as Task]);
        }

        if (payload.eventType === "DELETE") {
          setTasks((prev) =>
            prev.filter((task) => task.id !== payload.old.id)
          );
        }
        },
      ).subscribe((status) => console.log("Subscription status : ",status));
      return () => {
    channel.unsubscribe();
  };
  }, []);

  console.log(tasks);
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setNewTask({
      ...newTask,
      [e.target.name]: e.target.value,
    });
  };
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { error } = await supabase
      .from("tasks")
      .insert({ ...newTask, email: session.user.email });
    if (error) {
      alert(error);
    } else {
      setNewTask({
        title: "",
        description: "",
      });
    }
    fetchTask();
  };

  const handleDelete = async (id: number) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) {
      alert(error);
      return;
    }
    fetchTask();
  };

  const handleUpdate = async (id: number) => {
    const { error } = await supabase.from("tasks").update(newTask).eq("id", id);
    if (error) {
      alert(error);
      return;
    }
    setNewTask({
      title: "",
      description: "",
    });
    fetchTask();
  };
  return (
    <>
      <div className="flex-col flex gap-3 justify-center w-1/2">
        <div className="font-bold text-2xl text-center">Task Manager CRUD</div>
        <form onSubmit={(e) => handleSubmit(e)}>
          <div className="flex flex-col gap-2">
            <label htmlFor="title">Task Title</label>
            <input
              type="text"
              name="title"
              className="w-full p-2 border border-gray-400 rounded-md shadow-2xl"
              placeholder="Task Title"
              id="title"
              value={newTask.title}
              onChange={(e) => handleChange(e)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="description">Task Description</label>
            <textarea
              name="description"
              className="w-full p-2 border border-gray-400 rounded-md shadow-2xl"
              placeholder="Task Description"
              id="description"
              value={newTask.description}
              onChange={(e) => handleChange(e)}
            />
          </div>
          <div>
            <button
              type="submit"
              className="w-full mt-2 p-2 hover:bg-gray-600 border cursor-pointer border-gray-400 rounded-md shadow-2xl"
            >
              Add Task
            </button>
          </div>
        </form>
        {tasks.map((task) => {
          return (
            <div
              key={task.id}
              className="border border-white w-full flex flex-col items-center p-4 rounded-md gap-3"
            >
              <p>{task.title}</p>
              <p>{task.description}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleUpdate(task.id)}
                  className="w-full hover:bg-gray-600 p-2 border cursor-pointer border-gray-400 rounded-md shadow-2xl"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="w-full hover:bg-gray-600 p-2 border cursor-pointer border-gray-400 rounded-md shadow-2xl"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Task;
