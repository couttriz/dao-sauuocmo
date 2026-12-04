"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useChat } from "@ai-sdk/react";
import ReactMarkdown from "react-markdown";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Compass,
  ExternalLink,
  GraduationCap,
  Loader2,
  Newspaper,
  Phone,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Square,
  Sparkles,
  Star,
  Target,
  User,
} from "lucide-react";
import OrientationSection, {
  type OrientationResult,
} from "@/components/OrientationSection";

type ActiveTab = "survey" | "chat" | "info" | "orientation";

const decisionOptions = [
  "Tôi đã quyết định và gần như chắc chắn",
  "Tôi khá nghiêng về lựa chọn này nhưng vẫn có thể thay đổi",
  "Tôi đang cân nhắc giữa một vài ngành/nghề",
  "Tôi chỉ đang tìm hiểu thử",
];

const understoodAspectOptions = [
  "Công việc thực tế hằng ngày",
  "Các chuyên ngành/vị trí khác nhau",
  "Con đường học tập",
  "Bằng cấp/chứng chỉ cần thiết",
  "Kỹ năng cần có",
  "Mức thu nhập",
  "Cơ hội việc làm",
  "Môi trường làm việc",
  "Khả năng thăng tiến",
  "Khó khăn và áp lực",
  "Tỷ lệ cạnh tranh",
  "Khả năng bị công nghệ/AI thay thế",
  "Cơ hội làm việc trong và ngoài nước",
  "Tôi chưa hiểu rõ những điều trên",
];

const sourceOptions = [
  "Mạng xã hội (TikTok, Facebook, YouTube...)",
  "Gia đình / Người thân",
  "Bạn bè / Người quen",
  "Thầy cô / Nhà trường",
  "Người đang làm trong ngành",
  "KOL / Influencer / Người nổi tiếng",
  "Báo chí / Website / Báo cáo nghề nghiệp",
  "Tự tìm hiểu qua Google / Internet",
  "Khác",
];

const tabItems: {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: typeof CircleHelp;
  step: string;
}[] = [
  {
    id: "survey",
    label: "Hỏi đáp & Khảo sát",
    shortLabel: "Khảo sát",
    icon: CircleHelp,
    step: "01",
  },
  {
    id: "chat",
    label: "Đào sâu",
    shortLabel: "Đào sâu",
    icon: Sparkles,
    step: "02",
  },
  {
    id: "orientation",
    label: "Định hướng",
    shortLabel: "Định hướng",
    icon: Award,
    step: "03",
  },
  {
    id: "info",
    label: "Thông tin thực tế",
    shortLabel: "Kiểm chứng",
    icon: Newspaper,
    step: "04",
  },
];

const contactList = [
  {
    name: "Lê Quỳnh Tiếu Phương",
    phone: "0888031331",
  },
  {
    name: "Võ Lê Hà Ngân",
    phone: "0329981106",
  },
];

const FEEDBACK_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdrN4UpZQE3YGlvOb1NLmf-dcealSv4HmuCkrOn1ED5wyFhtg/viewform";

const MAX_MESSAGE_CHARS = 3000;

function getFriendlyChatError(error: Error) {
  const message = error.message?.trim() || "";

  if (/quá nhanh|too many requests|429|rate limit/i.test(message)) {
    return message.includes("quá nhanh")
      ? message
      : "Bạn đang gửi tin nhắn quá nhanh. Chờ một chút rồi thử lại nhé.";
  }

  if (/failed to fetch|network|fetch failed/i.test(message)) {
    return "Mất kết nối tới máy chủ. Kiểm tra mạng rồi bấm Thử lại.";
  }

  if (/ai_service_error|an error occurred/i.test(message)) {
    return "AI tạm thời không tạo được câu trả lời. Bạn có thể thử lại ngay.";
  }

  if (message && message.length <= 240) {
    return message;
  }

  return "Có lỗi xảy ra khi kết nối AI. Vui lòng thử lại.";
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("survey");
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    grade: "",
    targetJob: "",
    targetPosition: "",
    decisionStage: "",
    searchTime: "Dưới 1 tháng",
    knowledgeScore: 5,
    understoodAspects: [] as string[],
    interestReason: "",
    source: sourceOptions[0],
  });
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [orientationResult, setOrientationResult] =
    useState<OrientationResult | null>(null);
  const [input, setInput] = useState("");

  const {
    messages,
    sendMessage,
    status,
    setMessages,
    error,
    regenerate,
    stop,
  } = useChat();

  const isLoading = status === "submitted" || status === "streaming";
  const friendlyError = error ? getFriendlyChatError(error) : null;
  const careerDisplay = formData.targetPosition.trim()
    ? `${formData.targetPosition} · ${formData.targetJob}`
    : formData.targetJob;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    if (activeTab === "chat" && isFormSubmitted) {
      window.setTimeout(() => chatInputRef.current?.focus(), 180);
    }
  }, [activeTab, isFormSubmitted]);

  const handleAspectToggle = (option: string) => {
    setFormData((prev) => {
      const noneOption = "Tôi chưa hiểu rõ những điều trên";

      if (option === noneOption) {
        return {
          ...prev,
          understoodAspects: prev.understoodAspects.includes(noneOption)
            ? []
            : [noneOption],
        };
      }

      const withoutNone = prev.understoodAspects.filter(
        (item) => item !== noneOption
      );
      const exists = withoutNone.includes(option);

      return {
        ...prev,
        understoodAspects: exists
          ? withoutNone.filter((item) => item !== option)
          : [...withoutNone, option],
      };
    });
  };

  const handleSubmitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      alert("Vui lòng nhập tên của bạn!");
      return;
    }

    if (!formData.age.trim() || !formData.grade.trim()) {
      alert("Vui lòng cho biết tuổi và lớp hiện tại!");
      return;
    }

    if (!formData.targetJob.trim()) {
      alert("Vui lòng nhập ngành/nghề bạn muốn tìm hiểu!");
      return;
    }

    if (!formData.decisionStage) {
      alert("Vui lòng chọn mức độ chắc chắn với lựa chọn hiện tại!");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      name: prev.name.trim(),
      age: prev.age.trim(),
      grade: prev.grade.trim(),
      targetJob: prev.targetJob.trim(),
      targetPosition: prev.targetPosition.trim(),
      interestReason: prev.interestReason.trim(),
    }));
    setIsFormSubmitted(true);
    setActiveTab("chat");
  };

  const handleReset = () => {
    const confirmed = confirm(
      "Bạn có chắc chắn muốn đổi ngành nghề khác? Cuộc trò chuyện và kết quả Định hướng hiện tại sẽ bị đặt lại."
    );

    if (!confirmed) return;

    setMessages([]);
    setInput("");
    setOrientationResult(null);
    setIsFormSubmitted(false);
    setActiveTab("survey");
  };

  const sendCurrentMessage = () => {
    const text = input.trim();

    if (!text || isLoading) return;

    if (text.length > MAX_MESSAGE_CHARS) {
      return;
    }

    void sendMessage(
      { text },
      {
        body: { formData },
      }
    );

    setInput("");
  };

  const handleRetry = () => {
    if (isLoading) return;

    void regenerate({
      body: { formData },
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendCurrentMessage();
  };

  const handleChatKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendCurrentMessage();
    }
  };

  const handleStartAnalysis = () => {
    if (isLoading) return;

    void sendMessage(
      {
        text: `Tôi đã hoàn thành khảo sát. Hãy bắt đầu phân tích lựa chọn nghề nghiệp ${careerDisplay} dựa trên hồ sơ của tôi, chỉ ra cả cơ hội, góc khuất và những điểm tôi có thể đang nhìn chưa đủ.`,
      },
      {
        body: { formData },
      }
    );
  };

  const goToTab = (tab: ActiveTab) => {
    setActiveTab(tab);
  };

  return (
    <div className="app-shell min-h-screen text-[#223059]">
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="ambient-orb ambient-orb-one" />
        <div className="ambient-orb ambient-orb-two" />
        <div className="soft-grid absolute inset-0 opacity-60" />
      </div>

      <header className="sticky top-0 z-50 border-b border-[#42589c]/12 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("survey")}
            className="group flex min-w-0 items-center gap-3 text-left"
          >
            <div className="brand-mark">
              <Compass className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[15px] font-extrabold tracking-[0.08em] text-[#223059] sm:text-lg">
                  ĐÀO SÂU ƯỚC MƠ
                </h1>
                <span className="hidden rounded-full border border-[#d3ca78]/70 bg-[#f7f3b5]/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#223059] sm:inline">
                  AI Career Lab
                </span>
              </div>
              <p className="mt-0.5 hidden text-xs text-[#5a6a8f] sm:block">
                Hiểu nghề sâu hơn trước khi chọn đường dài hơn.
              </p>
            </div>
          </button>

          {isFormSubmitted && formData.targetJob && (
            <div className="flex max-w-[46%] items-center gap-2 rounded-full border border-[#7186d4]/30 bg-[#d8e7e9]/55 px-2.5 py-2 sm:max-w-sm sm:px-3">
              <Target className="h-4 w-4 shrink-0 text-[#42589c]" />
              <div className="min-w-0 text-xs">
                <span className="hidden text-[#5a6a8f] sm:inline">
                  Đang phân tích ·{" "}
                </span>
                <span className="block truncate font-semibold text-[#223059] sm:inline">
                  {formData.targetJob}
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[#5a6a8f] transition hover:bg-rose-100 hover:text-rose-600"
                aria-label="Đổi ngành nghề"
                title="Đổi ngành nghề"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="relative z-30 hidden border-b border-[#42589c]/10 bg-white/75 backdrop-blur-lg md:block">
        <nav
          className="mx-auto flex max-w-6xl items-center gap-2 px-6 py-2.5"
          aria-label="Quy trình định hướng"
        >
          {tabItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const completed =
              (tab.id === "survey" && isFormSubmitted) ||
              (tab.id === "chat" && messages.length > 0) ||
              (tab.id === "orientation" && Boolean(orientationResult));

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goToTab(tab.id)}
                className={`group flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200 ${
                  active
                    ? "border-[#7186d4]/45 bg-gradient-to-r from-[#d8e7e9]/75 to-[#f7f3b5]/45 shadow-[0_8px_24px_rgba(66,88,156,0.08)]"
                    : "border-transparent hover:border-[#42589c]/15 hover:bg-[#d8e7e9]/30"
                }`}
                aria-current={active ? "step" : undefined}
              >
                <div
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold transition ${
                    active
                      ? "bg-[#42589c] text-white shadow-md shadow-[#42589c]/25"
                      : completed
                        ? "border border-[#d3ca78]/60 bg-[#f7f3b5] text-[#223059]"
                        : "bg-[#d8e7e9]/60 text-[#5a6a8f]"
                  }`}
                >
                  {completed && !active ? (
                    <CheckCircle2 className="h-4 w-4 text-[#42589c]" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>

                <div className="min-w-0">
                  <p
                    className={`text-[10px] font-bold uppercase tracking-[0.18em] ${
                      active ? "text-[#42589c]" : "text-[#7a88a8]"
                    }`}
                  >
                    Bước {tab.step}
                  </p>
                  <p
                    className={`truncate text-sm font-semibold ${
                      active
                        ? "text-[#223059]"
                        : "text-[#5a6a8f] group-hover:text-[#223059]"
                    }`}
                  >
                    {tab.label}
                  </p>
                </div>

                {active && (
                  <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-[#42589c]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <main className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pt-7 md:pb-10 lg:pt-9">
        {activeTab === "survey" && (
          <section className="glass-panel overflow-hidden rounded-[28px]">
            <div className="border-b border-[#42589c]/10 bg-gradient-to-r from-[#d8e7e9]/35 via-white to-[#f7f3b5]/30 px-5 py-5 sm:px-7 sm:py-6 lg:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7186d4]/30 bg-[#d8e7e9]/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#42589c]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Khảo sát định hướng
                  </div>
                  <h2 className="text-balance text-2xl font-bold tracking-tight text-[#223059] sm:text-[28px]">
                    Cho AI hiểu bạn và cách bạn đang nhìn về nghề.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5a6a8f] sm:text-[15px]">
                    Bộ câu hỏi này giúp AI biết bạn đang ở giai đoạn nào, đã
                    hiểu nghề tới đâu và những điểm nào cần được đào sâu hoặc
                    phản biện.
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-start rounded-2xl border border-[#d3ca78]/60 bg-[#f7f3b5]/55 px-3 py-2.5 text-xs font-semibold text-[#223059]">
                  <ShieldCheck className="h-4 w-4 text-[#42589c]" />
                  <span>Khoảng 4 phút</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmitForm}
              className="space-y-8 px-5 py-6 sm:px-7 sm:py-7 lg:px-8 lg:py-8"
            >
              {/* 01 - ABOUT YOU */}
              <div className="space-y-5">
                <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
                    01
                  </span>
                  <div>
                    <h3 className="font-bold text-[#223059]">Về bạn</h3>
                    <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                      Một chút bối cảnh để AI điều chỉnh cách tư vấn phù hợp với
                      độ tuổi và giai đoạn học tập.
                    </p>
                  </div>
                </div>

                <fieldset className="space-y-3">
                  <label htmlFor="name" className="field-label">
                    <span className="field-number">1</span>
                    Bạn tên là gì?
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Ví dụ: Nguyễn Minh Anh"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: event.target.value,
                      }))
                    }
                    className="form-control"
                  />
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <fieldset className="space-y-3">
                    <label htmlFor="age" className="field-label">
                      <span className="field-number">2</span>
                      Bạn bao nhiêu tuổi?
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="age"
                      type="number"
                      required
                      min="10"
                      max="100"
                      inputMode="numeric"
                      placeholder="Ví dụ: 17"
                      value={formData.age}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          age: event.target.value,
                        }))
                      }
                      className="form-control"
                    />
                  </fieldset>

                  <fieldset className="space-y-3">
                    <label htmlFor="grade" className="field-label">
                      <span className="field-number">3</span>
                      Hiện tại bạn học lớp mấy?
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="grade"
                      type="text"
                      required
                      autoComplete="off"
                      placeholder="Ví dụ: Lớp 12"
                      value={formData.grade}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          grade: event.target.value,
                        }))
                      }
                      className="form-control"
                    />
                  </fieldset>
                </div>
              </div>

              {/* 02 - CAREER DIRECTION */}
              <div className="space-y-5">
                <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
                    02
                  </span>
                  <div>
                    <h3 className="font-bold text-[#223059]">
                      Nghề bạn đang hướng tới
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                      Xác định lĩnh vực, vị trí cụ thể và mức độ chắc chắn hiện
                      tại của bạn.
                    </p>
                  </div>
                </div>

                <fieldset className="space-y-3">
                  <label htmlFor="target-job" className="field-label">
                    <span className="field-number">4</span>
                    Hiện tại bạn đang quan tâm hoặc muốn theo đuổi nghề/ngành
                    nào?
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="target-job"
                    type="text"
                    required
                    autoComplete="off"
                    placeholder="Ví dụ: Công nghệ thông tin, Marketing, Y khoa..."
                    value={formData.targetJob}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        targetJob: event.target.value,
                      }))
                    }
                    className="form-control"
                  />
                </fieldset>

                <fieldset className="space-y-3">
                  <label htmlFor="target-position" className="field-label">
                    <span className="field-number">5</span>
                    Bạn đang hướng tới vị trí/công việc cụ thể nào trong lĩnh
                    vực đó?
                  </label>
                  <input
                    id="target-position"
                    type="text"
                    autoComplete="off"
                    placeholder="Ví dụ: AI Engineer, Bác sĩ ngoại khoa, Brand Marketing..."
                    value={formData.targetPosition}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        targetPosition: event.target.value,
                      }))
                    }
                    className="form-control"
                  />
                  <p className="text-xs leading-5 text-[#6b7a9e]">
                    Nếu chưa biết vị trí cụ thể, bạn có thể để trống. AI sẽ giúp
                    bạn bóc tách các hướng bên trong ngành.
                  </p>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="field-label">
                    <span className="field-number">6</span>
                    Bạn đã quyết định khá chắc chắn về lựa chọn này chưa?
                    <span className="text-rose-500">*</span>
                  </legend>

                  <div className="grid gap-2.5">
                    {decisionOptions.map((option, index) => {
                      const selected = formData.decisionStage === option;

                      return (
                        <button
                          type="button"
                          key={option}
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              decisionStage: option,
                            }))
                          }
                          className={`motivation-card ${
                            selected ? "motivation-card-active" : ""
                          }`}
                          aria-pressed={selected}
                        >
                          <span className="flex min-w-0 items-start gap-3 pr-3">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#d8e7e9]/70 text-[11px] font-bold text-[#42589c]">
                              {index + 1}
                            </span>
                            <span className="text-left">{option}</span>
                          </span>
                          <span
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition ${
                              selected
                                ? "border-[#42589c] bg-[#42589c] text-white"
                                : "border-[#7186d4]/40 text-transparent"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              {/* 03 - KNOWLEDGE */}
              <div className="space-y-5">
                <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
                    03
                  </span>
                  <div>
                    <h3 className="font-bold text-[#223059]">
                      Bạn đã hiểu nghề tới đâu?
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                      AI sẽ dùng phần này để phát hiện khoảng trống kiến thức
                      thay vì giải thích lại những điều bạn đã biết.
                    </p>
                  </div>
                </div>

                <fieldset className="space-y-3">
                  <label htmlFor="search-time" className="field-label">
                    <span className="field-number">7</span>
                    Bạn đã tìm hiểu về ngành/nghề này trong bao lâu?
                  </label>
                  <div className="select-wrap">
                    <select
                      id="search-time"
                      value={formData.searchTime}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          searchTime: event.target.value,
                        }))
                      }
                      className="form-control appearance-none pr-11"
                    >
                      <option value="Mới bắt đầu tìm hiểu">
                        Mới bắt đầu tìm hiểu
                      </option>
                      <option value="Dưới 1 tháng">Dưới 1 tháng</option>
                      <option value="Từ 1 - 3 tháng">Từ 1 đến 3 tháng</option>
                      <option value="Từ 3 - 6 tháng">Từ 3 đến 6 tháng</option>
                      <option value="Từ 6 - 12 tháng">Từ 6 đến 12 tháng</option>
                      <option value="Trên 1 năm">Trên 1 năm</option>
                      <option value="Đang trực tiếp học/làm trong lĩnh vực">
                        Đang trực tiếp học/làm trong lĩnh vực
                      </option>
                    </select>
                  </div>
                </fieldset>

                <fieldset className="rounded-2xl border border-[#42589c]/12 bg-[#d8e7e9]/25 p-4 sm:p-5">
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                      <legend className="field-label">
                        <span className="field-number">8</span>
                        Bạn tự đánh giá mức độ hiểu biết của mình về nghề này
                        như thế nào?
                      </legend>
                      <p className="mt-1.5 pl-9 text-xs leading-5 text-[#5a6a8f]">
                        Chấm trên thang điểm 10. AI sẽ đối chiếu điểm này với
                        những khía cạnh bạn đã tìm hiểu.
                      </p>
                    </div>

                    <div className="confidence-badge">
                      {formData.knowledgeScore}
                      <span>/10</span>
                    </div>
                  </div>

                  <input
                    aria-label="Mức độ hiểu biết về nghề"
                    type="range"
                    min="1"
                    max="10"
                    value={formData.knowledgeScore}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        knowledgeScore: Number.parseInt(event.target.value, 10),
                      }))
                    }
                    className="confidence-range"
                  />

                  <div className="mt-2.5 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-[#6b7a9e]">
                    <span>Biết rất ít</span>
                    <span>Hiểu rất rõ</span>
                  </div>
                </fieldset>

                <fieldset className="space-y-3">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <legend className="field-label">
                      <span className="field-number">9</span>
                      Bạn cảm thấy mình hiểu rõ những khía cạnh nào của nghề
                      này?
                    </legend>
                    <span className="text-xs text-[#6b7a9e]">
                      Có thể chọn nhiều
                    </span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {understoodAspectOptions.map((option) => {
                      const selected =
                        formData.understoodAspects.includes(option);

                      return (
                        <button
                          type="button"
                          key={option}
                          onClick={() => handleAspectToggle(option)}
                          className={`motivation-card ${
                            selected ? "motivation-card-active" : ""
                          }`}
                          aria-pressed={selected}
                        >
                          <span className="pr-3 text-left">{option}</span>
                          <span
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition ${
                              selected
                                ? "border-[#42589c] bg-[#42589c] text-white"
                                : "border-[#7186d4]/40 text-transparent"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              {/* 04 - MOTIVATION */}
              <div className="space-y-5">
                <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
                    04
                  </span>
                  <div>
                    <h3 className="font-bold text-[#223059]">
                      Điều gì đang ảnh hưởng tới lựa chọn của bạn?
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                      Đây là phần giúp AI phân biệt giữa sở thích thật, kỳ vọng
                      và ảnh hưởng bên ngoài.
                    </p>
                  </div>
                </div>

                <fieldset className="space-y-3">
                  <label htmlFor="interest-reason" className="field-label">
                    <span className="field-number">10</span>
                    Điều gì khiến bạn quan tâm đến ngành/nghề này?
                  </label>
                  <textarea
                    id="interest-reason"
                    rows={3}
                    placeholder="Ví dụ: Tôi thích công nghệ, thấy công việc sáng tạo, thu nhập tốt, có người truyền cảm hứng..."
                    value={formData.interestReason}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        interestReason: event.target.value,
                      }))
                    }
                    className="form-control min-h-[110px] resize-y"
                  />
                </fieldset>

                <fieldset className="space-y-3">
                  <label htmlFor="source" className="field-label">
                    <span className="field-number">11</span>
                    Bạn biết đến nghề này chủ yếu thông qua đâu?
                  </label>
                  <div className="select-wrap">
                    <select
                      id="source"
                      value={formData.source}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          source: event.target.value,
                        }))
                      }
                      className="form-control appearance-none pr-11"
                    >
                      {sourceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </fieldset>
              </div>

              <button type="submit" className="primary-cta group">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
                  <Sparkles className="h-4.5 w-4.5 text-[#f7f3b5]" />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block font-bold">
                    Hoàn tất khảo sát &amp; bắt đầu phân tích
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-[#d8e7e9]">
                    AI sẽ dùng toàn bộ hồ sơ trên để xác định điểm cần đào sâu
                  </span>
                </span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </section>
        )}

        {activeTab === "chat" && (
          <section className="glass-panel flex h-[calc(100dvh-172px)] min-h-[470px] flex-col overflow-hidden rounded-[24px] sm:h-[calc(100dvh-190px)] sm:min-h-[560px] md:h-[76vh] md:min-h-[620px] md:rounded-[28px]">
            {!isFormSubmitted ? (
              <div className="m-auto max-w-md px-6 py-10 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-[#7186d4]/30 bg-[#d8e7e9]/60 text-[#42589c]">
                  <CircleHelp className="h-7 w-7" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-[#223059]">
                  Chưa có dữ liệu khảo sát
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#5a6a8f]">
                  Hoàn thành bước 1 trước để AI có đủ bối cảnh và không trả lời
                  theo kiểu chung chung.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("survey")}
                  className="secondary-cta mt-6"
                >
                  Về bước khảo sát
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 border-b border-[#42589c]/10 bg-[#d8e7e9]/30 px-4 py-3.5 sm:px-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#42589c] to-[#7186d4] text-white shadow-md shadow-[#42589c]/20">
                      <Bot className="h-5 w-5" />
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#223059]">
                        AI Hướng nghiệp
                      </p>
                      <p className="truncate text-xs text-[#5a6a8f]">
                        Đang phân tích:{" "}
                        <span className="font-semibold text-[#223059]">
                          {careerDisplay}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="ghost-button shrink-0"
                    title="Đổi ngành nghề"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span className="hidden sm:inline">Đổi ngành</span>
                  </button>
                </div>

                <div className="chat-scroll flex-1 overflow-y-auto px-3 py-4 sm:px-5 sm:py-5">
                  {messages.length === 0 && (
                    <div className="mx-auto flex min-h-full max-w-lg flex-col items-center justify-center py-8 text-center">
                      <div className="relative">
                        <div className="absolute inset-0 rounded-3xl bg-[#f7f3b5] blur-2xl" />
                        <div className="relative grid h-20 w-20 place-items-center rounded-3xl border border-[#7186d4]/30 bg-[#d8e7e9]/70 text-[#42589c]">
                          <Sparkles className="h-8 w-8" />
                        </div>
                      </div>
                      <span className="mt-5 rounded-full border border-[#d3ca78]/60 bg-[#f7f3b5]/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-[#223059]">
                        Sẵn sàng phân tích
                      </span>
                      <h3 className="mt-3 text-xl font-bold text-[#223059] sm:text-2xl">
                        Bắt đầu với {careerDisplay}
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-6 text-[#5a6a8f]">
                        AI sẽ nhìn cả cơ hội lẫn những phần ít được kể: cạnh
                        tranh, áp lực, rào cản và khả năng phù hợp với chính
                        bạn.
                      </p>
                      <button
                        type="button"
                        onClick={handleStartAnalysis}
                        disabled={isLoading}
                        className="primary-button mt-6"
                      >
                        <Sparkles className="h-4 w-4 text-[#f7f3b5]" />
                        Phân tích ngành ngay
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <div className="space-y-5">
                    {messages.map((message) => {
                      const isUser = message.role === "user";

                      return (
                        <div
                          key={message.id}
                          className={`flex items-end gap-2.5 ${
                            isUser ? "justify-end" : "justify-start"
                          }`}
                        >
                          {!isUser && (
                            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#42589c] text-white shadow-md shadow-[#42589c]/15">
                              <Bot className="h-4 w-4" />
                            </div>
                          )}

                          <div
                            className={`max-w-[88%] sm:max-w-[78%] ${
                              isUser ? "order-first" : ""
                            }`}
                          >
                            <div
                              className={`message-bubble ${
                                isUser ? "message-user" : "message-assistant"
                              }`}
                            >
                              {message.parts.map((part, index) => {
                                if (part.type !== "text") return null;

                                if (isUser) {
                                  return (
                                    <p
                                      key={`${message.id}-${index}`}
                                      className="whitespace-pre-wrap"
                                    >
                                      {part.text}
                                    </p>
                                  );
                                }

                                return (
                                  <div
                                    key={`${message.id}-${index}`}
                                    className="ai-markdown"
                                  >
                                    <ReactMarkdown>{part.text}</ReactMarkdown>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {isUser && (
                            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#7186d4]/30 bg-[#d8e7e9]/65 text-[#223059]">
                              <User className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {friendlyError && (
                      <div className="flex items-start gap-2.5">
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-rose-300 bg-rose-50 text-rose-600">
                          <AlertTriangle className="h-4 w-4" />
                        </div>
                        <div className="max-w-[88%] rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 sm:max-w-[78%]">
                          <p className="text-sm font-semibold text-rose-800">
                            Chưa nhận được câu trả lời
                          </p>
                          <p className="mt-1 text-xs leading-5 text-rose-700/80">
                            {friendlyError}
                          </p>
                          <button
                            type="button"
                            onClick={handleRetry}
                            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Thử lại
                          </button>
                        </div>
                      </div>
                    )}

                    {isLoading && (
                      <div className="flex items-end gap-2.5">
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#42589c] text-white">
                          <Bot className="h-4 w-4" />
                        </div>
                        <div className="message-bubble message-assistant flex items-center gap-2.5 text-sm text-[#5a6a8f]">
                          <Loader2 className="h-4 w-4 animate-spin text-[#42589c]" />
                          <span>Đang bóc tách dữ liệu và phản biện...</span>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="border-t border-[#42589c]/10 bg-[#f8fbfc]/90 p-3 backdrop-blur-xl sm:p-4"
                >
                  <div className="chat-composer">
                    <textarea
                      ref={chatInputRef}
                      rows={1}
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={handleChatKeyDown}
                      maxLength={MAX_MESSAGE_CHARS}
                      placeholder={`Hỏi thêm về ${careerDisplay}...`}
                      className="min-h-[48px] max-h-32 flex-1 resize-none bg-transparent px-3 py-3 text-sm leading-6 text-[#223059] outline-none placeholder:text-[#8b98b8]"
                    />
                    {isLoading ? (
                      <button
                        type="button"
                        onClick={stop}
                        className="send-button"
                        aria-label="Dừng tạo câu trả lời"
                        title="Dừng tạo câu trả lời"
                      >
                        <Square className="h-4.5 w-4.5 fill-current" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!input.trim()}
                        className="send-button"
                        aria-label="Gửi tin nhắn"
                      >
                        <Send className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3 px-1">
                    <p className="hidden text-[10px] text-[#6b7a9e] sm:block">
                      Enter để gửi · Shift + Enter để xuống dòng · AI có thể
                      sai, hãy dùng bước Kiểm chứng khi cần.
                    </p>
                    <p
                      className={`ml-auto text-[10px] ${
                        input.length >= 2800
                          ? "font-semibold text-amber-600"
                          : "text-[#6b7a9e]"
                      }`}
                    >
                      {input.length}/{MAX_MESSAGE_CHARS}
                    </p>
                  </div>
                </form>
              </>
            )}
          </section>
        )}

        {activeTab === "info" && (
          <section className="space-y-5">
            <div className="glass-panel rounded-[28px] bg-gradient-to-r from-white via-[#f8fbfc] to-[#f7f3b5]/35 p-5 sm:p-7 lg:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#d3ca78]/70 bg-[#f7f3b5]/75 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#223059]">
                    <Search className="h-3.5 w-3.5 text-[#42589c]" />
                    Reality check
                  </div>
                  <h2 className="text-balance text-2xl font-bold tracking-tight text-[#223059] sm:text-[28px]">
                    Đừng chỉ tin AI. Hãy tự kiểm chứng.
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-[#5a6a8f] sm:text-[15px]">
                    Các từ khóa dưới đây được tạo từ chính ngành bạn chọn để tìm
                    những góc nhìn trái chiều, dữ liệu thị trường và trải nghiệm
                    thật.
                  </p>
                </div>
              </div>
            </div>

            {!isFormSubmitted ? (
              <div className="glass-panel rounded-[24px] p-8 text-center sm:p-10">
                <CircleHelp className="mx-auto h-10 w-10 text-[#7186d4]" />
                <h3 className="mt-4 font-bold text-[#223059]">
                  Chưa có ngành để kiểm chứng
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5a6a8f]">
                  Hoàn thành khảo sát ở bước 1 để hệ thống tạo bộ từ khóa phù
                  hợp.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("survey")}
                  className="secondary-cta mt-5"
                >
                  Đi tới khảo sát
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-[1.18fr_0.82fr]">
                <div className="glass-panel rounded-[24px] p-4 sm:p-5">
                  <div className="mb-4 flex items-start gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#d3ca78]/60 bg-[#f7f3b5]/70 text-[#223059]">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#223059]">
                        Từ khóa “giải ảo”
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#5a6a8f]">
                        Mở Google để tìm góc khuất, phản biện và dữ liệu trái
                        chiều.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      `${formData.targetJob} bão sa thải layoff`,
                      `Mặt trái của nghề ${formData.targetJob}`,
                      `Tại sao tôi bỏ nghề ${formData.targetJob}`,
                      `Áp lực kiệt sức burnout ngành ${formData.targetJob}`,
                      `Thực trạng lương fresher ${formData.targetJob} hiện nay`,
                    ].map((query) => (
                      <a
                        key={query}
                        href={`https://www.google.com/search?q=${encodeURIComponent(
                          query
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="query-card group"
                      >
                        <span className="min-w-0 break-words font-mono text-xs leading-5 text-[#223059] sm:text-sm">
                          {query}
                        </span>
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#42589c]/15 bg-[#d8e7e9]/45 text-[#42589c] transition group-hover:border-[#7186d4] group-hover:bg-[#42589c] group-hover:text-white">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="glass-panel rounded-[24px] p-5">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d8e7e9]/80 text-[#42589c]">
                      <Compass className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#223059]">
                        Nguồn nên kiểm tra
                      </h3>
                      <p className="mt-1 text-xs text-[#5a6a8f]">
                        Ưu tiên trải nghiệm thật + dữ liệu thị trường.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        title: "Cộng đồng ẩn danh",
                        text: "Reddit, Voz, Quora — tìm các thread “bỏ nghề”, “kinh nghiệm xương máu”, “burnout”.",
                      },
                      {
                        title: "Báo cáo tuyển dụng",
                        text: "TopCV, ITviec, VietnamWorks — đối chiếu nhu cầu tuyển dụng, mức lương và độ cạnh tranh.",
                      },
                      {
                        title: "Người đang làm thật",
                        text: "Nhắn 1–2 Junior/Mid trên LinkedIn và hỏi điều họ ước mình biết trước khi vào nghề.",
                      },
                    ].map((item, index) => (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-[#42589c]/12 bg-[#d8e7e9]/25 p-4"
                      >
                        <div className="flex gap-3">
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-xs font-bold text-[#42589c] shadow-xs">
                            {index + 1}
                          </span>
                          <div>
                            <h4 className="text-sm font-semibold text-[#223059]">
                              {item.title}
                            </h4>
                            <p className="mt-1 text-xs leading-5 text-[#5a6a8f]">
                              {item.text}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === "orientation" && (
          <OrientationSection
            isFormSubmitted={isFormSubmitted}
            targetJob={formData.targetJob}
            targetPosition={formData.targetPosition}
            surveyContext={{
              name: formData.name,
              age: formData.age,
              grade: formData.grade,
              decisionStage: formData.decisionStage,
            }}
            result={orientationResult}
            onResultChange={setOrientationResult}
            onGoToSurvey={() => setActiveTab("survey")}
            onResetCareer={handleReset}
          />
        )}
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-28 sm:px-6 md:pb-12">
        <div className="glass-panel rounded-[24px] p-5 sm:p-7 md:rounded-[28px]">
          <div className="grid gap-6 md:grid-cols-2 md:gap-8">
            {/* CONTACT */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#d8e7e9]/80 text-[#42589c]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#223059]">
                    Liên hệ (Contact)
                  </h2>
                  <p className="text-xs text-[#5a6a8f]">
                    Kết nối trực tiếp với đội ngũ thực hiện dự án
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {contactList.map((contact) => (
                  <a
                    key={contact.phone}
                    href={`tel:${contact.phone}`}
                    className="query-card group"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#223059]">
                        {contact.name}
                      </p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#42589c]">
                        SĐT: {contact.phone}
                      </p>
                    </div>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#42589c]/15 bg-[#d8e7e9]/45 text-[#42589c] transition group-hover:border-[#7186d4] group-hover:bg-[#42589c] group-hover:text-white">
                      <Phone className="h-3.5 w-3.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* FEEDBACK */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#d3ca78]/60 bg-gradient-to-br from-[#f7f3b5]/55 to-[#d8e7e9]/35 p-5">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#42589c] shadow-xs">
                    <Star className="h-5 w-5 fill-[#d3ca78] text-[#d3ca78]" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#223059]">
                      Đánh giá &amp; Góp ý
                    </h2>
                    <p className="text-xs text-[#5a6a8f]">
                      Trải nghiệm của bạn rất quan trọng với chúng tôi
                    </p>
                  </div>
                </div>
                <p className="text-sm leading-6 text-[#46567c]">
                  Dành ít phút điền biểu mẫu đánh giá để giúp hệ thống Đào Sâu
                  Ước Mơ hoàn thiện hơn.
                </p>
              </div>

              <a
                href={FEEDBACK_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-button w-full"
              >
                <span>Form đánh giá</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#42589c]/10 pt-4 text-xs text-[#6b7a9e]">
            <span>Đào Sâu Ước Mơ · AI Career Lab</span>
            <span>Hỗ trợ định hướng nghề nghiệp thực tế</span>
          </div>
        </div>
      </footer>

      <nav className="mobile-nav md:hidden" aria-label="Điều hướng chính">
        {tabItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => goToTab(tab.id)}
              className={`mobile-nav-item ${
                active ? "mobile-nav-item-active" : ""
              }`}
              aria-current={active ? "page" : undefined}
            >
              <span className="relative">
                <Icon className="h-5 w-5" />
                {tab.id === "chat" && isFormSubmitted && (
                  <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full border border-white bg-emerald-500" />
                )}
              </span>
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}