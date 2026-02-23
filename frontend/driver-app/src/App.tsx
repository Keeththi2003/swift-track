import { useEffect, useState } from "react";
import { api } from "./services/api";
import './index.css';

function App() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/")
      .then(res => setMessage(res.data))
      .catch(err => {
        setError(err.message);
        console.error(err);
      });
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="w-full max-w-2xl px-8">
      <h1 className="text-4xl font-bold text-white mb-8 text-center">Swift Logistics Portal</h1>
      {message && <p className="text-green-400 bg-gray-800 p-4 rounded-lg mb-4">API Response: {message}</p>}
      {error && <p className="text-red-400 bg-gray-800 p-4 rounded-lg mb-4">Error: {error}</p>}
      </div>
    </div>
  );
}

export default App;