import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Send, Users, Megaphone, MessageSquare, Plus, MailOpen, User, X } from "lucide-react";
import { api, listResource, createResource, getStoredUser } from "../api/client";
import { Card } from "../components/Card";

export function CommunicationHubView({ role }: { role: string }) {
  const currentUser = getStoredUser();
  const isStaff = role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher";
  const [activeTab, setActiveTab] = useState<"announcements" | "messages">("announcements");

  // Create Announcement Modal
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceBody, setAnnounceBody] = useState("");
  const [announceAudience, setAnnounceAudience] = useState("all");

  // Create Direct Message Modal
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [msgReceiverId, setMsgReceiverId] = useState("");
  const [msgSubject, setMsgSubject] = useState("");
  const [msgBody, setMsgBody] = useState("");

  // Reading Announcement
  const [viewingAnnounce, setViewingAnnounce] = useState<any>(null);

  // Reading message
  const [viewingMessage, setViewingMessage] = useState<any>(null);

  // Queries
  const { data: announcements, refetch: refetchAnnouncements } = useQuery({
    queryKey: ["resource", "announcements"],
    queryFn: () => listResource<any>("announcements"),
    retry: false
  });

  const { data: messagesList, refetch: refetchMessages } = useQuery({
    queryKey: ["resource", "messages"],
    queryFn: () => listResource<any>("messages"),
    retry: false
  });

  const { data: usersList } = useQuery({
    queryKey: ["resource", "users"],
    queryFn: () => {
      // Direct mock/fetch fallback to get system accounts
      return api.get("/users").then((res) => res.data);
    },
    enabled: showMessageModal,
    retry: false
  });

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createResource("announcements", {
        title: announceTitle,
        content: announceBody,
        targetAudience: announceAudience
      });
      alert("School announcement published successfully!");
      setShowAnnounceModal(false);
      setAnnounceTitle("");
      setAnnounceBody("");
      refetchAnnouncements();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to publish announcement.");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgReceiverId) {
      alert("Please select a target user first.");
      return;
    }
    try {
      await createResource("messages", {
        receiverId: msgReceiverId,
        subject: msgSubject,
        body: msgBody
      });
      alert("Direct message sent successfully!");
      setShowMessageModal(false);
      setMsgReceiverId("");
      setMsgSubject("");
      setMsgBody("");
      refetchMessages();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to send message.");
    }
  };

  const handleReadMessage = async (msg: any) => {
    setViewingMessage(msg);
    if (!msg.isRead && msg.receiverId?._id === currentUser?._id) {
      try {
        await api.patch(`/messages/${msg._id}/read`);
        refetchMessages();
      } catch (err) {
        console.error("Failed to mark message as read:", err);
      }
    }
  };

  return (
    <div className="space-y-6 text-slate-800">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary font-bold">School Announcements & Direct Inbox</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">Communication Hub</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-650 font-medium">
              Publish central school announcements, send private messages to teachers/parents, and view student tickets.
            </p>
          </div>
          <div className="flex gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start lg:self-center">
            <button
              onClick={() => setActiveTab("announcements")}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${
                activeTab === "announcements" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"
              }`}
            >
              Central Broadcasts
            </button>
            <button
              onClick={() => setActiveTab("messages")}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${
                activeTab === "messages" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"
              }`}
            >
              Direct Messaging
            </button>
          </div>
        </div>
      </Card>

      {/* --- ANNOUNCEMENTS BROADCASTS TAB --- */}
      {activeTab === "announcements" && (
        <div className="space-y-6">
          {isStaff && (
            <div className="flex justify-end">
              <button
                onClick={() => setShowAnnounceModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus size={16} /> Broadcast Announcement
              </button>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            {announcements?.length === 0 ? (
              <div className="col-span-2 py-12 text-center text-slate-400 bg-white border rounded-xl">
                No central broadcasts or updates published yet.
              </div>
            ) : (
              announcements?.map((ann: any) => (
                <div
                  key={ann._id}
                  onClick={() => setViewingAnnounce(ann)}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft hover:shadow-medium cursor-pointer transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 text-indigo-650">
                        <Megaphone size={18} />
                        <h4 className="font-extrabold text-ink leading-snug">{ann.title}</h4>
                      </div>
                      <span className="text-[10px] uppercase font-bold bg-primary/5 border border-primary/20 text-primary px-2 py-0.5 rounded">
                        Audience: {ann.targetAudience || "all"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-550 line-clamp-3 leading-relaxed font-semibold">
                      {ann.content}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-dashed pt-3 flex justify-between items-center text-[10px] text-slate-450 font-bold">
                    <span>By: {ann.authorId?.name || "System District Office"}</span>
                    <span>Date: {new Date(ann.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* --- DIRECT MESSAGING TAB --- */}
      {activeTab === "messages" && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              onClick={() => setShowMessageModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Send size={16} /> Compose Private Message
            </button>
          </div>

          <div className="grid gap-4">
            {messagesList?.length === 0 ? (
              <div className="py-12 text-center text-slate-400 bg-white border rounded-xl">
                No direct messages in your inbox folder.
              </div>
            ) : (
              messagesList?.map((msg: any) => {
                const isIncoming = msg.receiverId?._id === currentUser?._id;
                const otherParty = isIncoming ? msg.senderId : msg.receiverId;

                return (
                  <div
                    key={msg._id}
                    onClick={() => handleReadMessage(msg)}
                    className={`bg-white rounded-xl border p-4 shadow-soft hover:shadow-medium cursor-pointer transition flex justify-between items-center ${
                      !msg.isRead && isIncoming ? "border-primary border-l-4" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-full ${!msg.isRead && isIncoming ? "bg-primary/5 text-primary" : "bg-slate-50 text-slate-450"}`}>
                        <MessageSquare size={18} />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-ink leading-snug flex items-center gap-2">
                          {msg.subject}
                          {!msg.isRead && isIncoming && (
                            <span className="bg-primary w-2 h-2 rounded-full inline-block animate-pulse" />
                          )}
                        </h4>
                        <p className="text-xs text-slate-450 font-bold mt-0.5">
                          {isIncoming ? "From" : "To"}: {otherParty?.name || otherParty?.email || "User"} (
                          {otherParty?.role || "Staff"})
                        </p>
                      </div>
                    </div>

                    <div className="text-right text-[10px] text-slate-450 font-bold space-y-1">
                      <p>{new Date(msg.createdAt).toLocaleDateString()}</p>
                      <p>{!msg.isRead && isIncoming ? "Unread Inbox" : msg.isRead ? "Read" : "Sent"}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* --- READ BROADCAST DETAILS MODAL --- */}
      {viewingAnnounce && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b">
              <div className="flex items-center gap-2 text-indigo-650">
                <Megaphone size={18} />
                <h3 className="font-extrabold text-ink">Broadcast Announcement</h3>
              </div>
              <button
                onClick={() => setViewingAnnounce(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <h4 className="text-lg font-black text-ink">{viewingAnnounce.title}</h4>
              <p className="text-xs font-bold text-slate-450 uppercase tracking-widest border-b pb-2 border-slate-100">
                By: {viewingAnnounce.authorId?.name || " Springfield District "} · Published: {new Date(viewingAnnounce.createdAt).toLocaleDateString()}
              </p>
              <p className="text-sm text-slate-750 font-semibold leading-relaxed whitespace-pre-line">
                {viewingAnnounce.content}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- READ DIRECT MESSAGE DETAILS MODAL --- */}
      {viewingMessage && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b">
              <div className="flex items-center gap-2 text-indigo-650">
                <MailOpen size={18} />
                <h3 className="font-extrabold text-ink">Inbox Direct Message</h3>
              </div>
              <button
                onClick={() => setViewingMessage(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <h4 className="text-lg font-black text-ink">{viewingMessage.subject}</h4>
              <div className="border-b pb-3 border-slate-100 space-y-1 text-xs font-bold text-slate-450 uppercase tracking-wider">
                <p>Sender Profile: {viewingMessage.senderId?.name || "User"} ({viewingMessage.senderId?.role})</p>
                <p>Receiver Profile: {viewingMessage.receiverId?.name || "User"} ({viewingMessage.receiverId?.role})</p>
                <p>Dispatched: {new Date(viewingMessage.createdAt).toLocaleString()}</p>
              </div>
              <p className="text-sm text-slate-750 font-semibold leading-relaxed bg-slate-50 border p-4 rounded-xl whitespace-pre-line">
                {viewingMessage.body}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- BROADCAST ANNOUNCEMENT DIALOG MODAL --- */}
      {showAnnounceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b">
              <h3 className="font-extrabold text-ink">Broadcast School Announcement</h3>
              <button
                onClick={() => setShowAnnounceModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateAnnouncement} className="p-6 space-y-4 text-sm font-semibold">
              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Subject / Header Title *</span>
                <input
                  type="text"
                  required
                  className="field"
                  placeholder="e.g. Springfield District Sports Conferences"
                  value={announceTitle}
                  onChange={(e) => setAnnounceTitle(e.target.value)}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Target Audience *</span>
                <select
                  className="field"
                  value={announceAudience}
                  onChange={(e) => setAnnounceAudience(e.target.value)}
                >
                  <option value="all">Everyone (All Stakeholders)</option>
                  <option value="teachers">Staff & Teachers only</option>
                  <option value="students">Students only</option>
                  <option value="parents">Parents and Guardians only</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Broadcast Body Message *</span>
                <textarea
                  className="field h-32 text-xs font-medium"
                  required
                  placeholder="Type the announcement announcement details here..."
                  value={announceBody}
                  onChange={(e) => setAnnounceBody(e.target.value)}
                />
              </label>

              <button type="submit" className="w-full btn-primary py-3">
                Publish School Announcement
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- COMPOSE DIRECT MESSAGE DIALOG MODAL --- */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b">
              <h3 className="font-extrabold text-ink">Compose Private Message</h3>
              <button
                onClick={() => setShowMessageModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSendMessage} className="p-6 space-y-4 text-sm font-semibold">
              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Select Recipient Target *</span>
                <select
                  className="field"
                  required
                  value={msgReceiverId}
                  onChange={(e) => setMsgReceiverId(e.target.value)}
                >
                  <option value="">-- Select school contact --</option>
                  {usersList?.filter((u: any) => u._id !== currentUser?._id).map((u: any) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.role?.toUpperCase()} - {u.email})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Subject Header *</span>
                <input
                  type="text"
                  required
                  className="field"
                  placeholder="e.g. Schedule conference review question"
                  value={msgSubject}
                  onChange={(e) => setMsgSubject(e.target.value)}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Message body *</span>
                <textarea
                  className="field h-32 text-xs font-medium"
                  required
                  placeholder="Type your private message here..."
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                />
              </label>

              <button type="submit" className="w-full btn-primary py-3 flex items-center justify-center gap-2">
                <Send size={16} /> Send Direct Message
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
