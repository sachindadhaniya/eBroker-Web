import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { BsMic, BsSend, BsPaperclip, BsStopFill } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import {
  blockUserApi,
  deleteChatApi,
  getChatListsApi,
  getChatMessagesApi,
  sendMessageApi,
  unblockUserApi,
} from "@/api/apiRoutes";
import ChatList from "../chat/ChatList";
import ChatHeader from "../chat/ChatHeader";
import ChatMessage from "../chat/ChatMessage";
import { useTranslation } from "../context/TranslationContext";
import toast from "react-hot-toast";
import Image from "next/image";
import { IoIosCloseCircleOutline } from "react-icons/io";
import { setCacheChat } from "@/redux/slices/cacheSlice";
import Swal from "sweetalert2";
import { useIsMobile } from "@/hooks/use-mobile";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import AudioPlayer from "../chat/AudioPlayer";
import {
  UserChatSkeleton,
  ChatHeaderSkeleton,
  ChatMessageSkeleton,
  ChatInputSkeleton
} from "@/components/skeletons";
import AgentBlockModal from "./AgentBlockModal";
import NoChatFoundPlaceholder from "../reusable-components/icons/NoChatFoundPlaceholder";
import RecordingBar from "./RecordingBar";

const Spinner = () => {
  return (
    <svg
      className="h-4 w-4 animate-spin text-current"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );
};

const AgentChat = ({
  notificationData,
  setNotification,
  routeBase = "/agent/chat",
  showRoundedBorders = false,
  showHeader = true,
  allowedChatTabs = routeBase === "/agent/chat" ? ["received"] : ["received", "sent"],
  defaultChatTab = "received",
}) => {
  const router = useRouter();
  const searchParams = router?.query;
  const { lang } = router?.query;
  const t = useTranslation();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const userData = useSelector((state) => state.User?.data);
  const cacheChat = useSelector((state) => state.cacheData?.cacheChat);
  const language = useActiveLocale();
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const [chatTab, setChatTab] = useState(defaultChatTab);
  const [activeChat, setActiveChat] = useState(null);
  const [chatList, setChatList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [page, setPage] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingMimeTypeRef = useRef("");
  const recordingTimerRef = useRef(null);
  // Read inside onstop — a cancelled take must never become an audioBlob the send payload picks up.
  const discardRecordingRef = useRef(false);
  const loadingRef = useRef(false); // atomic lock to prevent concurrent load-more calls
  const pageRef = useRef(0);        // track page without causing useCallback re-creation
  // Tracks the last chatTab the [language, chatTab] effect ran for — lets it tell an actual
  // tab click apart from a chatTab correction fetchChatLists makes itself (see fetchChatLists'
  // foundElsewhere branch, which updates this ref directly to avoid an unwanted extra refetch).
  const prevChatTabRef = useRef(chatTab);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const perPage = 10;

  const getChatId = (chat) => {
    if (!chat) {
      return "";
    }

    const propertyId = chat?.property_id || "";
    const userId = chat?.user_id ?? chat?.sender_id ?? "";
    return `${String(propertyId)}-${String(userId)}`;
  };

  const isSameChat = (chat, targetChat) => {
    if (!chat || !targetChat) return false;
    const cProp = chat?.property_id ? String(chat.property_id) : "";
    const tProp = targetChat?.property_id ? String(targetChat.property_id) : "";
    const cUser = String(chat?.user_id ?? chat?.sender_id ?? "");
    const tUser = String(targetChat?.user_id ?? targetChat?.sender_id ?? "");
    return cProp === tProp && cUser === tUser && cUser !== "";
  };

  const dedupeChatList = (chats = []) => {
    const chatMap = new Map();

    chats.forEach((chat) => {
      const chatId = getChatId(chat);
      if (!chatId) {
        return;
      }

      const existingChat = chatMap.get(chatId);
      chatMap.set(chatId, existingChat ? { ...existingChat, ...chat } : chat);
    });

    return Array.from(chatMap.values());
  };

  const buildChatUrl = (propertyId, userId) => {
    const query = new URLSearchParams();

    if (propertyId !== undefined && propertyId !== null && propertyId !== "") {
      query.set("propertyId", String(propertyId));
    }

    if (userId !== undefined && userId !== null && userId !== "") {
      query.set("userId", String(userId));
    }

    if (lang) {
      query.set("lang", String(lang));
    }

    const queryString = query.toString();
    return queryString ? `${routeBase}?${queryString}` : routeBase;
  };

  const parseId = (value) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const getNotificationChatData = (data) => {
    const senderId = parseId(data?.sender_id);
    const receiverId = parseId(data?.receiver_id);
    const propertyId = parseId(data?.property_id);
    const messageId = parseId(data?.message_id);
    const currentUserId = parseId(userData?.id);

    const participantId =
      senderId === currentUserId ? receiverId ?? senderId : senderId ?? receiverId;

    return {
      senderId,
      receiverId,
      propertyId,
      messageId,
      participantId,
    };
  };

  const buildNotificationMessage = (data) => {
    const chatData = getNotificationChatData(data);

    return {
      id: String(chatData.messageId ?? data?.messageId ?? data?.id ?? ""),
      sender_id: chatData.senderId,
      user_id: chatData.participantId,
      receiver_id: chatData.receiverId,
      property_id: chatData.propertyId,
      title: data?.title,
      title_image: data?.property_title_image,
      chat_message_type: data?.chat_message_type,
      profile: data?.sender_profile,
      user_profile: data?.user_profile,
      message: data?.message,
      file: data?.file,
      unread_count: 1,
      audio: data?.audio,
      created_at: data?.created_at,
      name: data?.sender_name,
      date: data?.created_at,
    };
  };

  const isNotificationForActiveChat = (data) => {
    if (!activeChat) {
      return false;
    }

    const chatData = getNotificationChatData(data);
    // Compare through the same parseId() numeric normalization used for the notification
    // side, not raw === or truthy-string checks — activeChat.property_id/user_id can arrive
    // as "", null, undefined, a number, or a numeric string depending on where the chat
    // object came from (get_chats list item vs URL-built placeholder vs cacheChat), and a
    // string like "0" is truthy in JS so a naive `value ? String(value) : ""` check falsely
    // treats it as a real id and breaks the match for property-less DMs (user/agent/admin).
    const activePropId = parseId(activeChat.property_id);
    const activeUserId = parseId(activeChat.user_id);

    // Match against the raw sender/receiver ids directly rather than chatData.participantId —
    // participantId depends on correctly resolving "which one of these two isn't me" via
    // userData?.id, and if that ever misidentifies (stale/late-loading redux user, id type
    // drift, etc.) participantId silently resolves to the WRONG party and the match fails
    // even though this push unambiguously belongs to the open chat (activeChat.user_id, a
    // property-less DM's only other participant, appears as either the sender or receiver).
    return (
      activePropId === chatData.propertyId &&
      activeUserId !== null &&
      (activeUserId === chatData.senderId || activeUserId === chatData.receiverId)
    );
  };


  // Recording state owns its own hover — the idle button's brand-colour hover fought the red.
  const recordingButtonClass =
    "border-transparent bg-destructive text-destructive-foreground shadow-sm ring-2 ring-destructive/30 hover:bg-destructive/90 hover:ring-4 hover:ring-destructive/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const stopRecordingTimer = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  };

  // Stops the recorder and throws the take away — onstop sees the flag and skips setAudioBlob.
  const handleCancelRecording = () => {
    discardRecordingRef.current = true;
    if (mediaRecorderRef.current?.state !== "inactive") {
      mediaRecorderRef.current?.stop();
    }
    stopRecordingTimer();
    setRecording(false);
    setRecordingSeconds(0);
  };

  const toggleRecording = async () => {
    if (!recording) {
      // Ask for mic permission and start recording
      // Check if any audio input devices are available
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasAudioInput = devices.some(
        (device) => device.kind === "audioinput",
      );

      if (!hasAudioInput) {
        Swal.fire({
          title: t("noMicroPhoneFound"),
          text: t("pleaseConnectAMircoPhone"),
          icon: "warning",
          confirmButtonText: t("ok"),
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        const mimeType = getSupportedMimeType();
        const mediaRecorder = new MediaRecorder(
          stream,
          mimeType ? { mimeType } : undefined,
        );
        mediaRecorderRef.current = mediaRecorder;
        audioStreamRef.current = stream;
        recordingMimeTypeRef.current = mimeType;
        audioChunksRef.current = [];
        setSelectedFile(null);
        setAudioBlob(null);

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const wasDiscarded = discardRecordingRef.current;
          discardRecordingRef.current = false;

          if (wasDiscarded) {
            audioChunksRef.current = [];
          } else {
            const blob = new Blob(audioChunksRef.current, {
              type: recordingMimeTypeRef.current || mediaRecorder.mimeType || "audio/webm",
            });
            setAudioBlob(blob);
          }

          audioStreamRef.current?.getTracks().forEach((track) => track.stop());
          audioStreamRef.current = null;
        };

        mediaRecorder.start(400); // collect data in chunks every second
        discardRecordingRef.current = false;
        setRecording(true);
        setRecordingSeconds(0);
        stopRecordingTimer();
        recordingTimerRef.current = setInterval(() => {
          setRecordingSeconds((prev) => prev + 1);
        }, 1000);
      } catch (err) {
        // Without this the button just looked dead when the user denied the mic prompt.
        console.error("Microphone access denied or error:", err);
        toast.error(t("microphonePermissionDenied"));
      }
    } else {
      // Stop recording
      if (mediaRecorderRef.current?.state !== "inactive") {
        mediaRecorderRef.current?.stop();
      }
      stopRecordingTimer();
      setRecording(false);
      setRecordingSeconds(0);
    }
  };

  const handleFileSelect = (file) => {
    setSelectedFile(file || null);
    setAudioBlob(null);
  };

  // Fetch chat messages
  const fetchChatMessages = async (chatData) => {
    if (!chatData || isLoading) return;
    try {
      setIsLoading(true);

      const res = await getChatMessagesApi({
        user_id: chatData.user_id,
        property_id: chatData.property_id || "",
        page: 1,
        per_page: perPage,
      });

      if (!res?.error) {
        // Sort messages by creation timestamp (newest at bottom)
        const sortedMessages = (res?.data?.data || []).sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
        setMessages(sortedMessages);
        setPage(1);
        pageRef.current = 1;
        setHasMore(res?.data?.next_page_url !== null);

        // Update activeChat with any metadata returned by get_messages
        if (res?.data) {
          const {
            chat_type,
            has_property,
            property_associated_with,
            sender_role_context,
            receiver_role_context,
            role_context,
            is_agent,
            is_agent_verified,
            is_user_verified,
            // A placeholder activeChat (built from URL params for a chat that's no longer in
            // get_chats — e.g. the other party deleted it) only has user_id/property_id. If
            // get_messages still returns the chat's display metadata, fill the stale header
            // in with it instead of leaving name/avatar/property text blank.
            name,
            profile,
            title,
            translated_title,
            title_image,
            phone_number,
            is_admin,
            is_appointment_available,
            property_slug_id,
          } = res.data;

          setActiveChat((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              ...(chat_type !== undefined ? { chat_type } : {}),
              ...(has_property !== undefined ? { has_property } : {}),
              ...(property_associated_with !== undefined ? { property_associated_with } : {}),
              ...(sender_role_context !== undefined ? { sender_role_context } : {}),
              ...(receiver_role_context !== undefined ? { receiver_role_context } : {}),
              ...(role_context !== undefined ? { role_context } : {}),
              ...(is_agent !== undefined ? { is_agent } : {}),
              ...(is_agent_verified !== undefined ? { is_agent_verified } : {}),
              ...(is_user_verified !== undefined ? { is_user_verified } : {}),
              ...(name !== undefined ? { name } : {}),
              ...(profile !== undefined ? { profile } : {}),
              ...(title !== undefined ? { title } : {}),
              ...(translated_title !== undefined ? { translated_title } : {}),
              ...(title_image !== undefined ? { title_image } : {}),
              ...(phone_number !== undefined ? { phone_number } : {}),
              ...(is_admin !== undefined ? { is_admin } : {}),
              // get_messages can report is_appointment_available: false even when the card/agent-details
              // fetch that seeded activeChat already said true (e.g. it only reflects appointments tied
              // to this specific conversation's property, not the agent's general availability) — never
              // let that downgrade a true we already have.
              ...(is_appointment_available !== undefined && prev.is_appointment_available !== true
                ? { is_appointment_available }
                : {}),
              ...(property_slug_id !== undefined ? { property_slug_id } : {}),
            };
          });
        }

        // Clear unread count for this chat in the chat list since messages were loaded
        setChatList((prev) =>
          prev.map((chat) =>
            isSameChat(chat, chatData)
              ? { ...chat, unread_count: 0 }
              : chat,
          ),
        );
      } else {
        console.error("Error in fetching chat messages", res?.message);
        setMessages([]);
      }
    } catch (error) {
      console.error("Error in fetching chat messages", error);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Reload Chat
  const handleReloadChat = async (chatData) => {
    if (!chatData || isLoading) return;
    try {
      setIsLoading(true);

      const res = await getChatMessagesApi({
        user_id: chatData.user_id,
        property_id: chatData.property_id || "",
        page: 1,
        per_page: perPage,
      });

      if (!res?.error) {
        // Sort messages by creation timestamp (newest at bottom)
        const sortedMessages = (res?.data?.data || []).sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
        setMessages(sortedMessages);
        setPage(1);
        pageRef.current = 1;
        setHasMore(res?.data?.next_page_url !== null);
        // Clear unread count for this chat in the chat list since messages were loaded
        setChatList((prev) =>
          prev.map((chat) =>
            isSameChat(chat, chatData)
              ? { ...chat, unread_count: 0 }
              : chat,
          ),
        );
      } else {
        console.error("Error in fetching chat messages", res?.message);
        setMessages([]);
      }
    } catch (error) {
      console.error("Error in fetching chat messages", error);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch chat lists for current tab. skipUrlMatch=true is for an explicit tab switch only
  // — the URL's propertyId/userId belong to whatever chat was open before the switch, not
  // this tab, so they must not be used to re-select a chat here. Every other caller (mount,
  // post-send refresh, notification refresh) wants the opposite: re-locate the still-active
  // chat by its URL so a background refetch doesn't silently jump to a different chat.
  const fetchChatLists = async (currentTab = chatTab, { skipUrlMatch = false, silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      const isSingleReceived = allowedChatTabs.length === 1 && allowedChatTabs[0] === "received";
      const tabParam = isSingleReceived ? "received" : currentTab;
      const res = await getChatListsApi({ chat_type: tabParam });
      if (!res?.error) {
        const fetchedChatList = dedupeChatList(res?.data || []);
        let nextChatList = fetchedChatList;
        if (cacheChat) {
          const existingCacheChat = fetchedChatList.find((chat) =>
            isSameChat(chat, cacheChat),
          );

          if (!existingCacheChat) {
            nextChatList = dedupeChatList([...fetchedChatList, cacheChat]);
          }
        }

        if (nextChatList?.length > 0) {
          setChatList(nextChatList);
        } else {
          setChatList([]);
        }

        const propertyId = skipUrlMatch ? "" : (searchParams?.propertyId || "");
        const userId = skipUrlMatch ? "" : (searchParams?.userId || "");
        const routeChat = { property_id: propertyId, user_id: userId };

        const selectedChat = (propertyId || userId)
          ? nextChatList?.find(
            (chat) => isSameChat(chat, routeChat),
          )
          : nextChatList?.[0];

        const otherTab = allowedChatTabs.find((tb) => tb !== tabParam);
        const foundElsewhere = !selectedChat && (propertyId || userId) && otherTab
          ? await (async () => {
            const otherRes = await getChatListsApi({ chat_type: otherTab });
            if (otherRes?.error) return null;
            const otherList = dedupeChatList(otherRes?.data || []);
            const match = otherList.find((chat) => isSameChat(chat, routeChat));
            return match ? { tab: otherTab, list: otherList, chat: match } : null;
          })()
          : null;

        if (cacheChat) {
          // A matching list entry (get_chats) wins for identity/unread/last-message fields, but
          // it doesn't carry agent-detail fields (is_appointment_available, phone_number, is_admin)
          // that cacheChat was built with (e.g. AgentProfileCard's "Chat Now") — spreading cacheChat
          // first keeps those as a fallback instead of losing them under a bare list-item replace.
          const matchedListChat = nextChatList.find((chat) =>
            isSameChat(chat, cacheChat),
          );
          const resolvedCacheChat = matchedListChat
            ? {
              ...cacheChat,
              ...matchedListChat,
              // Never let the list entry downgrade a true we already know from cacheChat.
              ...(cacheChat.is_appointment_available === true
                ? { is_appointment_available: true }
                : {}),
            }
            : cacheChat;
          setActiveChat(resolvedCacheChat);
          router.push(buildChatUrl(resolvedCacheChat?.property_id, resolvedCacheChat?.user_id));
          dispatch(setCacheChat(null));
        } else if (selectedChat) {
          setActiveChat(selectedChat);
        } else if (foundElsewhere) {
          prevChatTabRef.current = foundElsewhere.tab;
          setChatTab(foundElsewhere.tab);
          setChatList(foundElsewhere.list);
          setActiveChat(foundElsewhere.chat);
        } else if (propertyId || userId) {
          // Chat not found under either tab — either a direct chat with no property yet,
          // or the chat was deleted since this URL was bookmarked/loaded. Either way, show a
          // stale header + input from the URL params instead of the empty-list fallback.
          const placeholderChat = {
            user_id: userId,
            property_id: propertyId,
            name: "",
            has_property: Boolean(propertyId),
          };
          setActiveChat(placeholderChat);
        } else {
          // A real tab switch (skipUrlMatch) lands here with no chat found for the new tab —
          // the old propertyId/userId in the address bar belong to the previous tab, so drop them.
          if (searchParams?.propertyId || searchParams?.userId) {
            router.push(routeBase);
          }
          setActiveChat(null);
        }
      } else {
        console.error("Error in fetching chat lists", res?.message);
        setChatList([]);
      }
    } catch (error) {
      console.error("Error in fetching chat lists", error);
      setChatList([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Skip URL-based chat matching only when this run was caused by an actual tab change
  // (not the initial mount, not a language change) — see fetchChatLists' skipUrlMatch doc.
  useEffect(() => {
    const isTabSwitch = prevChatTabRef.current !== chatTab;
    prevChatTabRef.current = chatTab;
    fetchChatLists(chatTab, { skipUrlMatch: isTabSwitch });
    return () => {
      dispatch(setCacheChat(null));
    };
  }, [language, chatTab]);

  const getSupportedMimeType = () => {
    const possibleMimeTypes = [
      "audio/mp4",
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mpeg",
      "audio/mp3",
      "audio/m4a",
    ];

    if (!window.MediaRecorder?.isTypeSupported) {
      return "";
    }

    for (const mimeType of possibleMimeTypes) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        return mimeType;
      }
    }

    return "";
  };

  useEffect(() => {
    if (!audioBlob) {
      setAudioPreviewUrl("");
      return;
    }

    const previewUrl = URL.createObjectURL(audioBlob);
    setAudioPreviewUrl(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [audioBlob]);

  useEffect(() => {
    return () => {
      audioStreamRef.current?.getTracks().forEach((track) => track.stop());
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    };
  }, []);


  const activeChatId = getChatId(activeChat);
  useEffect(() => {
    if (activeChat) {
      setMessages([]);
      setPage(0);
      pageRef.current = 0;
      setHasMore(true);
      setNewMessage("");
      setSelectedFile(null);
      setAudioBlob(null);
      fetchChatMessages(activeChat);
    }
  }, [activeChatId]);

  useEffect(() => {
    if (activeChat) {
      const currentPropertyId = searchParams?.propertyId || "";
      const currentUserId = searchParams?.userId || "";
      const activePropId = activeChat.property_id ? String(activeChat.property_id) : "";
      const activeUsrId = activeChat.user_id ? String(activeChat.user_id) : "";
      if (
        currentPropertyId !== activePropId ||
        currentUserId !== activeUsrId
      ) {
        router.push(buildChatUrl(activeChat.property_id, activeChat.user_id));
      }
    }
  }, [activeChat]);

  useEffect(() => {
    if (notificationData?.type === "chat_message_deleted") {
      fetchChatLists();
      setActiveChat(null);
      return;
    }
    if (notificationData) {
      if (
        notificationData?.type === "delete_message" &&
        notificationData?.message_id
      ) {
        setMessages((prev) =>
          prev.filter(
            (msg) => msg.id !== parseInt(notificationData?.message_id),
          ),
        );
        return;
      }
      // Not a chat push (e.g. a manual/admin notification) — don't spill it into the chat list
      if (!notificationData?.chat_message_type) {
        return;
      }
      const newMessage = buildNotificationMessage(notificationData);
      const isActiveChatMessage = isNotificationForActiveChat(notificationData);

      setChatList((prevChatLists) => {
        const existingChat = prevChatLists.find((chat) =>
          isSameChat(chat, newMessage),
        );

        if (existingChat === undefined) {
          return dedupeChatList([...prevChatLists, newMessage]);
        }

        return prevChatLists.map((chat) =>
          isSameChat(chat, newMessage)
            ? {
              ...chat,
              ...newMessage,
              unread_count: isActiveChatMessage
                ? 0
                : (chat.unread_count || 0) + 1,
            }
            : chat,
        );
      });

      if (isActiveChatMessage) {
        setMessages((prevMessages) => {
          if (
            newMessage.id &&
            prevMessages.some((msg) => String(msg.id) === String(newMessage.id))
          ) {
            return prevMessages;
          }

          const updated = [...prevMessages, newMessage];
          return updated.sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime(),
          );
        });
      }
    }
  }, [notificationData]);

  const handleLoadMore = async () => {
    // Use a ref-based lock to prevent concurrent/aggressive calls
    if (!activeChat || loadingRef.current || !hasMore) {
      return;
    }

    loadingRef.current = true;
    setIsLoading(true);
    const nextPage = pageRef.current + 1;

    try {
      const res = await getChatMessagesApi({
        user_id: activeChat?.user_id,
        property_id: activeChat?.property_id || "",
        page: nextPage,
        per_page: perPage,
      });

      if (!res?.error) {
        if (res?.data?.data?.length > 0) {
          // Sort older messages by creation timestamp
          const olderMessages = res.data.data.sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at),
          );
          // Update messages state by appending older messages and sorting
          setMessages((prevMessages) => {
            const uniqueOlderMessages = olderMessages.filter(
              (oldMsg) => !prevMessages.some((msg) => msg.id === oldMsg.id),
            );
            const combined = [...prevMessages, ...uniqueOlderMessages];
            return combined.sort(
              (a, b) => new Date(b.created_at) - new Date(a.created_at),
            );
          });

          pageRef.current = nextPage;
          setPage(nextPage);
          setHasMore(res?.data?.next_page_url !== null);
        } else {
          setHasMore(false);
        }
      } else {
        console.error("Error in fetching more chat messages", res?.message);
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error in fetching more chat messages", error);
      setHasMore(false);
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
    }
  }; // page intentionally omitted — read via pageRef to keep reference stable

  const handleDeleteChat = async () => {
    Swal.fire({
      title: t("areYouSure"),
      text: t("areYouSureDeleteChat"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("yesDelete"),
      cancelButtonText: t("noDelete"),
      reverseButtons: true,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
    }).then(async (result) => {
      if (!result.isConfirmed) {
        return;
      }

      try {
        const res = await deleteChatApi({
          sender_id: userData?.id,
          receiver_id: activeChat?.user_id,
          property_id: activeChat?.property_id || "",
        });

        if (!res?.error) {
          Swal.fire({
            title: t("deleted"),
            text: res.message,
            icon: "success",
            customClass: {
              confirmButton: "Swal-confirm-buttons",
              cancelButton: "Swal-cancel-buttons",
            },
          });

          // Remove the deleted chat from state.
          setChatList((prevList) => {
            const newList = prevList.filter(
              (chat) => !isSameChat(chat, activeChat),
            );

            if (newList.length > 0) {
              const nextChat = newList[0];
              setActiveChat(nextChat);
              fetchChatMessages(nextChat);
            } else {
              // If no chats left, redirect to base route, clear activeChat, and drop
              // mobile back to the list view so the Sent/Received tabs stay visible.
              setActiveChat(null);
              setMessages([]);
              setShowChat(false);
              router.push(routeBase);
            }

            return newList;
          });
        } else {
          toast.error(t("errorDeletingChat"));
        }
      } catch (error) {
        console.error("Error deleting chat:", error);
        toast.error(t("errorDeletingChat"));
      }
    });
  };

  const handleDeleteMessage = async (message) => {
    try {
      const res = await deleteChatApi({
        message_id: message?.id,
        receiver_id: message?.receiver_id,
      });
      if (!res?.error) {
        setMessages((prevMessages) =>
          prevMessages.filter((msg) => msg.id !== message.id),
        );
      } else {
        console.error("Error deleting message", res?.message);
      }
    } catch (error) {
      console.error("Error deleting message", error);
    }
  };

  const handleSelectChat = (conversation) => {
    dispatch(setCacheChat(null));
    if (isSameChat(activeChat, conversation)) {
      return;
    }
    setActiveChat(conversation);
    setChatList((prevChatLists) =>
      prevChatLists.map((chat) =>
        isSameChat(chat, conversation)
          ? { ...chat, unread_count: 0 }
          : chat,
      ),
    );
    const propertyId = conversation?.property_id;
    const userId = conversation?.user_id;
    router.push(buildChatUrl(propertyId, userId));
  };

  const activeChatRef = useRef(activeChat);
  const messagesRef = useRef(messages);

  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const handleBgNotification = (data) => {
    const notificationData = data?.data ?? data;
    const messageId = String(
      data?.messageId ??
      notificationData?.message_id ??
      notificationData?.messageId ??
      notificationData?.id ??
      "",
    );

    if (notificationData?.type === "delete_message" && messageId) {
      setMessages((prev) =>
        prev.filter((msg) => String(msg.id) !== messageId),
      );
      return;
    }
    // Not a chat push (e.g. a manual/admin notification) — don't spill it into the chat list
    if (!notificationData?.chat_message_type) {
      return;
    }
    const chatData = buildNotificationMessage(notificationData);
    const rawChatData = getNotificationChatData(notificationData);
    const active = activeChatRef.current;

    // This is the path that actually fires for every push observed in testing — pushes are
    // relayed here from the service worker's postMessage, not through the foreground onMessage
    // effect above. Same undefined-vs-null pitfall as isNotificationForActiveChat: active's
    // property_id/user_id can arrive as "", null, undefined, a number, or a numeric string, so
    // normalize both sides through parseId() instead of raw ===. Also match against the raw
    // sender/receiver ids rather than chatData.user_id (participantId), which depends on
    // correctly resolving "which one of these two isn't me" via userData?.id. Drop the extra
    // URL-search-params check entirely — searchParamsRef can lag one render behind activeChat
    // right after selecting a chat, causing a false negative even when active is correct.
    const activePropId = parseId(active?.property_id);
    const activeUserId = parseId(active?.user_id);
    const isCurrentChatOpen =
      Boolean(active) &&
      activePropId === rawChatData.propertyId &&
      activeUserId !== null &&
      (activeUserId === rawChatData.senderId || activeUserId === rawChatData.receiverId);

    setChatList((prev) => {
      const existing = prev.find((chat) => isSameChat(chat, chatData));
      if (existing === undefined) {
        return dedupeChatList([...prev, chatData]);
      }

      return prev.map((chat) =>
        isSameChat(chat, chatData)
          ? {
            ...chat,
            ...chatData,
            unread_count: isCurrentChatOpen
              ? 0
              : (chat.unread_count || 0) + 1,
          }
          : chat,
      );
    });

    if (isCurrentChatOpen) {
      setMessages((prev) => {
        if (chatData.id && prev.some((msg) => String(msg.id) === String(chatData.id))) {
          return prev;
        }

        const updated = [...prev, chatData];

        return updated.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
      });
    }
  };

  // Handle notification received from service worker as this is the way to listen to notifications in the background
  useEffect(() => {
    const handleServiceWorkerMessage = (event) => {
      if (event.data?.type === "NOTIFICATION_RECEIVED") {
        handleBgNotification(event.data.payload);
      }
    };

    if (navigator?.serviceWorker) {
      navigator.serviceWorker.addEventListener(
        "message",
        handleServiceWorkerMessage,
      );
    }

    return () => {
      if (navigator?.serviceWorker) {
        navigator.serviceWorker.removeEventListener(
          "message",
          handleServiceWorkerMessage,
        );
      }
    };
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const hasText = newMessage?.trim();
    const hasFile = selectedFile;
    const isAudioFile = selectedFile && selectedFile.type.startsWith("audio/");

    let messageType;
    if (audioBlob || isAudioFile) {
      // Recorded audio or selected audio file
      messageType = "audio";
    } else if (hasText && hasFile) {
      // Regular file with text
      messageType = "file_and_text";
    } else if (hasText) {
      // Text only
      messageType = "text";
    } else if (hasFile) {
      // File only (non-audio)
      messageType = "file";
    } else {
      toast.error(t("sendMessageError"));
      return;
    }

    const markActiveChatBlockedByUser = () => {
      setActiveChat((previousChat) =>
        previousChat ? { ...previousChat, is_blocked_by_user: true } : previousChat,
      );

      setChatList((previousChatList) =>
        previousChatList.map((chat) =>
          isSameChat(chat, activeChat)
            ? { ...chat, is_blocked_by_user: true }
            : chat,
        ),
      );

      setNewMessage("");
      setSelectedFile(null);
      setAudioBlob(null);
      setRecording(false);
      toast.error(t("userHavebeenBlockedYou"));
    };

    if (messageType === "text" && !newMessage.trim()) {
      return toast.error(t("sendMessageError"));
    }

    let receiverRoleContext;
    if (routeBase === "/agent/chat") {
      // No agent-to-agent chat exists — from the agent panel the receiver is always a user.
      receiverRoleContext = "user";
    } else if (activeChat?.is_admin) {
      // is_admin is set consistently as counterpart-specific everywhere in this codebase
      // (ChatHeader.jsx, PropertyDetails.jsx, AgentVerticleCard.jsx) — unlike is_agent/
      // role_context below, nothing ever sets it to describe the viewer.
      receiverRoleContext = "admin";
    } else {
      // sender_role_context/receiver_role_context describe the LAST message's direction, not
      // "who I'm sending to now" — once the other side replies, the thread's chat_type flips
      // and activeChat.receiver_role_context can end up holding the viewer's own role instead
      // of the counterpart's, so blindly reusing it breaks the very next reply. The /user/chat
      // viewer's own role is always "user", so whichever of the two directional fields is NOT
      // "user" names the real counterpart, regardless of which one is stale.
      const viewerRole = "user";
      if (activeChat?.sender_role_context && activeChat.sender_role_context !== viewerRole) {
        receiverRoleContext = activeChat.sender_role_context;
      } else if (activeChat?.receiver_role_context && activeChat.receiver_role_context !== viewerRole) {
        receiverRoleContext = activeChat.receiver_role_context;
      } else {
        receiverRoleContext = activeChat?.role_context || (activeChat?.is_agent ? "agent" : "user");
      }
    }

    // Add new message to the conversation
    let newMsg = {
      id: "", // Use unique ID
      sender_id: userData?.id,
      receiver_id: activeChat?.user_id,
      property_id: activeChat?.property_id || "",
      ...(!activeChat?.property_id ? { receiver_role_context: receiverRoleContext } : {}),
      chat_message_type: messageType,
      message: newMessage,
      file: messageType === "file" || messageType === "file_and_text" ?
        (isAudioFile ? null : selectedFile) : null,
      audio: audioBlob ? audioBlob :
        (isAudioFile ? selectedFile : null),
      created_at: new Date().toISOString(),
    };

    try {
      setIsSending(true);
      const res = await sendMessageApi(newMsg);
      if (!res.error) {
        const messageId = res?.id ?? res?.data?.id;
        const savedMessage = { ...newMsg, id: messageId };
        const newMessages = [...messages, savedMessage];
        const sortedMessages = newMessages.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
        setMessages(sortedMessages);
        setNewMessage("");
        setSelectedFile(null);
        setAudioBlob(null);
        setRecording(false);
        // Re-sync tab categorization (received/sent is decided server-side by last-sender) so
        // this conversation moves off "received" now that the active user is the last sender.
        fetchChatLists(chatTab, { silent: true });
      } else {
        if (String(res?.message || "").toLowerCase().includes("blocked by user")) {
          markActiveChatBlockedByUser();
          return;
        }

        toast.error(res?.message);
      }
    } catch (error) {
      console.error("Error in sending message", error);

      const errorMessage =
        error?.response?.data?.message || error?.data?.message || error?.message || "";

      if (String(errorMessage).toLowerCase().includes("blocked by user")) {
        markActiveChatBlockedByUser();
      } else {
        toast.error(errorMessage || t("sendMessageError"));
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleBlockUser = async (blockData) => {
    try {
      const isAdmin = blockData?.user_id === 0;
      if (blockData) {
        const res = await blockUserApi({
          to_user_id: !isAdmin ? blockData?.user_id : "",
          to_admin: isAdmin ? "1" : "",
          reason: blockReason ? blockReason : ""
        });
        if (!res?.error) {
          toast.success(t(res?.message));
          const blockedUser = chatList.find(
            (chat) => chat.user_id === blockData?.user_id,
          );
          if (blockedUser) {
            setChatList((prevChatList) => {
              return prevChatList.map((chat) =>
                chat.user_id === blockData.user_id
                  ? { ...chat, is_blocked_by_me: true }
                  : chat,
              );
            });
            blockedUser.is_blocked_by_me = true;
            setActiveChat(blockedUser);
          } else {
            console.error("User not found in chat list");
            toast.error(t(res?.message));
          }
        } else {
          console.error("Error in blocking user", res?.message);
          toast.error(t(res?.message));
        }
      }
    } catch (error) {
      console.error("Error in blocking user", error);
      toast.error(t(error?.message) || t("errorBlockingUser"));
    }
  };
  const handleUnblockUser = async (blockData) => {
    try {
      const isAdmin = blockData?.user_id === 0;
      if (blockData) {
        const res = await unblockUserApi({
          to_user_id: !isAdmin ? blockData?.user_id : "",
          to_admin: isAdmin ? "1" : "",
        });
        if (!res?.error) {
          toast.success(t(res?.message));
          const blockedUser = chatList.find(
            (chat) => chat.user_id === blockData?.user_id,
          );
          if (blockedUser) {
            setChatList((prevChatList) => {
              return prevChatList.map((chat) =>
                chat.user_id === blockData.user_id
                  ? { ...chat, is_blocked_by_me: false }
                  : chat,
              );
            });
            blockedUser.is_blocked_by_me = false;
            setActiveChat(blockedUser);
          } else {
            console.error("User not found in chat list");
            toast.error(t(res?.message));
          }
        } else {
          console.error("Error in unblocking user", res?.message);
          toast.error(t(res?.message));
        }
      }
    } catch (error) {
      console.error("Error in unblocking user", error);
      toast.error(t(error?.message) || t("errorUnblockingUser"));
    }
  };

  // Handle going back to chat list
  const handleBackToChatList = () => setShowChat(false);
  const handleSelectChatWrapper = (chat) => {
    handleSelectChat(chat);
    setShowChat(true);
  }
  return (
    <div className={`flex w-full h-[700px] min-h-[90%] flex-col ${showRoundedBorders ? "rounded-2xl border border-border bg-card shadow-card overflow-hidden" : ""}`}>

      <div>
        <h1 className={`text-foreground pb-4 pt-2 text-2xl font-semibold ${showRoundedBorders ? "px-4 border-b border-border bg-card rounded-t-2xl" : ""}`}>
          {t("messages")}
        </h1>
      </div>

      {loading ? (
        <UserChatSkeleton isMobile={isMobile} showTabs={allowedChatTabs?.length > 1} />
      ) : (
        <div className={`flex h-full w-full bg-card text-foreground ${showRoundedBorders ? "rounded-b-2xl" : ""}`}>
          {/* Chat List */}
          {(!isMobile || (isMobile && !showChat)) && (
            <div className={`w-full overflow-y-auto border-e border-border sm:w-1/3 flex flex-col`}>
              {allowedChatTabs?.length > 1 && (
                <div className="flex min-h-16 items-center px-3 border-b border-border bg-card md:min-h-20">
                  <div className="grid w-full grid-cols-2 gap-1.5 bg-muted p-1 rounded-xl">
                    {allowedChatTabs.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          setActiveChat(null);
                          setChatTab(tab);
                        }}
                        className={`py-1.5 px-3 text-sm font-medium rounded-xl transition-all text-center capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          chatTab === tab
                            ? "bg-primary text-primary-foreground shadow-sm font-semibold"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {t(tab) || tab}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {chatList?.length > 0 ? (
                <ChatList
                  conversations={chatList}
                  loading={loading}
                  activeChat={activeChat}
                  handleSelectChat={handleSelectChatWrapper}
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                  <p className="text-sm">{t("noChatsAvailable")}</p>
                </div>
              )}
            </div>
          )}

          {/* Chat Area */}
          {(!isMobile || (isMobile && showChat)) && (
            <div className="flex w-full flex-col">
              {isLoading && !messages.length ? (
                <>
                  <ChatHeaderSkeleton isMobile={isMobile} />
                  <div className="flex-1 overflow-hidden">
                    <ChatMessageSkeleton count={6} />
                  </div>
                  <ChatInputSkeleton isMobile={isMobile} />
                </>
              ) : activeChat || searchParams?.propertyId || searchParams?.userId ? (
                <>
                  {/* Chat Header */}
                  <ChatHeader
                    isMobile={isMobile}
                    handleBackToChatList={handleBackToChatList}
                    activeChat={activeChat}
                    handleDeleteChat={handleDeleteChat}
                    handleReloadChat={handleReloadChat}
                    // setShowBlockModal={setShowBlockModal}
                    handleBlockUser={() => setShowBlockModal(true)}
                    handleUnblockUser={handleUnblockUser}
                    chatTab={chatTab}
                  />

                  {/* Chat Messages */}
                  <ChatMessage
                    messages={messages}
                    activeChat={activeChat}
                    userData={userData}
                    hasMore={hasMore}
                    loadMore={handleLoadMore}
                    isLoading={isLoading}
                    handleDeleteMessage={handleDeleteMessage}
                  />

                  {/* Message Input */}
                  {activeChat?.is_blocked_by_me ? (
                    <div className="flex items-center justify-center border-t border-border bg-muted/50 px-3 py-3 text-center">
                      <p className="text-sm font-medium text-muted-foreground">
                        {t("youHaveBlockedUser")}
                      </p>
                    </div>
                  ) : activeChat?.is_blocked_by_user ? (
                    <div className="flex items-center justify-center border-t border-border bg-muted/50 px-3 py-3 text-center">
                      <p className="text-sm font-medium text-muted-foreground">
                        {t("userHavebeenBlockedYou")}
                      </p>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSendMessage}
                      className="bg-muted/60 border border-border m-3 rounded-2xl relative flex min-w-0 flex-col gap-3 p-3"
                    >
                      {/* File Preview */}
                      {selectedFile && (
                        <div className="bg-card border border-border shadow-card text-foreground absolute bottom-[110px] start-3 rounded-xl p-2 md:bottom-[70px]">
                          {selectedFile?.type?.startsWith("image/") ? (
                            <Image
                              src={URL.createObjectURL(selectedFile)}
                              alt={selectedFile.name}
                              className="h-[150px] w-full rounded-xl object-cover"
                              width={0}
                              height={0}
                            />
                          ) : (
                            <span className="px-2 py-1 text-sm text-foreground">{selectedFile.name}</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedFile(null)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 absolute -end-2 -top-2 rounded-full p-0.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <IoIosCloseCircleOutline className="h-5 w-5" />
                          </button>
                        </div>
                      )}

                      {/* Recorded Audio Preview */}
                      {audioPreviewUrl && (
                        <div className="bg-card border border-border shadow-card text-foreground absolute bottom-[75px] start-3 end-3 rounded-xl p-2 md:bottom-[70px] md:start-20 md:end-auto md:w-[360px]">
                          <AudioPlayer audioSrc={audioPreviewUrl} />
                          <button
                            type="button"
                            onClick={() => setAudioBlob(null)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 absolute -end-2 -top-2 rounded-full p-0.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <IoIosCloseCircleOutline className="h-5 w-5" />
                          </button>
                        </div>
                      )}

                      {/* Mobile View Input */}
                      <div className="flex w-full flex-row gap-2 md:gap-3 md:hidden">
                        {!recording && (
                          <label
                            htmlFor="fileInputMobile"
                            className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-10 px-2.5 items-center justify-center rounded-xl cursor-pointer shrink-0 transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-ring"
                          >
                            <BsPaperclip className="h-5 w-5 rotate-90" />
                            <input
                              id="fileInputMobile"
                              type="file"
                              onChange={(e) => handleFileSelect(e.target.files[0])}
                              className="hidden"
                            />
                          </label>
                        )}
                        {recording ? (
                          <RecordingBar
                            elapsedSeconds={recordingSeconds}
                            onCancel={handleCancelRecording}
                          />
                        ) : (
                          <input
                            type="text"
                            placeholder={t("typeYourMessage")}
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            className="w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        )}
                        <div className="flex shrink-0 justify-center gap-2">

                          <Button
                            type="button"
                            size="icon"
                            onClick={toggleRecording}
                            variant="outline"
                            aria-label={recording ? t("stopRecording") : t("startRecording")}
                            className={`h-10 w-10 shrink-0 rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${recording ? recordingButtonClass : "border-border text-muted-foreground hover:bg-primary hover:text-primary-foreground"}`}
                          >
                            {recording ? (
                              <BsStopFill className="h-5 w-5" />
                            ) : (
                              <BsMic className="h-5 w-5" />
                            )}
                          </Button>
                          <button
                            type="submit"
                            disabled={isSending}
                            className="flex h-10 w-fit shrink-0 items-center gap-1 rounded-xl bg-primary px-3 py-2 text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {isSending ? (
                              <Spinner />
                            ) : (
                              <>

                                <BsSend className="h-4 w-4 rtl:-rotate-90" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Desktop View Input */}
                      <div className="hidden w-full gap-3 md:flex md:flex-row md:items-center">
                        {!recording && (
                          <label
                            htmlFor="fileInputDesktop"
                            className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-10 px-3 py-2 items-center justify-center rounded-xl cursor-pointer shrink-0 transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-ring"
                          >
                            <BsPaperclip className="h-5 w-5 rotate-90" />
                            <input
                              id="fileInputDesktop"
                              type="file"
                              onChange={(e) => handleFileSelect(e.target.files[0])}
                              className="hidden"
                            />
                          </label>
                        )}
                        {recording ? (
                          <RecordingBar
                            elapsedSeconds={recordingSeconds}
                            onCancel={handleCancelRecording}
                          />
                        ) : (
                          <input
                            type="text"
                            placeholder={t("typeYourMessage")}
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        )}
                        <div className="flex shrink-0 justify-center gap-2">
                          <Button
                            type="button"
                            size="icon"
                            onClick={toggleRecording}
                            variant="outline"
                            aria-label={recording ? t("stopRecording") : t("startRecording")}
                            className={`h-10 w-10 shrink-0 rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${recording ? recordingButtonClass : "border-border text-muted-foreground hover:bg-primary hover:text-primary-foreground"}`}
                          >
                            {recording ? (
                              <BsStopFill className="h-5 w-5" />
                            ) : (
                              <BsMic className="h-5 w-5" />
                            )}
                          </Button>
                          <button
                            type="submit"
                            disabled={isSending}
                            className="flex h-10 w-fit items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {isSending ? (
                              <Spinner />
                            ) : (
                              <>
                                <span>{t("send")}</span>
                                <BsSend className="h-4 w-4 rtl:-rotate-90" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </>
              ) :
                chatList?.length === 0 && !loading && !activeChat && !searchParams?.propertyId && !searchParams?.userId ? (
                  <div className="flex flex-col items-center justify-center gap-6 h-full">
                    <NoChatFoundPlaceholder
                      color={webSettings?.system_color}
                      className="w-[200px] h-[200px] md:w-[300px] md:h-[300px]"
                    />
                    <p className="text-primary text-2xl font-medium">
                      {t("noChatsAvailable")}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-1 items-center justify-center text-center">
                    <p className="text-muted-foreground">
                      {t("selectConversationToStartChatting")}
                    </p>
                  </div>
                )}
            </div>
          )}
        </div>
      )}
      {/* Block User Modal */}
      {showBlockModal && (
        <AgentBlockModal
          isOpen={showBlockModal}
          onClose={() => setShowBlockModal(false)}
          onConfirm={handleBlockUser}
          reason={blockReason}
          activeChat={activeChat}
          setReason={setBlockReason}
        />
      )}
    </div>
  );
};

export default AgentChat;
