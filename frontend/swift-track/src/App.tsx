import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get("http://localhost:3000")
      .then(res => setMessage(res.data))
      .catch(err => {
        setError(err.message);
        console.error(err);
      });
  }, []);

  return (
    <div>
      <h1>Swift Logistics Portal</h1>
      {message &&
        <p>API Response: {message}</p>}
      {error && <p>Error: {error}</p>}
    </div>
  );
}

export default App;