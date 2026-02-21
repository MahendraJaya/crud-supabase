import { useEffect, useState } from "react";
import Auth from "./auth";
import Task from "./task";
import { supabase } from "./supabase-client";

function App() {
  const [session, setSession] = useState<any>(null);
  const fetchSession = async () => {
    const currentSession = await supabase.auth.getSession();
    console.log(currentSession);
    setSession(currentSession.data.session);
  };
  useEffect(() => {
    fetchSession();

    const {data} = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    })

    return () => {
       data.subscription.unsubscribe();
    }
  }, []);
  const handleLogout = async () => {
    await supabase.auth.signOut();
    fetchSession();
  };
  return (
    <div className="bg-black min-h-screen min-w-screen flex flex-col items-center justify-center p-4  text-white">
      {session && (
        <>
          <button className="w-1/2 hover:bg-gray-600 p-2 border cursor-pointer border-gray-400 rounded-md shadow-2xl" onClick={handleLogout}>logout</button>
          <Task session={session}/>
        </>
      )}
      {!session && <Auth/>}
    </div>
  );
}

export default App;
