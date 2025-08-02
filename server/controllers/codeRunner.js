import fs from "fs";
import { exec } from "child_process";
import { randomUUID } from "crypto";

const runCode = (code, language) => {
  return new Promise((resolve) => {
    const id = randomUUID();
    let fileName = "", command = "", execFile = "";

    // Sanitize code: remove non-breaking space and non-ASCII chars
    const cleanCode = code
      .replace(/\u00a0/g, ' ')
      .replace(/[^\x00-\x7F]/g, '');

    const cleanup = () => {
      try {
        if (fs.existsSync(fileName)) fs.unlinkSync(fileName);
        if (execFile && fs.existsSync(execFile)) fs.unlinkSync(execFile);
        // Java .class cleanup
        if (language === "java" && fs.existsSync("Main.class")) fs.unlinkSync("Main.class");
      } catch (_) {}
    };

    switch (language) {
      case "python":
        fileName = `temp_${id}.py`;
        fs.writeFileSync(fileName, cleanCode);
        command = `python ${fileName}`;
        break;

      case "javascript":
        fileName = `temp_${id}.js`;
        fs.writeFileSync(fileName, cleanCode);
        command = `node ${fileName}`;
        break;

      case "c":
        fileName = `temp_${id}.c`;
        execFile = `temp_${id}.exe`;
        fs.writeFileSync(fileName, cleanCode);
        command = `gcc ${fileName} -o ${execFile} && ${execFile}`;
        break;

      case "cpp":
        fileName = `temp_${id}.cpp`;
        execFile = `temp_${id}.exe`;
        fs.writeFileSync(fileName, cleanCode);
        command = `g++ ${fileName} -o ${execFile} && ${execFile}`;
        break;

      case "java":
        fileName = "Main.java";
        fs.writeFileSync(fileName, cleanCode);
        command = `javac Main.java && java Main`;
        break;

      case "csharp":
        fileName = `Program${id}.cs`;
        execFile = `Program${id}.exe`;
        fs.writeFileSync(fileName, cleanCode);
        command = `csc ${fileName} && ${execFile}`;
        break;

      default:
        return resolve("❌ Unsupported language");
    }

    exec(command, (err, stdout, stderr) => {
      cleanup();
      if (err || stderr) return resolve(stderr || err.message);
      resolve(stdout);
    });
  });
};

export default runCode;
