import { useEffect, useState } from "react";
import { supabase } from "./supabase-client";

const Auth = () => {
  const [isSignin, setIsSignin] = useState(true);
  const [formValues, setFormValues] = useState({
    email: "",
    password: "",
  });
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    const fetchSession = async() => {
      const currentSession = await supabase.auth.getSession();
      console.log(currentSession);
      setSession(currentSession.data);
    };
    fetchSession();
  }, [])
  const handleChangeSignin = () => {
    setIsSignin(!isSignin);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSignin) {
      const { error: signInError } =
        await supabase.auth.signInWithPassword(formValues);
      if (signInError) {
        alert(`error sign in : ${signInError}`);
      }
      return;
    } else {
      const { error: signUpError } = await supabase.auth.signUp(formValues);
      if (signUpError) {
        alert(`error sign up : ${signUpError}` );
      }
      return;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues({
      ...formValues,
      [e.target.name]: e.target.value,
    });
  };
  if(session) return <></>
  return (
    <div className="w-1/2 mt-2">
      <h1 className="font-bold text-2xl text-center mt-4">
        {isSignin ? "Sign In" : "Sign Up"}
      </h1>
      <form onSubmit={(e) => handleSubmit(e)}>
        <div className="flex flex-col gap-2">
          <label htmlFor="email">Email : </label>
          <input
            type="text"
            name="email"
            className="w-full p-2 border border-gray-400 rounded-md shadow-2xl"
            placeholder="email"
            id="email"
            value={formValues.email}
            onChange={(e) => handleChange(e)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            className="w-full p-2 border border-gray-400 rounded-md shadow-2xl"
            placeholder="password"
            id="password"
            value={formValues.password}
            onChange={(e) => handleChange(e)}
          />
        </div>
        <button
          type="submit"
          className="w-full mt-4 p-2 hover:bg-gray-600 border cursor-pointer border-gray-400 rounded-md shadow-2xl "
        >
          {isSignin ? "Sign In" : "Sign Up"}
        </button>
      </form>
      <button
        onClick={handleChangeSignin}
        className="w-full mt-4 p-2 hover:bg-gray-600 border cursor-pointer border-gray-400 rounded-md shadow-2xl "
      >
        {isSignin ? "Switch to Sign Up" : "Switch to Sign In"}
      </button>
    </div>
  );
};

export default Auth;
