import { useState, useEffect, useRef } from "react";
import {
  Brain,
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  BookOpen,
  Lightbulb,
  AlertCircle,
  Languages,
} from "lucide-react";
import {
  sendTutorMessage,
  type ChatMessage,
} from "../lib/api";
import {
  startListening,
  stopListening,
  speakText,
  stopSpeaking,
  isSpeechRecognitionSupported,
} from "../lib/speech";
import { scopedStorageKey } from "../lib/userStorage";
import "./AITutor.css";

const QUICK_PROMPTS = [
  "Explain this using a simple real-world analogy",
  "Give me a step-by-step example",
  "What is the most common exam question on this?",
  "Explain like I'm a beginner (ELI5)",
];

interface AITutorPageProps {
  initialSubject?: string;
  initialTopic?: string;
}

export function AITutorPage({ initialSubject = "Computer Science", initialTopic = "" }: AITutorPageProps) {
  const [subject, setSubject] = useState(initialSubject);
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [language, setLanguage] = useState<"english" | "hindi" | "hinglish">("english");

  const [inputMessage, setInputMessage] = useState(
    initialTopic ? `Can you explain ${initialTopic} in depth with examples?` : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Voice States
  const [isRecording, setIsRecording] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<number | null>(null);
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(false);

  // Chat History
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(scopedStorageKey("learnos_tutor_chat"));
      if (saved) return JSON.parse(saved);
    } catch {
      // LocalStorage fallback
    }
    return [
      {
        role: "assistant",
        content:
          "Namaste & Hello! I am your LearnOS AI Voice Tutor. Ask me any concept, theorem, or question in English or Hindi (हिन्दी / Hinglish). You can speak using the microphone or type below!",
      },
    ];
  });

  const [suggestedFollowups, setSuggestedFollowups] = useState<string[]>([
    "How does CPU context switching work?",
    "Explain Binary Search Trees in simple terms",
    "Database Normalization 1NF to BCNF samjhao",
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Persist chat per account
  useEffect(() => {
    try {
      localStorage.setItem(
        scopedStorageKey("learnos_tutor_chat"),
        JSON.stringify(messages)
      );
    } catch {
      // Storage fallback
    }
  }, [messages]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, []);

  const getSpeechLangCode = (): "en-IN" | "en-US" | "hi-IN" => {
    if (language === "hindi") return "hi-IN";
    return "en-IN";
  };

  // Toggle Voice Input (Microphone)
  const handleToggleVoiceInput = () => {
    if (isRecording) {
      stopListening();
      setIsRecording(false);
      setInterimTranscript("");
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      alert("Microphone recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    setIsRecording(true);
    setInterimTranscript("");
    setError("");

    startListening({
      lang: getSpeechLangCode(),
      continuous: true,
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setInterimTranscript("");
        } else {
          setInterimTranscript(transcript);
        }
      },
      onError: (errMsg) => {
        setError(errMsg);
        setIsRecording(false);
        setInterimTranscript("");
      },
      onEnd: () => {
        setIsRecording(false);
        setInterimTranscript("");
      },
    });
  };

  // Text-to-Speech Playback
  const handleSpeakMessage = (text: string, index: number) => {
    if (speakingMessageIndex === index) {
      stopSpeaking();
      setSpeakingMessageIndex(null);
      return;
    }

    setSpeakingMessageIndex(index);
    speakText(text, {
      lang: getSpeechLangCode(),
      rate: 1.0,
      onEnd: () => setSpeakingMessageIndex(null),
      onError: () => setSpeakingMessageIndex(null),
    });
  };

  // Send message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || loading) return;

    if (isRecording) {
      stopListening();
      setIsRecording(false);
    }
    stopSpeaking();
    setSpeakingMessageIndex(null);

    const userMessage: ChatMessage = { role: "user", content: text };
    const updatedHistory = [...messages, userMessage];

    setMessages(updatedHistory);
    setInputMessage("");
    setLoading(true);
    setError("");

    try {
      const response = await sendTutorMessage({
        message: text,
        subject,
        difficulty,
        language,
        history: updatedHistory,
      });

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: response.reply,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      if (response.suggested_followups && response.suggested_followups.length > 0) {
        setSuggestedFollowups(response.suggested_followups);
      }

      // Auto speak if enabled
      if (autoSpeakEnabled) {
        const newMsgIndex = updatedHistory.length;
        handleSpeakMessage(response.reply, newMsgIndex);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get response from AI tutor.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Clear all conversation history with AI Tutor?")) {
      stopSpeaking();
      setSpeakingMessageIndex(null);
      setMessages([
        {
          role: "assistant",
          content:
            "Chat cleared! Ask me any academic question or concept doubt in English or Hindi.",
        },
      ]);
    }
  };

  return (
    <section className="page-content ai-tutor-page">
      {/* Header */}
      <div className="tutor-header">
        <div className="tutor-header-title">
          <p className="eyebrow">
            <Brain size={15} />
            INTERACTIVE VOICE & CHAT STUDY TUTOR
          </p>
          <h1>AI Tutor</h1>
          <p className="muted">
            Ask doubts, learn complex university concepts step-by-step, and listen to voice explanations in
            English or Hindi.
          </p>
        </div>

        {/* Clear Chat Button */}
        <button className="clear-tutor-chat-btn" onClick={handleClearChat} title="Reset chat">
          <RotateCcw size={14} />
          Reset Chat
        </button>
      </div>

      {/* Control Bar: Subject, Level, Language, Auto-Speak */}
      <div className="tutor-control-bar panel">
        <div className="control-item">
          <BookOpen size={15} />
          <label htmlFor="tutor-subject-input">Subject</label>
          <input
            id="tutor-subject-input"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Operating Systems, DSA, DBMS"
          />
        </div>

        <div className="control-item">
          <Sparkles size={15} />
          <label htmlFor="tutor-difficulty-select">Depth</label>
          <select
            id="tutor-difficulty-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="Beginner">Beginner (ELI5 / Visual)</option>
            <option value="Intermediate">Intermediate (University)</option>
            <option value="Advanced">Advanced (Systems / Math)</option>
          </select>
        </div>

        <div className="control-item">
          <Languages size={15} />
          <label htmlFor="tutor-language-select">Voice & Language</label>
          <select
            id="tutor-language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
          >
            <option value="english">English (Standard)</option>
            <option value="hindi">Hindi (हिन्दी)</option>
            <option value="hinglish">Hinglish (Hindi + Tech)</option>
          </select>
        </div>

        <div className="auto-speak-toggle">
          <button
            type="button"
            className={`toggle-voice-btn ${autoSpeakEnabled ? "active" : ""}`}
            onClick={() => {
              if (autoSpeakEnabled) stopSpeaking();
              setAutoSpeakEnabled(!autoSpeakEnabled);
            }}
            title="Automatically speak AI responses out loud"
          >
            {autoSpeakEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>Auto-readout: {autoSpeakEnabled ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Chat Messages Stream */}
      <div className="tutor-chat-container panel">
        <div className="messages-stream">
          {messages.map((msg, index) => {
            const isUser = msg.role === "user";
            const isSpeakingThis = speakingMessageIndex === index;

            return (
              <div
                key={index}
                className={`message-bubble-wrapper ${isUser ? "user-wrapper" : "assistant-wrapper"}`}
              >
                {!isUser && (
                  <div className="tutor-avatar">
                    <Brain size={18} />
                  </div>
                )}

                <div className={`message-bubble ${isUser ? "user-bubble" : "assistant-bubble"}`}>
                  <div className="message-content">
                    <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{msg.content}</p>
                  </div>

                  {/* Message Action Footer */}
                  {!isUser && (
                    <div className="assistant-bubble-actions">
                      <button
                        className={`speak-bubble-btn ${isSpeakingThis ? "speaking" : ""}`}
                        onClick={() => handleSpeakMessage(msg.content, index)}
                        title={isSpeakingThis ? "Stop speaking" : "Listen to this answer"}
                      >
                        {isSpeakingThis ? (
                          <>
                            <VolumeX size={13} />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 size={13} />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* AI Thinking Animation */}
          {loading && (
            <div className="message-bubble-wrapper assistant-wrapper">
              <div className="tutor-avatar pulse">
                <Brain size={18} />
              </div>
              <div className="message-bubble assistant-bubble loading-bubble">
                <div className="typing-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <small className="muted">
                  {language === "hindi"
                    ? "उत्तर तैयार किया जा रहा है..."
                    : language === "hinglish"
                    ? "Tutor soch raha hai..."
                    : "LearnOS Tutor is thinking..."}
                </small>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Error Notification */}
        {error && (
          <div className="tutor-error-bar" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Suggested Quick Followup Chips */}
        {suggestedFollowups.length > 0 && (
          <div className="suggested-chips-tray">
            <span className="chips-label">
              <Lightbulb size={13} />
              Follow-ups:
            </span>
            <div className="chips-scroll">
              {suggestedFollowups.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="followup-chip"
                  onClick={() => handleSendMessage(chip)}
                  disabled={loading}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recording Visualizer Wave Banner */}
        {isRecording && (
          <div className="voice-recording-banner">
            <div className="rec-dot-pulse" />
            <div className="rec-text-wrap">
              <span>Listening in {language === "hindi" ? "Hindi (हिन्दी)" : "English / Hinglish"}...</span>
              {interimTranscript && (
                <span className="live-interim-preview">"{interimTranscript}"</span>
              )}
            </div>
            <button className="stop-rec-btn" onClick={handleToggleVoiceInput}>
              Done speaking
            </button>
          </div>
        )}

        {/* Input Bar with Voice Mic & Send */}
        <div className="tutor-input-bar">
          {/* Quick Prompts Dropdown or Chips */}
          <div className="quick-prompts-bar">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="quick-prompt-btn"
                onClick={() => setInputMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="input-form-row"
          >
            {/* Microphone Button */}
            <button
              type="button"
              className={`mic-button ${isRecording ? "recording" : ""}`}
              onClick={handleToggleVoiceInput}
              title={isRecording ? "Stop listening" : "Click to speak in Hindi or English"}
            >
              {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            {/* Textarea / Input */}
            <input
              type="text"
              placeholder={
                language === "hindi"
                  ? "अपना प्रश्न यहाँ लिखें या माइक दबाकर बोलें..."
                  : language === "hinglish"
                  ? "Apna doubt yahan likhein ya mic se bolein..."
                  : "Ask anything, clarify a concept, or use the mic to speak..."
              }
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={loading}
            />

            {/* Send Button */}
            <button
              type="submit"
              className="send-button primary-button"
              disabled={!inputMessage.trim() || loading}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
