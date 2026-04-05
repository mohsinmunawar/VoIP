import { Search, User, Phone, PhoneOff, Circle } from "lucide-react";
import { Contact } from "../types";
import { cn } from "../lib/utils";

interface ContactListProps {
  contacts: Contact[];
  onCall: (extension: string) => void;
}

export default function ContactList({ contacts, onCall }: ContactListProps) {
  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 w-80">
      <div className="p-4 border-b border-slate-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search contacts..."
            className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-2 space-y-1">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="group flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 transition-all cursor-pointer border border-transparent hover:border-slate-700"
            >
              <div className="relative">
                <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-slate-300 font-medium overflow-hidden">
                  {contact.avatar ? (
                    <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    contact.name.charAt(0)
                  )}
                </div>
                <div className={cn(
                  "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900",
                  contact.status === "online" ? "bg-green-500" : "bg-slate-500"
                )} />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-white truncate">{contact.name}</h3>
                <p className="text-xs text-slate-500 truncate">Ext: {contact.extension}</p>
              </div>

              <button
                onClick={() => onCall(contact.extension)}
                className="opacity-0 group-hover:opacity-100 p-2 bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white rounded-lg transition-all"
              >
                <Phone className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
