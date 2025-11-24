import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import "./retro.css";

function generateId() {
  return Date.now();
}

function App() {
  const [conversations, setConversations] = useState([
    {
      id: generateId(),
      name: "Chat-1",
      messages: [{ role: "system", content: "HELLO! I AM YOUR AI ASSISTANT. HOW CAN I HELP YOU TODAY?" }]
    }
  ]);
  const [activeId, setActiveId] = useState(conversations[0].id);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState({});
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState("");

  const activeConv = conversations.find(c => c.id === activeId);

  // Ref for autoscroll
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeConv.messages, loading[activeId]]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };

    updateMessages([...activeConv.messages, userMsg]);
    setInput("");
    setLoading(l => ({ ...l, [activeId]: true }));

    try {
      const res = await fetch("http://localhost:3001/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, conversationId: activeId }),
      });
      const data = await res.json();

      updateMessages([
        ...activeConv.messages,
        userMsg,
        { role: "assistant", content: data.answer }
      ]);
    } catch (err) {
      updateMessages([
        ...activeConv.messages,
        userMsg,
        { role: "assistant", content: "SERVER CONNECTION ERROR..." }
      ]);
    }

    setLoading(l => ({ ...l, [activeId]: false }));
  };

  function updateMessages(newMessages) {
    setConversations(convs =>
      convs.map(conv =>
        conv.id === activeId ? { ...conv, messages: newMessages } : conv
      )
    );
  }

  function createConversation() {
    const newId = generateId();
    const newConv = {
      id: newId,
      name: `Chat-${conversations.length + 1}`,
      messages: [{ role: "system", content: "NEW CONVERSATION STARTED!" }]
    };

    setConversations([...conversations, newConv]);
    setActiveId(newId);
    setInput("");
  }

  function selectConversation(id) {
    setActiveId(id);
    setInput("");
  }

  function startEditName(id, name) {
    setEditId(id);
    setEditValue(name);
  }

  function saveEditName(id) {
    setConversations(convs =>
      convs.map(conv =>
        conv.id === id ? { ...conv, name: editValue.trim() || conv.name } : conv
      )
    );
    setEditId(null);
    setEditValue("");
  }

  function handleEditKeyDown(e, id) {
    if (e.key === "Enter") {
      saveEditName(id);
    } else if (e.key === "Escape") {
      setEditId(null);
      setEditValue("");
    }
  }

  return (
    <div className="sci-bg">
      <div className="sci-window">
        <aside className="sci-sidebar">
          <button className="sci-new-chat" onClick={createConversation}>NEW CHAT</button>
          <div className="sci-con
v-list">
            {conversations.map(conv => (
              <div
                key={conv.id}
                className={`sci-conv${conv.id === activeId ? " active" : ""}`}
                onClick={() => selectConversation(conv.id)}
              >
                {editId === conv.id ? (
                  <input
                    className="sci-conv-edit"
                    value={editValue}
                    autoFocus
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={() => saveEditName(conv.id)}
                    onKeyDown={e => handleEditKeyDown(e, conv.id)}
                  />
                ) : (
                  <>
                    <span className="sci-conv-name">{conv.name}</span>
                    {conv.id === activeId && (
                      <span
                        className="sci-conv-edit-icon"
                        title="Rename"
                        onClick={e => {
                          e.stopPropagation();
                          startEditName(conv.id, conv.name);
                        }}
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                          <path d="M5 20L8 21L20 9L16 5L5 16L5 20Z" stroke="#00ffe7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M15 7L18 10" stroke="#00ffe7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </aside>
        <main className="sci-main">
          <div className="sci-header">
            <span className="sci-title">AI Chat</span>
            <span className="sci-settings">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="8" y="2" width="4" height="16" rx="2" stroke="#00ffe7" strokeWidth="2"/>
                <rect x="2" y="8" width="16" height="4" rx="2" stroke="#00ffe7" strokeWidth="2"/>
              </svg>
            </span>
          </div>
          <div className="sci-chat-area">
            <div className="sci-chat-messages">
              {activeConv.messages.map((msg, i) => (
                <div
                  key={i}
                  className={`sci-msg sci-${msg.role}`}
                >
                  {msg.role === "assistant" && (
                    <div className="sci-bot-row">
                      <span className="sci-bot-icon">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                          <rect x="6" y="12" width="24" height="14" rx="4" stroke="#00ffe7" strokeWidth="2"/>
                          <rect x="12" y="18" width="4" height="4" rx="1" fill="#00ffe7"/>
                          <rect x="20" y="18" width="4" height="4" rx="1" fill="#00ffe7"/>
                          <rect x="16" y="26" width="4" height="2" rx="1" fill="#00ffe7"/>
                          <rect x="8" y="10" width="4" height="4" rx="2" stroke="#00ffe7" strokeWidth="2"/>
                          <rect x="24" y="10" width="4" height="4" rx="2" stroke="#00ffe7" strokeWidth="2"/>
                        </svg>
                      </span>
                      <div className="sci-bot-msg">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    </div>
                  )}
                  {msg.role === "user" && (
                    <div className="sci-user-msg">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                  {msg.role === "system" && (
                    <div className="sci-system-msg">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              ))}
              {loading[activeId] && <div className="sci-msg sci-assistant"><div className="sci-bot-row"><span className="sci-bot-icon"><svg width="36" height="36" viewBox="0 0 36 36" fill="none"><rect x="6" y="12" width="24" height="14" rx="4" stroke="#00ffe7" strokeWidth="2"/><rect x="12" y="18" width="4" height="4" rx="1" fill="#00ffe7"/><rect x="20" y="18" width="4" height="4" rx="1" fill="#00ffe7"/><rect x="16" y="26" width="4" height="2" rx="1" fill="#00ffe7"/><rect x="8" y="10" width="4" height="4" rx="2" stroke="#00ffe7" strokeWidth="2"/><rect x="24" y="10" width="4" height="4" rx="2" stroke="#00ffe7" strokeWidth="2"/></svg></span><div className="sci-bot-msg">...</div></div></div>}
              <div ref={messagesEndRef} />
            </div>
            <form className="sci-input-bar" onSubmit={sendMessage}>
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="ENTER MESSAGE..."
                disabled={loading[activeId]}
                autoFocus
              />
              <button className="sci-send" type="submit">
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <path d="M4 14H24M24 14L16 6M24 14L16 22" stroke="#00ffe7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
