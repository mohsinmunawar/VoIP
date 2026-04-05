import { useState, useEffect } from "react";
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, Grid3X3, User, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CallState } from "../types";
import { cn } from "../lib/utils";

interface CallInterfaceProps {
  callState: CallState;
  onHangup: () => void;
  onAnswer: () => void;
  onToggleMute: () => void;
  isMuted: boolean;
}

export default function CallInterface({ callState, onHangup, onAnswer, onToggleMute, isMuted }: CallInterfaceProps) {
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval: any;
    if (callState.isEstablished) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    } else {
      setTimer(0);
    }
    return () => clearInterval(interval);
  }, [callState.isEstablished]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 bg-[#0f172a] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <AnimatePresence mode="wait">
        <motion.div
          key={callState.isIncoming ? "incoming" : "active"}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-md flex flex-col items-center text-center z-10"
        >
          <div className="relative mb-8">
            <div className={cn(
              "w-32 h-32 rounded-full bg-slate-800 flex items-center justify-center border-4 border-slate-700 shadow-2xl",
              (callState.isCalling || callState.isIncoming) && !callState.isEstablished && "animate-pulse"
            )}>
              <User className="w-16 h-16 text-slate-500" />
            </div>
            {callState.isEstablished && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -bottom-2 -right-2 bg-green-500 p-2 rounded-full border-4 border-[#0f172a]"
              >
                <Volume2 className="w-4 h-4 text-white" />
              </motion.div>
            )}
          </div>

          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
            {callState.remoteIdentity || "Unknown Caller"}
          </h2>
          
          <div className="flex items-center gap-2 text-slate-400 mb-12">
            {callState.isEstablished ? (
              <>
                <Clock className="w-4 h-4" />
                <span className="font-mono text-lg">{formatTime(timer)}</span>
              </>
            ) : (
              <span className="animate-pulse">
                {callState.isIncoming ? "Incoming Call..." : "Calling..."}
              </span>
            )}
          </div>

          <div className="flex items-center gap-6">
            {callState.isIncoming && !callState.isEstablished ? (
              <>
                <button
                  onClick={onHangup}
                  className="w-16 h-16 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-red-600/20 transition-all"
                >
                  <PhoneOff className="w-7 h-7" />
                </button>
                <button
                  onClick={onAnswer}
                  className="w-20 h-20 bg-green-600 hover:bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-green-600/20 transition-all scale-110"
                >
                  <Phone className="w-8 h-8" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onToggleMute}
                  className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center transition-all border",
                    isMuted 
                      ? "bg-red-600/20 border-red-600 text-red-500" 
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700"
                  )}
                >
                  {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>

                <button
                  onClick={onHangup}
                  className="w-20 h-20 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-red-600/20 transition-all"
                >
                  <PhoneOff className="w-8 h-8" />
                </button>

                <button className="w-14 h-14 bg-slate-800 border border-slate-700 text-slate-400 hover:bg-slate-700 rounded-full flex items-center justify-center transition-all">
                  <Grid3X3 className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
