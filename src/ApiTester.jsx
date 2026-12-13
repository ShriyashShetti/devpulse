
import { useState } from "react";

function ApiTester() {
  const [url, setUrl] = useState("https://jsonplaceholder.typicode.com/posts/1");
  const [method, setMethod] = useState("GET");
  const [body, setBody] = useState('{\n  "title": "DevPulse Test",\n  "body": "Testing API",\n  "userId": 1\n}');
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState("");
  const [responseTime, setResponseTime] = useState("");
  const [loading, setLoading] = useState(false);

  const sendRequest = async () => {
    if (!url.trim()) {
      setResponse("Please enter an API URL.");
      return;
    }

    setLoading(true);
    setResponse("");
    setStatus("");
    setResponseTime("");

    const startTime = performance.now();

    try {
      const options = { method };

      if (["POST", "PUT", "PATCH"].includes(method)) {
        options.headers = { "Content-Type": "application/json" };
        options.body = body;
      }

      const result = await fetch(url, options);
      const data = await result.text();

      setStatus(`${result.status} ${result.statusText}`);
      setResponse(data);
      setResponseTime(`${Math.round(performance.now() - startTime)} ms`);
    } catch (error) {
      setStatus("Request Failed");
      setResponse(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="api-tester">
      <h2>API Request Tester</h2>
      <p>Send HTTP requests and inspect API responses.</p>

      <div className="request-row">
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          {["GET", "POST", "PUT", "PATCH", "DELETE"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter API URL"
        />

        <button onClick={sendRequest} disabled={loading}>
          {loading ? "Sending..." : "Send"}
        </button>
      </div>

      {["POST", "PUT", "PATCH"].includes(method) && (
        <div className="request-body">
          <h3>Request Body (JSON)</h3>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows="7"
          />
        </div>
      )}

      <div className="response-panel">
        <h3>Response</h3>
        <div className="response-info">
          <span>Status: {status || "Waiting..."}</span>
          <span>Time: {responseTime || "--"}</span>
        </div>
        <pre>{response || "Your API response will appear here."}</pre>
      </div>
    </div>
  );
}

export default ApiTester;
