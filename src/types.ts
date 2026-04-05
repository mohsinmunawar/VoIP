export interface Contact {
  id: string;
  name: string;
  extension: string;
  status: "online" | "offline";
  avatar?: string;
}

export interface CallState {
  isCalling: boolean;
  isIncoming: boolean;
  isEstablished: boolean;
  remoteIdentity?: string;
  duration: number;
}

export interface SIPConfig {
  serverIp: string;
  extension: string;
  password: string;
  displayName: string;
}
