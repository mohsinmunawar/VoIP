import { useState, useEffect } from "react";
import { UserAgent, Web, Inviter, SessionState, Invitation } from "sip.js";
import { SIPConfig, Contact, CallState } from "./types";
import Login from "./components/Login";
import ContactList from "./components/ContactList";
import CallInterface from "./components/CallInterface";
import { Phone, LogOut, Settings, Signal, SignalLow, Activity } from "lucide-react";

const MOCK_CONTACTS: Contact[] = [
  { id: "1", name: "Alice Smith", extension: "1001", status: "online", avatar: "https://i.pravatar.cc/150?u=alice" },
  { id: "2", name: "Bob Johnson", extension: "1002", status: "offline", avatar: "https://i.pravatar.cc/150?u=bob" },
  { id: "3", name: "Charlie Brown", extension: "1003", status: "online", avatar: "https://i.pravatar.cc/150?u=charlie" },
  { id: "4", name: "Diana Prince", extension: "1004", status: "offline", avatar: "https://i.pravatar.cc/150?u=diana" },
  { id: "5", name: "Edward Norton", extension: "1005", status: "online", avatar: "https://i.pravatar.cc/150?u=edward" },
];

export default function App() {
  const [config, setConfig] = useState<SIPConfig | null>(null);
  const [userAgent, setUserAgent] = useState<UserAgent | null>(null);
  const [session, setSession] = useState<any>(null);
  const [callState, setCallState] = useState<CallState>({
    isCalling: false,
    isIncoming: false,
    isEstablished: false,
    duration: 0,
  });
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected");

  useEffect(() => {
    if (config) {
      initSIP();
    }
    return () => {
      if (userAgent) {
        userAgent.stop();
      }
    };
  }, [config]);

  const initSIP = async () => {
    if (!config) return;
    setStatus("connecting");

    const serverUrl = `wss://${config.serverIp}:8089/ws`; // Standard Asterisk WebSocket port
    const uri = UserAgent.makeURI(`sip:${config.extension}@${config.serverIp}`);

    if (!uri) return;

    const options = {
      uri,
      transportOptions: {
        server: serverUrl,
      },
      authorizationUsername: config.extension,
      authorizationPassword: config.password,
      displayName: config.displayName || config.extension,
      delegate: {
        onInvite: (invitation: Invitation) => {
          console.log("Incoming call");
          setSession(invitation);
          setCallState({
            isCalling: false,
            isIncoming: true,
            isEstablished: false,
            remoteIdentity: invitation.remoteIdentity.displayName || invitation.remoteIdentity.uri.user,
            duration: 0,
          });

          invitation.stateChange.addListener((newState) => {
            if (newState === SessionState.Terminated) {
              resetCall();
            }
          });
        },
      },
    };

    try {
      const ua = new UserAgent(options);
      await ua.start();
      setUserAgent(ua);
      setStatus("connected");
    } catch (error) {
      console.error("SIP Init Error:", error);
      setStatus("disconnected");
    }
  };

  const handleCall = async (targetExtension: string) => {
    if (!userAgent) return;

    const targetURI = UserAgent.makeURI(`sip:${targetExtension}@${config?.serverIp}`);
    if (!targetURI) return;

    const inviter = new Inviter(userAgent, targetURI);
    setSession(inviter);
    setCallState({
      isCalling: true,
      isIncoming: false,
      isEstablished: false,
      remoteIdentity: targetExtension,
      duration: 0,
    });

    inviter.stateChange.addListener((newState) => {
      if (newState === SessionState.Established) {
        setCallState(prev => ({ ...prev, isEstablished: true }));
        setupRemoteMedia();
      } else if (newState === SessionState.Terminated) {
        resetCall();
      }
    });

    try {
      await inviter.invite();
    } catch (error) {
      console.error("Call Error:", error);
      resetCall();
    }
  };

  const handleAnswer = async () => {
    if (session && callState.isIncoming) {
      try {
        await session.accept();
        setCallState(prev => ({ ...prev, isEstablished: true }));
        setupRemoteMedia();
      } catch (error) {
        console.error("Answer Error:", error);
        resetCall();
      }
    }
  };

  const setupRemoteMedia = () => {
    if (!session || !session.sessionDescriptionHandler) return;
    
    const sdh = session.sessionDescriptionHandler as any;
    if (!sdh.peerConnection) return;

    const remoteStream = new MediaStream();
    const receivers = sdh.peerConnection.getReceivers();
    receivers.forEach((receiver: any) => {
      if (receiver.track) {
        remoteStream.addTrack(receiver.track);
      }
    });

    const audioElement = document.getElementById("remoteAudio") as HTMLAudioElement;
    if (audioElement) {
      audioElement.srcObject = remoteStream;
      audioElement.play().catch(console.error);
    }
  };

  const handleHangup = async () => {
    if (session) {
      try {
        if (callState.isIncoming && !callState.isEstablished) {
          await session.reject();
        } else {
          await session.terminate();
        }
      } catch (error) {
        console.error("Hangup Error:", error);
      }
    }
    resetCall();
  };

  const resetCall = () => {
    setSession(null);
    setCallState({
      isCalling: false,
      isIncoming: false,
      isEstablished: false,
      duration: 0,
    });
    setIsMuted(false);
  };

  const handleToggleMute = () => {
    if (session && callState.isEstablished) {
      // In a real implementation, we'd use session.sessionDescriptionHandler.peerConnection
      setIsMuted(!isMuted);
    }
  };

  if (!config) {
    return <Login onLogin={setConfig} />;
  }

  return (
    <div className="flex h-screen bg-[#0f172a] text-white overflow-hidden">
      {/* Sidebar / Contact List */}
      <ContactList contacts={MOCK_CONTACTS} onCall={handleCall} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-slate-300">
                Extension: <span className="text-white">{config.extension}</span>
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Signal className="w-4 h-4 text-blue-500" />
              <span>{config.serverIp}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all">
              <Settings className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setConfig(null)}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Call Area */}
        <main className="flex-1 flex flex-col relative">
          {(callState.isCalling || callState.isIncoming || callState.isEstablished) ? (
            <CallInterface
              callState={callState}
              onHangup={handleHangup}
              onAnswer={handleAnswer}
              onToggleMute={handleToggleMute}
              isMuted={isMuted}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-24 h-24 bg-slate-800/50 rounded-3xl flex items-center justify-center mb-6 border border-slate-700">
                <Activity className="w-12 h-12 text-blue-500/50" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Ready to Call</h2>
              <p className="text-slate-500 max-w-xs">
                Select a contact from the list or dial an extension to start a secure VoIP session via Asterisk.
              </p>
              
              <div className="mt-12 grid grid-cols-3 gap-4 w-full max-w-xs">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((num) => (
                  <button
                    key={num}
                    className="h-16 bg-slate-800/30 hover:bg-slate-800 border border-slate-700/50 rounded-xl text-xl font-medium transition-all active:scale-95"
                  >
                    {num}
                  </button>
                ))}
              </div>
              
              <button className="mt-8 w-full max-w-xs bg-blue-600 hover:bg-blue-500 h-14 rounded-xl flex items-center justify-center gap-2 font-semibold shadow-lg shadow-blue-600/20 transition-all">
                <Phone className="w-5 h-5" />
                Start Call
              </button>
            </div>
          )}
        </main>
      </div>
      <audio id="remoteAudio" className="hidden" />
    </div>
  );
}
