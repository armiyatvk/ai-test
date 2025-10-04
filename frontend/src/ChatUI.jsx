import {useState} from "react";

export default function ChatUI() {
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState([]);
  const [image, setImage] = useState(null);
  const [translate, setTranslate] = useState(false);

  async function send() {
    if (!msg && !image) return alert("Please type a message or select an image!");

    const endpoint = image ? "/photo-help" : translate ? "/translate" : "/chat";

    const body = image
      ? (() => {
          const f = new FormData();
          f.append("image", image);
          f.append("description", msg || ""); // ensure text goes through
          return f;
        })()
      : JSON.stringify({message: msg});

    const res = await fetch(`http://localhost:3000${endpoint}`, {
      method: "POST",
      headers: image ? {} : {"Content-Type": "application/json"},
      body,
    });

    const data = await res.json();

    // only reset after successful send
    setChat((c) => [...c, {role: "user", text: msg || "[photo uploaded]"}, {role: "ai", text: data.reply || data.analysis || data.translation}]);

    // clear input + preview
    setMsg("");
    setImage(null);
    document.getElementById("preview").style.display = "none";
  }

  return (
    <div>
      <div
        style={{
          height: 300,
          overflowY: "auto",
          border: "1px solid #ccc",
          marginBottom: 10,
          padding: 10,
        }}
      >
        {chat.map((m, i) => (
          <p key={i}>
            <b>{m.role}:</b> {m.text}
          </p>
        ))}
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) {
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
              const preview = document.getElementById("preview");
              preview.src = reader.result;
              preview.style.display = "block";
            };
            reader.readAsDataURL(file);
          }
        }}
      />

      <img
        id="preview"
        alt="Preview"
        style={{
          display: "none",
          maxWidth: "100%",
          marginTop: "10px",
          borderRadius: "10px",
        }}
      />

      <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Type message..." />
      <button onClick={send}>Send</button>
      <button onClick={() => setTranslate((t) => !t)}>Translate: {translate ? "ON" : "OFF"}</button>
    </div>
  );
}
