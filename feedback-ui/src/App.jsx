import { useState } from "react";
import "./App.css";

const WEBHOOK_URL =
  "https://mohamedkamel90.app.n8n.cloud/webhook/feedback-analyzer";

function App() {
  const [feedback, setFeedback] = useState("");
  const [result, setResult] = useState(null);
  const [rawResult, setRawResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async (e) => {
    e.preventDefault();

    if (!feedback.trim()) {
      setError("Please enter feedback first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setRawResult("");

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          feedback: feedback,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Failed to analyse feedback.");
      }

      setResult(data);
      setRawResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFeedback("");
    setResult(null);
    setRawResult("");
    setError("");
  };

  return (
    <main className="page">
      <section className="container">
        <div className="header">
          <span className="badge">AI Agent</span>
          <h1>Business Feedback Analyzer</h1>
          <p>
            Enter customer feedback and generate a structured business report
            using your n8n AI Agent workflow.
          </p>
        </div>

        <form className="form" onSubmit={handleAnalyze}>
          <label htmlFor="feedback">Customer Feedback</label>

          <textarea
            id="feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Example: The service was slow but the support team was polite and helpful."
            rows={7}
          />

          <div className="actions">
            <button type="submit" disabled={loading}>
              {loading ? "Analysing..." : "Analyze Feedback"}
            </button>

            <button type="button" className="secondary" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>

        {error && <div className="error">{error}</div>}

        {result && (
          <section className="resultCard">
            <div className="resultHeader">
              <h2>AI Report</h2>
              <span className={`priority ${result.priority?.toLowerCase()}`}>
                {result.priority || "N/A"}
              </span>
            </div>

            <div className="grid">
              <div className="box">
                <h3>Summary</h3>
                <p>{result.summary || "No summary returned."}</p>
              </div>

              <div className="box">
                <h3>Sentiment</h3>
                <p>{result.sentiment || "No sentiment returned."}</p>
              </div>
            </div>

            <div className="box">
              <h3>Problems</h3>
              {Array.isArray(result.problems) && result.problems.length > 0 ? (
                <ul>
                  {result.problems.map((problem, index) => (
                    <li key={index}>{problem}</li>
                  ))}
                </ul>
              ) : (
                <p>No problems returned.</p>
              )}
            </div>

            <div className="box">
              <h3>Recommendations</h3>
              {Array.isArray(result.recommendations) &&
              result.recommendations.length > 0 ? (
                <ul>
                  {result.recommendations.map((recommendation, index) => (
                    <li key={index}>{recommendation}</li>
                  ))}
                </ul>
              ) : (
                <p>No recommendations returned.</p>
              )}
            </div>

            <details className="raw">
              <summary>View raw JSON</summary>
              <pre>{rawResult}</pre>
            </details>
          </section>
        )}
      </section>
    </main>
  );
}

export default App;