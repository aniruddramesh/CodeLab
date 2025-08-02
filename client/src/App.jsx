import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import socket from './socket';

function App() {
  const [code, setCode] = useState("// Start coding...");
  const [language, setLanguage] = useState("python");
  const [output, setOutput] = useState("");

  useEffect(() => {
    socket.on("code-update", (newCode) => {
      setCode(newCode);
    });

    return () => {
      socket.off("code-update");
    };
  }, []);

  const handleChange = (value) => {
    setCode(value);
    socket.emit("code-change", value);
  };

  const runCode = async () => {
    try {
      const res = await fetch("http://localhost:5000/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });

      const data = await res.json();
      setOutput(data.output || data.error);
    } catch (err) {
      setOutput("Error running code: " + err.message);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1 style={{ textAlign: "center" }}>CodeLab</h1>

      <div style={{ marginBottom: 10 }}>
        <select onChange={(e) => setLanguage(e.target.value)} value={language}>
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="c">C</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
          <option value="csharp">C#</option>
        </select>

        <button onClick={runCode} style={{ marginLeft: 10 }}>
          Run Code
        </button>
      </div>

      <Editor
        height="70vh"
        language={language}  // updated to switch language dynamically
        value={code}
        onChange={handleChange}
      />

      <div style={{ marginTop: 20 }}>
        <h3>Output:</h3>
        <pre>{output}</pre>
      </div>
    </div>
  );
}

export default App;
