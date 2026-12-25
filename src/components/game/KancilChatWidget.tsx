import React, { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { askKancilChat } from '../../utils/authApi';
import { useKancilSpeech } from '../../hooks/useKancilSpeech';
import { KancilMascot } from '../art';
import { audioEngine } from '../../utils/audio';

export interface KancilChatMessage {
  id: string;
  sender: 'kancil' | 'user';
  text: string;
}

interface KancilChatWidgetProps {
  destinationId: number;
  destinationName: string;
  attractionId?: number;
  attractionName?: string;
  travellerName: string;
  onErrorToast: (title: string, message: string) => void;
}

const QUICK_REPLIES = [
  'Tell me a fun fact',
  'What should I eat here?',
  'Give me a hint',
];

const MAX_QUESTION_LEN = 300;

export const KancilChatWidget: React.FC<KancilChatWidgetProps> = ({
  destinationId,
  destinationName,
  attractionId,
  attractionName,
  travellerName,
  onErrorToast,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<KancilChatMessage[]>(() => [
    {
      id: `greet-${destinationId}`,
      sender: 'kancil',
      text: `Selamat datang to ${destinationName}, ${travellerName}! I'm Kancil, your travel guide. Ask me about local food, history, or fun stories lah!`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { loadingId, playingId, speak, stop } = useKancilSpeech((msg) =>
    onErrorToast('Voice Unavailable', msg)
  );

  // Reset greeting cleanly when switching destinations
  useEffect(() => {
    stop();
    setInlineNotice(null);
    setMessages([
      {
        id: `greet-${destinationId}`,
        sender: 'kancil',
        text: `Selamat datang to ${destinationName}, ${travellerName}! I'm Kancil, your travel guide. Ask me about local food, history, or fun stories lah!`,
      },
    ]);
  }, [destinationId, destinationName, stop, travellerName]);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages, thinking]);

  const sendQuestion = async (rawQuestion: string) => {
    const cleaned = rawQuestion.trim();
    if (!cleaned || thinking) return;
    if (cleaned.length > MAX_QUESTION_LEN) {
      setInlineNotice('Please keep your question under 300 characters.');
      return;
    }

    setInlineNotice(null);
    const userMsg: KancilChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: cleaned,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);
    audioEngine.playClick();

    try {
      const res = await askKancilChat({
        destinationId,
        attractionId,
        question: cleaned,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `kancil-${Date.now()}`,
          sender: 'kancil',
          text: res.reply,
        },
      ]);
      audioEngine.playOpen();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Kancil had trouble replying right now. Please try again!';
      setInlineNotice(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `kancil-err-${Date.now()}`,
          sender: 'kancil',
          text: msg,
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => {
            audioEngine.playOpen();
            setIsOpen(true);
          }}
          aria-label="Open Kancil AI Tour Guide chat"
          className="group flex items-center gap-2.5 rounded-full border border-[#1d2433]/15 bg-[#e8a317] pl-2.5 pr-4 py-1.5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] hover:bg-[#f2b32f] active:translate-y-[1px] active:shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
        >
          <span className="rounded-full border border-[#1d2433]/15 bg-[#fbf4e4] p-0.5 flex items-center justify-center">
            <KancilMascot pose="waving" size={40} />
          </span>
          <span className="text-left">
            <span className="block font-display font-extrabold text-sm sm:text-base text-[#1d2433] leading-none">
              Ask Kancil
            </span>
            <span className="block text-[11px] font-bold text-[#1d2433]/80 mt-0.5">
              AI Tour Guide
            </span>
          </span>
          <MessageCircle
            className="w-4 h-4 text-[#1d2433] ml-0.5 shrink-0"
            aria-hidden="true"
          />
        </button>
      ) : (
        <section
          aria-label="Kancil AI Tour Guide"
          className="w-[calc(100vw-2rem)] sm:w-[400px] max-h-[78vh] flex flex-col rounded-[26px] border border-[#1d2433]/15 bg-[#fbf4e4] shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden"
        >
          {/* Chat Header */}
          <div className="bg-[#0f7c8c] text-[#fbf4e4] px-4 py-3 border-b border-[#1d2433]/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] p-0.5 shrink-0">
                <KancilMascot pose={thinking ? 'thinking' : 'waving'} size={40} />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-extrabold text-base leading-tight truncate">
                  Kancil · Tour Guide
                </h2>
                <p className="text-[11px] font-bold text-[#fbf4e4]/85 truncate">
                  {attractionName ? `${destinationName} · ${attractionName}` : destinationName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                stop();
                setIsOpen(false);
              }}
              aria-label="Close Kancil chat"
              className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] text-[#1d2433] flex items-center justify-center hover:bg-[#ffe3a3] cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a317]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 paper-grain min-h-[220px] max-h-[340px]"
          >
            {messages.map((msg) => {
              const isKancil = msg.sender === 'kancil';
              const isLoadingAudio = loadingId === msg.id;
              const isPlayingAudio = playingId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex ${isKancil ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl border border-[#1d2433]/15 px-3.5 py-2.5 text-sm leading-relaxed shadow-[0_1px_3px_rgba(29,36,51,0.12)] ${
                      isKancil
                        ? 'bg-[#fffdf7] text-[#1d2433]'
                        : 'bg-[#ffe49e] text-[#1d2433] font-semibold'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {isKancil && (
                      <div className="mt-2 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => void speak(msg.id, msg.text)}
                          disabled={isLoadingAudio}
                          aria-label={
                            isPlayingAudio
                              ? 'Stop reading Kancil reply'
                              : 'Read Kancil reply aloud'
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border border-[#1d2433] px-2 py-0.5 text-[11px] font-extrabold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                            isPlayingAudio
                              ? 'bg-[#e2552d] text-[#fbf4e4]'
                              : 'bg-[#8fd3f4]/40 text-[#1d2433] hover:bg-[#8fd3f4]/70'
                          }`}
                        >
                          {isLoadingAudio ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : isPlayingAudio ? (
                            <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {isLoadingAudio
                              ? 'Loading...'
                              : isPlayingAudio
                                ? 'Stop'
                                : 'Listen'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing animation while Kancil thinks */}
            {thinking && (
              <div className="flex justify-start" aria-live="polite">
                <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] px-3.5 py-2.5 shadow-[0_1px_3px_rgba(29,36,51,0.12)] flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#0f7c8c]">
                    Kancil is thinking
                  </span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-2 h-2 rounded-full bg-[#0f7c8c] animate-wq-typing-dot" />
                    <span
                      style={{ animationDelay: '0.18s' }}
                      className="w-2 h-2 rounded-full bg-[#2f8f4e] animate-wq-typing-dot"
                    />
                    <span
                      style={{ animationDelay: '0.36s' }}
                      className="w-2 h-2 rounded-full bg-[#e8a317] animate-wq-typing-dot"
                    />
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick-reply chips */}
          <div className="px-3 py-2 border-t-2 border-[#1d2433]/15 bg-[#f7ecd2] flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={thinking}
                onClick={() => void sendQuestion(chip)}
                className="inline-flex items-center gap-1 rounded-full border border-[#1d2433]/15 bg-[#fffdf7] px-2.5 py-1 text-[11px] font-extrabold text-[#1d2433] hover:bg-[#e8a317]/35 disabled:opacity-50 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
              >
                <Sparkles className="w-3 h-3 text-[#e8a317]" aria-hidden="true" />
                <span>{chip}</span>
              </button>
            ))}
          </div>

          {/* Friendly inline limit/validation alert */}
          {inlineNotice && (
            <div
              role="status"
              className="px-3 py-1.5 bg-[#e2552d]/12 border-t border-[#e2552d]/30 text-[11px] font-extrabold text-[#9c2d0e]"
            >
              {inlineNotice}
            </div>
          )}

          {/* Input Bar (300 char max) */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[#1d2433]/10 bg-[#fbf4e4] space-y-1.5"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_QUESTION_LEN))}
                maxLength={MAX_QUESTION_LEN}
                disabled={thinking}
                placeholder={`Ask Kancil about ${destinationName}...`}
                aria-label="Ask Kancil a question"
                className="flex-1 rounded-xl border border-[#1d2433]/15 bg-[#fffdf7] px-3 py-2 text-sm font-semibold text-[#1d2433] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
              />
              <button
                type="submit"
                disabled={thinking || !input.trim()}
                aria-label="Send message to Kancil"
                className="w-10 h-10 rounded-xl border border-[#1d2433]/15 bg-[#2f8f4e] text-[#fbf4e4] flex items-center justify-center shadow-[0_1px_3px_rgba(29,36,51,0.12)] hover:bg-[#277a42] disabled:opacity-50 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold text-[#1d2433]/60 px-0.5">
              <span>Malaysian travel, food &amp; heritage guide</span>
              <span className="tabular-nums">
                {input.length}/{MAX_QUESTION_LEN}
              </span>
            </div>
          </form>
        </section>
      )}
    </div>
  );
};
