import { useState, useEffect, useRef } from "react";
import {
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
  GraduationCap,
} from "lucide-react";
import { sendTutorMessage, type ChatMessage } from "../lib/api";
import {
  startListening,
  stopListening,
  speakText,
  stopSpeaking,
  isSpeechRecognitionSupported,
  unlockAudioPlayback,
} from "../lib/speech";
import { scopedStorageKey } from "../lib/userStorage";
import { NeonSphereOrb } from "../components/NeonSphereOrb";
import "./AITutor.css";

interface AITutorPageProps {
  initialSubject?: string;
  initialTopic?: string;
}

export function AITutorPage({
  initialSubject = "Computer Science",
  initialTopic = "",
}: AITutorPageProps) {
  const [subject, setSubject] = useState(initialSubject);
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [language, setLanguage] = useState<"english" | "hindi" | "hinglish">(
    "english"
  );

  const [inputMessage, setInputMessage] = useState(
    initialTopic ? `Can you explain ${initialTopic} in depth with examples?` : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Voice States synced with the Scholar Tutor Orb in the chatbot header
  const [isRecording, setIsRecording] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isPreparingSpeech, setIsPreparingSpeech] = useState(false);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<
    number | null
  >(null);
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(true);

  const latestInputRef = useRef("");
  latestInputRef.current = inputMessage;

  // Chat History scoped per account
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(
        scopedStorageKey("learnos_tutor_chat")
      );
      if (saved) return JSON.parse(saved);
    } catch {
      // LocalStorage fallback
    }
    return [
      {
        role: "assistant",
        content:
          "Namaste & Hello! I am your LearnOS Scholar AI Tutor. Ask me any concept, theorem, or coding doubt below—I will explain clearly in text and speak every answer automatically.",
      },
    ];
  });

  const [suggestedFollowups, setSuggestedFollowups] = useState<string[]>([
    "Explain with a simple analogy",
    "How does CPU context switching work?",
    "Give me a step-by-step example",
    "Common exam question on this",
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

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

  // Text-to-Speech synced via onPlaying so the chatbot orb breathes cleanly with audio
  const handleSpeakMessage = (text: string, index: number) => {
    if (speakingMessageIndex === index || isPreparingSpeech) {
      stopSpeaking();
      setIsPreparingSpeech(false);
      setSpeakingMessageIndex(null);
      return;
    }

    unlockAudioPlayback();
    stopSpeaking();
    setIsPreparingSpeech(true);
    setSpeakingMessageIndex(null);

    speakText(text, {
      lang: getSpeechLangCode(),
      rate: 1.0,
      onPlaying: () => {
        setIsPreparingSpeech(false);
        setSpeakingMessageIndex(index);
      },
      onEnd: () => {
        setIsPreparingSpeech(false);
        setSpeakingMessageIndex(null);
      },
      onError: () => {
        setIsPreparingSpeech(false);
        setSpeakingMessageIndex(null);
      },
    });
  };

  // Send message to Gemini Tutor and speak answer automatically when enabled
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? latestInputRef.current).trim();
    if (!text || loading) return;

    if (isRecording) {
      stopListening();
      setIsRecording(false);
      setInterimTranscript("");
    }
    unlockAudioPlayback();
    stopSpeaking();
    setIsPreparingSpeech(false);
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
      if (
        response.suggested_followups &&
        response.suggested_followups.length > 0
      ) {
        setSuggestedFollowups(response.suggested_followups);
      }

      if (autoSpeakEnabled) {
        const newMsgIndex = updatedHistory.length;
        handleSpeakMessage(response.reply, newMsgIndex);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to get response from AI tutor."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVoiceInput = () => {
    if (isRecording) {
      stopListening();
      setIsRecording(false);
      const spoken = [latestInputRef.current.trim(), interimTranscript.trim()]
        .filter(Boolean)
        .join(" ")
        .trim();
      setInterimTranscript("");
      if (spoken) {
        setInputMessage(spoken);
        void handleSendMessage(spoken);
      }
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      alert(
        "Microphone recognition is not supported in this browser. Please use Chrome, Edge, or Safari."
      );
      return;
    }

    unlockAudioPlayback();
    stopSpeaking();
    setIsPreparingSpeech(false);
    setSpeakingMessageIndex(null);
    setIsRecording(true);
    setInterimTranscript("");
    setError("");

    startListening({
      lang: getSpeechLangCode(),
      continuous: true,
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          setInputMessage((prev) =>
            prev ? `${prev} ${transcript}` : transcript
          );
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

  const handleClearChat = () => {
    if (window.confirm("Reset conversation history with Scholar AI Tutor?")) {
      stopSpeaking();
      stopListening();
      setIsRecording(false);
      setIsPreparingSpeech(false);
      setSpeakingMessageIndex(null);
      setMessages([
        {
          role: "assistant",
          content:
            "Session refreshed! Ask me any concept, theorem, or coding doubt below.",
        },
      ]);
    }
  };

  const isTutorSpeaking = speakingMessageIndex !== null;
  const isTutorThinking = loading || isPreparingSpeech;

  return (
    <section className="page-content ai-tutor-page ai-tutor-one-page">
      {/* Compact Header & Controls Row */}
      <div className="tutor-top-strip">
        <div className="tutor-title-group">
          <span className="tutor-badge">
            <GraduationCap size={14} />
            SCHOLAR AI TUTOR
          </span>
          <h1>AI Tutor</h1>
        </div>

        <div className="tutor-compact-controls">
          <div className="tutor-pill-control">
            <BookOpen size={13} />
            <input
              id="tutor-subject-input"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject..."
              aria-label="Study Subject"
            />
          </div>

          <div className="tutor-pill-control">
            <Sparkles size={13} />
            <select
              id="tutor-difficulty-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Explanation Depth"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="tutor-pill-control">
            <Languages size={13} />
            <select
              id="tutor-language-select"
              value={language}
              onChange={(e) =>
                setLanguage(
                  e.target.value as "english" | "hindi" | "hinglish"
                )
              }
              aria-label="Voice and Language"
            >
              <option value="english">English</option>
              <option value="hindi">हिन्दी</option>
              <option value="hinglish">Hinglish</option>
            </select>
          </div>

          <button
            type="button"
            className={`toggle-voice-btn ${autoSpeakEnabled ? "active" : ""}`}
            onClick={() => {
              unlockAudioPlayback();
              if (autoSpeakEnabled) {
                stopSpeaking();
                setSpeakingMessageIndex(null);
              }
              setAutoSpeakEnabled((prev) => !prev);
            }}
            title="Toggle automatic voice playback for Tutor answers"
          >
            {autoSpeakEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{autoSpeakEnabled ? "Auto-Voice ON" : "Auto-Voice OFF"}</span>
          </button>

          <button
            type="button"
            className="clear-tutor-chat-btn"
            onClick={handleClearChat}
            title="Reset chat"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Single Clean Unified Chatbot Card with Embedded Scholar Orb Header */}
      <div className="tutor-chatbot-panel panel">
        {/* Agent Status Header inside Chatbot */}
        <div className="tutor-chatbot-header">
          <button
            type="button"
            className="tutor-inline-orb-btn"
            onClick={() => {
              if (isTutorSpeaking || isPreparingSpeech) {
                stopSpeaking();
                setIsPreparingSpeech(false);
                setSpeakingMessageIndex(null);
              } else {
                handleToggleVoiceInput();
              }
            }}
            title={
              isTutorSpeaking
                ? "Click to stop Tutor voice"
                : "Click to ask by voice"
            }
            aria-label="Scholar Tutor Agent"
          >
            <NeonSphereOrb
              variant="tutor"
              showGradCap
              compact
              speaking={isTutorSpeaking}
              thinking={isTutorThinking}
              active={isRecording || isTutorSpeaking}
            />
          </button>

          <div className="tutor-agent-meta">
            <div className="tutor-agent-name-row">
              <strong>LearnOS Scholar Agent</strong>
              <span className="tutor-agent-status-pill">
                <span
                  className={`tutor-status-dot ${
                    isTutorSpeaking
                      ? "speaking"
                      : isRecording
                        ? "recording"
                        : isTutorThinking
                          ? "thinking"
                          : ""
                  }`}
                />
                {loading
                  ? "Thinking..."
                  : isPreparingSpeech
                    ? "Connecting voice..."
                    : isTutorSpeaking
                      ? "Speaking answer"
                      : isRecording
                        ? "Listening live..."
                        : autoSpeakEnabled
                          ? "Auto-Voice Ready"
                          : "Text Mode Ready"}
              </span>
            </div>
            <p className="tutor-agent-subtext">
              Focusing on <strong>{subject || "General Studies"}</strong> •{" "}
              {difficulty} depth
            </p>
          </div>

          {isTutorSpeaking && (
            <button
              type="button"
              className="tutor-stop-speech-btn"
              onClick={() => {
                stopSpeaking();
                setSpeakingMessageIndex(null);
              }}
            >
              <VolumeX size={14} />
              <span>Stop Voice</span>
            </button>
          )}
        </div>

        {/* Clean Scrollable Text Chat Stream */}
        <div className="messages-stream">
          {messages.map((msg, index) => {
            const isUser = msg.role === "user";
            const isSpeakingThis = speakingMessageIndex === index;

            return (
              <div
                key={index}
                className={`message-bubble-wrapper ${
                  isUser ? "user-wrapper" : "assistant-wrapper"
                }`}
              >
                {!isUser && (
                  <div className="tutor-avatar">
                    <GraduationCap size={16} />
                  </div>
                )}

                <div
                  className={`message-bubble ${
                    isUser ? "user-bubble" : "assistant-bubble"
                  }`}
                >
                  <div className="message-content">
                    <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                      {msg.content}
                    </p>
                  </div>

                  {!isUser && (
                    <div className="assistant-bubble-actions">
                      <button
                        type="button"
                        className={`speak-bubble-btn ${
                          isSpeakingThis ? "speaking" : ""
                        }`}
                        onClick={() => handleSpeakMessage(msg.content, index)}
                        title={
                          isSpeakingThis
                            ? "Stop voice playback"
                            : "Listen to this explanation"
                        }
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

          {loading && (
            <div className="message-bubble-wrapper assistant-wrapper">
              <div className="tutor-avatar pulse">
                <GraduationCap size={16} />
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
                      : "Scholar Tutor is writing your explanation..."}
                </small>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {error && (
          <div className="tutor-error-bar" role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {/* Single Clean Suggested Prompts Strip */}
        {suggestedFollowups.length > 0 && (
          <div className="suggested-chips-tray">
            <span className="chips-label">
              <Lightbulb size={12} />
              Try asking:
            </span>
            <div className="chips-scroll">
              {suggestedFollowups.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="followup-chip"
                  onClick={() => void handleSendMessage(chip)}
                  disabled={loading}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {isRecording && (
          <div className="voice-recording-banner">
            <div className="rec-dot-pulse" />
            <div className="rec-text-wrap">
              <span>
                Listening in{" "}
                {language === "hindi" ? "Hindi (हिन्दी)" : "English / Hinglish"}
                ...
              </span>
              {interimTranscript && (
                <span className="live-interim-preview">
                  &ldquo;{interimTranscript}&rdquo;
                </span>
              )}
            </div>
            <button
              type="button"
              className="stop-rec-btn"
              onClick={handleToggleVoiceInput}
            >
              Done &amp; Send
            </button>
          </div>
        )}

        {/* Clean Composer Bar */}
        <div className="tutor-input-bar">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="input-form-row"
          >
            <button
              type="button"
              className={`mic-button ${isRecording ? "recording" : ""}`}
              onClick={handleToggleVoiceInput}
              title={
                isRecording
                  ? "Finish speaking and send"
                  : "Speak your question in Hindi or English"
              }
            >
              {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <input
              type="text"
              placeholder={
                language === "hindi"
                  ? "अपना प्रश्न यहाँ लिखें या माइक से बोलें..."
                  : language === "hinglish"
                    ? "Apna doubt yahan likhein ya mic se bolein..."
                    : "Ask any doubt or concept—Tutor explains and speaks automatically..."
              }
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              className="tutor-send-btn"
              disabled={!inputMessage.trim() || loading}
              aria-label="Send message"
              title="Send message"
            >
              <Send size={18} strokeWidth={2.2} color="#ffffff" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
