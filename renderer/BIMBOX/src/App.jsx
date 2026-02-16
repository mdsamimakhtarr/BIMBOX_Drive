
import { useState, useEffect } from "react";
import Auth from "./pages/Auth";
import SyncRelease from "./components/SyncRelease";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser && storedUser !== "undefined") {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Invalid user data in localStorage");
      localStorage.removeItem("user"); 
    }
  }, []);

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  return <SyncRelease />;
}

export default App;
