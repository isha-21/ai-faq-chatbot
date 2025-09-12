import { useEffect, useState } from "react";

function App() {
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/health")
      .then((res) => res.json())
      .then((data) => setStatus(data.message));
  }, []);

  return <h1>{status || "Loading..."}</h1>;
}

export default App;
