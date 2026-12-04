"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  CircleHelp,
  Compass,
  ExternalLink,
  Loader2,
  RotateCcw,
  Sparkles,
  Target,
  ThumbsDown,
  ThumbsUp,
  Waves,
} from "lucide-react";
// import type { OrientationResult } from "@/app/api/orientation/route";
export type IcebergItem = {
  category: string;
  title: string;
  description: string;
  searchQuery: string;
};

export type OrientationResult = {
  score: number;
  strengths: string[];
  weaknesses: string[];
  summary: string;
  icebergItems: IcebergItem[];
};

type OrientationSectionProps = {
  isFormSubmitted: boolean;
  targetJob: string;
  targetPosition: string;
  surveyContext: {
    name: string;
    age: string;
    grade: string;
    decisionStage: string;
  };
  result: OrientationResult | null;
  onResultChange: (result: OrientationResult | null) => void;
  onGoToSurvey: () => void;
  onResetCareer: () => void;
};

const mbtiOptions = [
  "Chưa từng làm / Không nhớ",
  "INTJ",
  "INTP",
  "ENTJ",
  "ENTP",
  "INFJ",
  "INFP",
  "ENFJ",
  "ENFP",
  "ISTJ",
  "ISFJ",
  "ESTJ",
  "ESFJ",
  "ISTP",
  "ISFP",
  "ESTP",
  "ESFP",
];

const environmentOptions = [
  "Môi trường có quy trình rõ ràng, lộ trình thăng tiến minh bạch, ít biến động bất ngờ",
  "Môi trường cạnh tranh cao, đo lường thẳng bằng KPI/doanh số, làm giỏi hưởng lớn",
  "Môi trường sáng tạo tự do, không gò bó khuôn mẫu, chấp nhận thử, sai liên tục",
  "Môi trường học thuật/chuyên môn sâu, đòi hỏi nghiên cứu kỹ lưỡng và độ chính xác tuyệt đối",
  "Môi trường linh hoạt, di chuyển nhiều, liên tục tiếp xúc tình huống và con người mới",
];

const skillCriteria = [
  "Phân tích dữ liệu, thống kê, tư duy với con số",
  "Tư duy logic, hệ thống hóa vấn đề phức tạp, tư duy kỹ thuật/công nghệ",
  "Ngôn ngữ, viết lách, diễn đạt và thuyết trình trước đám đông",
  "Tư duy sáng tạo, thẩm mỹ, hình ảnh và kể chuyện",
  "Giao tiếp, lắng nghe, thấu hiểu tâm lý và thuyết phục người khác",
  "Tổ chức, quản lý thời gian, điều phối con người và lập kế hoạch",
  "Khả năng thực hành, thao tác kỹ thuật/thủ công chính xác, xử lý sự cố hiện trường",
  "Ngoại ngữ và khả năng đọc hiểu tài liệu chuyên ngành quốc tế",
];

const learningReactionOptions = [
  "Dễ bối rối và cần có người hướng dẫn chi tiết từng bước mới bắt đầu làm được",
  "Có thể tự làm nếu có tài liệu mẫu rõ ràng để bắt chước và điều chỉnh theo",
  "Chủ động tra cứu nhiều nguồn, thử sai vài lần để tự tìm ra cách giải quyết",
  "Rất hào hứng với các bài toán chưa có lời giải sẵn, có khả năng tự xây hệ thống học và đào sâu đến tận gốc",
];

const earlyGrindOptions = [
  "Rất nhanh chán và dễ bỏ ngang nếu làm một thời gian ngắn mà không thấy kết quả hoặc mất hứng thú",
  "Hay bị tụt cảm xúc giữa chừng, chỉ tiếp tục được nếu có người thúc đẩy hoặc có phần thưởng ngắn hạn",
  "Có thể bền bỉ bám trụ nếu hiểu rõ mục tiêu dài hạn, dù đôi lúc vẫn cần nghỉ xả hơi để nạp lại tinh thần",
  "Rất lì đòn và kiên trì: một khi đã xác định đúng hướng, có thể âm thầm rèn luyện kỹ năng nền tảng trong thời gian dài mà không cần lời khen",
];

const criticismOptions = [
  "Dễ tự ti, suy nghĩ nhiều, có xu hướng thu mình lại hoặc muốn đổi sang hướng khác an toàn hơn",
  "Bị sốc và chùn bước trong thời gian đầu, mất khá lâu mới lấy lại bình tĩnh để làm tiếp",
  "Có áp lực và buồn trong ngắn hạn, nhưng nhanh chóng tách cảm xúc ra để phân tích lỗi sai và sửa lại",
  "Càng gặp đối thủ mạnh hoặc lời phê bình gay gắt càng có động lực chứng minh bản thân và bật lại mạnh hơn",
];

const coreMotivationOptions = [
  "Thu nhập cao và khả năng đạt tự do tài chính sớm",
  "Sự ổn định, ít rủi ro thất nghiệp, cân bằng cuộc sống – công việc",
  "Được làm điều mình yêu thích, tự do thể hiện cá tính và sự sáng tạo",
  "Địa vị xã hội, danh tiếng và sự công nhận từ người xung quanh",
  "Tạo ra giá trị thiết thực, giúp ích trực tiếp cho con người và xã hội",
  "Cảm giác được thử thách trí tuệ, liên tục chinh phục vấn đề khó và nâng cấp bản thân",
];

const SAFE_TRADEOFF_OPTION =
  "Mình không muốn đánh đổi quá nhiều sự ổn định và thời gian cá nhân; mình ưu tiên con đường an toàn, vừa sức hơn";

const tradeOffOptions = [
  "Thu nhập khởi điểm thấp hoặc bấp bênh để đổi lấy kinh nghiệm và tay nghề",
  "Thời gian đào tạo dài (học đại học nặng, học thêm chứng chỉ/bằng cấp liên tục suốt đời)",
  "Áp lực deadline, làm việc ngoài giờ, ít thời gian rảnh cho bản thân và bạn bè",
  "Mức độ cạnh tranh khốc liệt, tỷ lệ đào thải cao, không có con đường an toàn sẵn",
  "Phải thường xuyên đối mặt với sự từ chối, đánh giá khắt khe từ khách hàng/cấp trên/công chúng",
  SAFE_TRADEOFF_OPTION,
];

const flowActivityOptions = [
  "Tìm quy luật, bóc tách nguyên nhân – kết quả, giải các bài toán hoặc dữ liệu hóc búa",
  "Tạo ra thứ gì đó mới mẻ về mặt hình ảnh, âm thanh, câu chữ hoặc ý tưởng khác biệt",
  "Tự tay lắp ráp, sửa chữa, lập trình, thí nghiệm hoặc vận hành một hệ thống/sản phẩm chạy được thật",
  "Trò chuyện, lắng nghe vấn đề của người khác, kết nối mọi người hoặc hướng dẫn ai đó hiểu ra vấn đề",
  "Lập kế hoạch, thương lượng, thuyết phục, tối ưu cách kiếm tiền hoặc xoay xở nguồn lực để đạt mục tiêu",
  "Sắp xếp mớ thông tin hỗn độn thành cấu trúc gọn gàng, kiểm tra lỗi sai và làm mọi thứ chuẩn xác đến từng chi tiết",
  "Đọc sâu, tra cứu tài liệu, đặt câu hỏi “tại sao” và hệ thống hóa kiến thức về một chủ đề cụ thể",
];

const interestDepthOptions = [
  "Mình rất thích sản phẩm, ánh hào quang hoặc lối sống gắn với ngành (ví dụ: thích chơi game, thích xem phim/thời trang, thích phong thái của người trong ngành), nhưng chưa từng thử tự làm công việc phía sau",
  "Mình thích cảm giác thành công hay câu chuyện truyền cảm hứng từ người đi trước trong ngành, nên muốn thử theo đuổi xem sao",
  "Mình đã từng thử tìm hiểu sâu hoặc làm thử một phần việc nhỏ của ngành thấy khá cuốn, nhưng chưa rõ nếu phải làm nó 8 tiếng mỗi ngày dưới áp lực deadline thì có còn thích không",
  "Mình thực sự thích chính quá trình mày mò, giải quyết vấn đề và làm những phần việc hậu trường của ngành, kể cả khi chúng khô khan, mất thời gian và chưa có ai công nhận",
];

const INITIAL_SKILL_SCORES: Record<string, number> = Object.fromEntries(
  skillCriteria.map((criterion) => [criterion, 3])
);

export default function OrientationSection({
  isFormSubmitted,
  targetJob,
  targetPosition,
  surveyContext,
  result,
  onResultChange,
  onGoToSurvey,
  onResetCareer,
}: OrientationSectionProps) {
  const [mbti, setMbti] = useState(mbtiOptions[0]);
  const [environments, setEnvironments] = useState<string[]>([]);
  const [skillScores, setSkillScores] =
    useState<Record<string, number>>(INITIAL_SKILL_SCORES);
  const [learningReaction, setLearningReaction] = useState("");
  const [earlyGrindReaction, setEarlyGrindReaction] = useState("");
  const [criticismReaction, setCriticismReaction] = useState("");
  const [operationScores, setOperationScores] = useState({
    discipline: 3,
    stamina: 3,
    emotionControl: 3,
  });
  const [coreMotivations, setCoreMotivations] = useState<string[]>([]);
  const [tradeOffs, setTradeOffs] = useState<string[]>([]);
  const [flowActivities, setFlowActivities] = useState<string[]>([]);
  const [interestDepth, setInterestDepth] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const careerDisplay = targetPosition.trim()
    ? `${targetPosition} · ${targetJob}`
    : targetJob;

  const toggleLimitedSelection = (
    list: string[],
    setList: (next: string[]) => void,
    option: string,
    max: number
  ) => {
    if (list.includes(option)) {
      setList(list.filter((item) => item !== option));
      return;
    }
    if (list.length >= max) {
      return;
    }
    setList([...list, option]);
  };

  const toggleTradeOff = (option: string) => {
    if (option === SAFE_TRADEOFF_OPTION) {
      setTradeOffs((prev) =>
        prev.includes(SAFE_TRADEOFF_OPTION) ? [] : [SAFE_TRADEOFF_OPTION]
      );
      return;
    }

    setTradeOffs((prev) => {
      const withoutSafe = prev.filter((item) => item !== SAFE_TRADEOFF_OPTION);
      return withoutSafe.includes(option)
        ? withoutSafe.filter((item) => item !== option)
        : [...withoutSafe, option];
    });
  };

  const handleAnalyze = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (environments.length === 0) {
      alert("Vui lòng chọn ít nhất 1 kiểu môi trường làm việc ở Câu 2!");
      return;
    }
    if (!learningReaction) {
      alert("Vui lòng chọn câu trả lời cho Câu 4!");
      return;
    }
    if (!earlyGrindReaction) {
      alert("Vui lòng chọn câu trả lời cho Câu 5!");
      return;
    }
    if (!criticismReaction) {
      alert("Vui lòng chọn câu trả lời cho Câu 6!");
      return;
    }
    if (coreMotivations.length === 0) {
      alert("Vui lòng chọn ít nhất 1 động lực cốt lõi ở Câu 8!");
      return;
    }
    if (tradeOffs.length === 0) {
      alert("Vui lòng chọn ít nhất 1 phương án ở Câu 9!");
      return;
    }
    if (flowActivities.length === 0) {
      alert("Vui lòng chọn ít nhất 1 hoạt động ở Câu 10!");
      return;
    }
    if (!interestDepth) {
      alert("Vui lòng chọn câu trả lời cho Câu 11!");
      return;
    }

    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/orientation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetJob,
          targetPosition,
          surveyContext,
          answers: {
            mbti,
            environments,
            skillScores,
            learningReaction,
            earlyGrindReaction,
            criticismReaction,
            operationScores,
            coreMotivations,
            tradeOffs,
            flowActivities,
            interestDepth,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(
          data?.message || "Không thể phân tích lúc này. Vui lòng thử lại."
        );
        return;
      }

      onResultChange(data as OrientationResult);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMessage(
        "Mất kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!isFormSubmitted) {
    return (
      <section className="glass-panel rounded-[28px] p-8 text-center sm:p-12">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-[#7186d4]/30 bg-[#d8e7e9]/60 text-[#42589c]">
          <CircleHelp className="h-7 w-7"/>
        </div>
        <h2 className="mt-5 text-xl font-bold text-[#223059]">
          Chưa có dữ liệu khảo sát
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5a6a8f]">
          Hoàn thành Bước 1 (Hỏi đáp &amp; Khảo sát) trước để hệ thống tự động
          nhận diện ngành nghề và tiến hành đánh giá mức độ phù hợp.
        </p>
        <button
          type="button"
          onClick={onGoToSurvey}
          className="secondary-cta mt-6"
        >
          Về bước khảo sát
          <ArrowRight className="h-4 w-4"/>
        </button>
      </section>
    );
  }

  // =========================================================
  // MÀN HÌNH KẾT QUẢ (PHẦN 2 -> PHẦN 5)
  // =========================================================
  if (result) {
    const isHighMatch = result.score >= 7;
    const scorePercent = Math.min(100, Math.max(10, result.score * 10));
    const circleRadius = 54;
    const circleCircumference = 2 * Math.PI * circleRadius;
    const circleOffset =
      circleCircumference - (scorePercent / 100) * circleCircumference;

    const feedbackMessage = isHighMatch
      ? "Thật may mắn vì bạn đã tìm thấy một ngành nghề có độ tương thích cao với bản thân. Hình ảnh thành công của người khác có thể là nguồn cảm hứng và là một kênh thông tin để bạn tham khảo, nhưng nó không quyết định tất cả hay trở thành thước đo bắt buộc cho bạn. Nếu đã chọn con đường này, hãy bước đi dựa trên chính năng lực và đam mê của mình, thay vì tự tạo áp lực rằng bản thân phải giống với hình mẫu thành công của bất kỳ ai."
      : "Hình ảnh thành công của những người đi trước là một kênh thông tin đáng để tham khảo, nhưng nó không quyết định tất cả. Việc họ chạm tới thành công đôi khi bắt nguồn từ sự phù hợp sẵn có với đặc thù ngành nghề, chứ không đồng nghĩa rằng đây là con đường dễ dàng hay an toàn cho bất kỳ ai. Quyết định nghề nghiệp cuối cùng vẫn cần đặt trên năng lực và thế mạnh của chính bạn. Ở thời điểm hiện tại, nghề này có thể vẫn chưa phải là lựa chọn đáng ưu tiên nhất.";

    const icebergIntro = isHighMatch
      ? "Dù vậy, đừng quên rằng ngành nghề nào cũng có tảng băng chìm, hãy tìm hiểu để chắc chắn hơn về lựa chọn của mình nhé."
      : "Nếu bạn vẫn muốn kiên trì với con đường này, hãy chắc chắn bạn hiểu rõ những phần chìm của tảng băng, hãy thử tìm hiểu nhé.";

    return (
      <section className="space-y-6">
        {/* PHẦN 2: KẾT QUẢ PHÂN TÍCH TƯƠNG THÍCH */}
        <div className="glass-panel overflow-hidden rounded-[28px]">
          <div className="border-b border-[#42589c]/10 bg-gradient-to-r from-[#d8e7e9]/45 via-white to-[#f7f3b5]/40 px-5 py-5 sm:px-7 sm:py-6 lg:px-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#7186d4]/35 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#42589c]">
                  <Award className="h-3.5 w-3.5"/>
                  Kết quả phân tích tương thích
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#223059] sm:text-[28px]">
                  Mức độ phù hợp với {careerDisplay}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onResultChange(null)}
                  className="secondary-cta"
                >
                  <RotateCcw className="h-3.5 w-3.5"/>
                  Làm lại bài test
                </button>
                <button
                  type="button"
                  onClick={onResetCareer}
                  className="ghost-button"
                  title="Đổi ngành nghề ở Bước 1"
                >
                  Đổi ngành
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-7 lg:p-8">
            {/* ĐIỂM SỐ + ĐÁNH GIÁ CHUNG */}
            <div className="grid items-center gap-6 rounded-2xl border border-[#42589c]/12 bg-[#f8fbfc] p-5 sm:grid-cols-[160px_1fr] sm:p-6">
              <div className="mx-auto flex flex-col items-center">
                <div className="relative grid h-36 w-36 place-items-center">
                  <svg
                    className="h-36 w-36 -rotate-90"
                    viewBox="0 0 128 128"
                    aria-hidden="true"
                  >
                    <circle
                      cx="64"
                      cy="64"
                      r={circleRadius}
                      fill="none"
                      stroke="#d8e7e9"
                      strokeWidth="10"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={circleRadius}
                      fill="none"
                      stroke={isHighMatch ? "#42589c" : "#d3ca78"}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circleCircumference}
                      strokeDashoffset={circleOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-[#223059]">
                      {result.score}
                      <span className="text-base font-bold text-[#6b7a9e]">
                        /10
                      </span>
                    </span>
                    <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5a6a8f]">
                      {isHighMatch ? "Tương thích cao" : "Cần cân nhắc"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#5a6a8f]">
                  <span>Đánh giá chung</span>
                  <span>{scorePercent}% tương thích</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#d8e7e9]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${scorePercent}%`,
                      background: isHighMatch
                        ? "linear-gradient(90deg, #7186d4, #42589c)"
                        : "linear-gradient(90deg, #f7f3b5, #d3ca78)",
                    }}
                  />
                </div>
                <p className="pt-1 text-sm leading-6 text-[#223059] sm:text-[15px]">
                  {result.summary}
                </p>
              </div>
            </div>

            {/* ƯU ĐIỂM & NHƯỢC ĐIỂM */}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-[#7186d4]/25 bg-[#d8e7e9]/25 p-5">
                <div className="mb-3.5 flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#42589c] text-white">
                    <ThumbsUp className="h-4.5 w-4.5"/>
                  </span>
                  <div>
                    <h3 className="font-bold text-[#223059]">Ưu điểm</h3>
                    <p className="text-xs text-[#5a6a8f]">
                      Năng lực &amp; sở thích đang hỗ trợ tốt cho nghề
                    </p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm leading-6 text-[#223059]">
                  {result.strengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#42589c]"/>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#d3ca78]/65 bg-[#f7f3b5]/35 p-5">
                <div className="mb-3.5 flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#d3ca78] text-[#223059]">
                    <ThumbsDown className="h-4.5 w-4.5"/>
                  </span>
                  <div>
                    <h3 className="font-bold text-[#223059]">Nhược điểm</h3>
                    <p className="text-xs text-[#5a6a8f]">
                      Điểm thiếu hụt hoặc dễ gây cản trở khi theo nghề
                    </p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm leading-6 text-[#223059]">
                  {result.weaknesses.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-[#8a7c24]"/>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* PHẦN 3: THÔNG ĐIỆP PHẢN HỒI THEO NGƯỠNG ĐIỂM (HARDCODE) */}
            <div
              className={`rounded-2xl border p-5 sm:p-6 ${
                isHighMatch
                  ? "border-[#7186d4]/35 bg-gradient-to-r from-[#d8e7e9]/45 to-white"
                  : "border-[#d3ca78]/70 bg-gradient-to-r from-[#f7f3b5]/55 to-white"
              }`}
            >
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#42589c]">
                Góc nhìn phản hồi dành cho bạn
              </p>
              <p className="text-sm leading-7 text-[#223059] sm:text-[15px]">
                “{feedbackMessage}”
              </p>
            </div>
          </div>
        </div>

        {/* PHẦN 4: KHU VỰC TẢNG BĂNG CHÌM (LUÔN HIỂN THỊ VỚI MỌI MỨC ĐIỂM) */}
        <div className="glass-panel overflow-hidden rounded-[28px]">
          <div className="bg-gradient-to-b from-[#d8e7e9]/55 via-[#e9f2f4]/60 to-[#d8e7e9]/35 px-5 pb-6 pt-6 sm:px-7 lg:px-8">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#42589c]/20 bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#42589c]">
              <Waves className="h-3.5 w-3.5"/>
              Tảng băng chìm của nghề {targetJob}
            </div>
            <h3 className="text-balance text-xl font-bold text-[#223059] sm:text-2xl">
              {icebergIntro}
            </h3>

            {/* ĐỒ HỌA TẢNG BĂNG CHÌM */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#42589c]/15 bg-white/75 shadow-sm">
              {/* PHẦN NỔI */}
              <div className="relative bg-gradient-to-b from-[#f7f3b5]/35 via-white to-[#d8e7e9]/50 px-5 pb-4 pt-6 text-center">
                <span className="inline-block rounded-full border border-[#d3ca78]/65 bg-[#f7f3b5]/75 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#223059]">
                  Phần nổi · Ánh hào quang dễ thấy
                </span>
                <p className="mx-auto mt-2 max-w-xl text-xs leading-5 text-[#5a6a8f] sm:text-sm">
                  Câu chuyện thành công trên mạng xã hội, mức thu nhập của top đầu,
                  hình ảnh lý tưởng và sự công nhận từ bên ngoài.
                </p>

                <div className="mx-auto mt-4 flex justify-center">
                  <svg
                    viewBox="0 0 360 110"
                    className="h-24 w-full max-w-[340px]"
                    aria-hidden="true"
                  >
                    <polygon
                      points="180,8 238,54 252,108 106,108 124,58"
                      fill="#ffffff"
                      stroke="#7186d4"
                      strokeWidth="2"
                    />
                    <polygon
                      points="180,8 238,54 252,108 184,108 192,52"
                      fill="#d8e7e9"
                      opacity="0.7"
                    />
                    <path
                      d="M 0 104 Q 45 96 90 104 T 180 104 T 270 104 T 360 104"
                      fill="none"
                      stroke="#42589c"
                      strokeWidth="3"
                    />
                  </svg>
                </div>
              </div>

              {/* MẶT NƯỚC & PHẦN CHÌM */}
              <div className="relative bg-gradient-to-b from-[#42589c] via-[#2f427a] to-[#223059] px-5 pb-6 pt-5 text-white sm:px-6 sm:pb-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#f7f3b5]/35 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#f7f3b5]">
                    <AlertTriangle className="h-3.5 w-3.5"/>
                    Phần chìm · Những mặt khuất cần kiểm chứng
                  </span>
                  <span className="text-xs text-[#d8e7e9]">
                    Bấm vào từng thẻ để mở bài viết thực tế trên Google
                  </span>
                </div>

                {/* DANH SÁCH THẺ KHÍA CẠNH THỰC TẾ (TỐI ĐA 5 THẺ) */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.icebergItems.map((item, idx) => (
                    <a
                      key={`${item.title}-${idx}`}
                      href={`[https://www.google.com/search?q=$](https://www.google.com/search?q=$){encodeURIComponent(
                        item.searchQuery
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#f7f3b5]/60 hover:bg-white/15"
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="rounded-md bg-[#f7f3b5]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f7f3b5]">
                            {item.category}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#d8e7e9] transition group-hover:text-[#f7f3b5]"/>
                        </div>
                        <h4 className="text-sm font-bold text-white sm:text-[15px]">
                          {item.title}
                        </h4>
                        <p className="mt-1.5 text-xs leading-5 text-[#d8e7e9]/90">
                          {item.description}
                        </p>
                      </div>
                      <p className="truncate border-t border-white/10 pt-2 font-mono text-[11px] text-[#f7f3b5]/90">
                        Tìm kiếm: {item.searchQuery}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PHẦN 5: THÔNG ĐIỆP KẾT THÚC (HARDCODE CỐ ĐỊNH) */}
        <div className="rounded-[24px] border border-[#d3ca78]/75 bg-gradient-to-r from-[#f7f3b5]/75 via-[#fbf9dc] to-[#d8e7e9]/70 p-6 text-center shadow-sm sm:p-8">
          <Sparkles className="mx-auto mb-3 h-6 w-6 text-[#42589c]"/>
          <p className="mx-auto max-w-2xl text-base font-semibold leading-7 text-[#223059] sm:text-lg">
            “Bạn có quyền được biết, được lựa chọn và được sống đúng cuộc sống
            bạn đã mường tượng thay vì lạc lối trong sự mông lung và lầm tưởng.
            Chúc bạn luôn nắm vững được tương lai của chính mình.”
          </p>
        </div>
      </section>
    );
  }

  // =========================================================
  // PHẦN 1: FORM KHẢO SÁT SỞ THÍCH & NĂNG LỰC (11 CÂU - 5 CỤM)
  // =========================================================
  return (
    <section className="glass-panel overflow-hidden rounded-[28px]">
      <div className="border-b border-[#42589c]/10 bg-gradient-to-r from-[#d8e7e9]/40 via-white to-[#f7f3b5]/35 px-5 py-5 sm:px-7 sm:py-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7186d4]/30 bg-[#d8e7e9]/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#42589c]">
              <Compass className="h-3.5 w-3.5"/>
              Định hướng · Đánh giá độ tương thích
            </div>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-[#223059] sm:text-[28px]">
              Kiểm tra mức độ phù hợp thực tế với ngành bạn chọn.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5a6a8f] sm:text-[15px]">
              Trả lời trung thực 11 câu hỏi về năng lực, nội lực, động lực và
              ngưỡng đánh đổi. AI sẽ chấm điểm công tâm (1–10) và chỉ ra cả ưu
              điểm, nhược điểm lẫn phần chìm của ngành.
            </p>
          </div>
        </div>

        {/* NGÀNH TỰ ĐIỀN SẴN TỪ BƯỚC 1 */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7186d4]/30 bg-white/85 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#d8e7e9]/80 text-[#42589c]">
              <Target className="h-4.5 w-4.5"/>
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b7a9e]">
                Ngành/nghề đang kiểm tra độ phù hợp
              </p>
              <p className="truncate text-sm font-bold text-[#223059] sm:text-base">
                {careerDisplay}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetCareer}
            className="ghost-button shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5"/>
            Đổi ngành ở Bước 1
          </button>
        </div>
      </div>

      <form
        onSubmit={handleAnalyze}
        className="space-y-8 px-5 py-6 sm:px-7 sm:py-7 lg:px-8 lg:py-8"
      >
        {/* CỤM 1 */}
        <div className="space-y-5">
          <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
              01
            </span>
            <div>
              <h3 className="font-bold text-[#223059]">
                Tính cách &amp; Xu hướng vận hành bản thân
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                Xác định nhóm tính cách và môi trường giúp bạn phát huy tốt nhất.
              </p>
            </div>
          </div>

          <fieldset className="space-y-3">
            <label htmlFor="mbti" className="field-label">
              <span className="field-number">1</span>
              MBTI của bạn là gì?
              <span className="text-xs font-normal text-[#6b7a9e]">
                (Tùy chọn)
              </span>
            </label>
            <div className="select-wrap">
              <select
                id="mbti"
                value={mbti}
                onChange={(e) => setMbti(e.target.value)}
                className="form-control appearance-none pr-11"
              >
                {mbtiOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <legend className="field-label">
                <span className="field-number">2</span>
                Kiểu môi trường làm việc khiến bạn phát huy tốt nhất
                <span className="text-rose-500">*</span>
              </legend>
              <span className="text-xs font-semibold text-[#42589c]">
                Chọn tối đa 2 ({environments.length}/2)
              </span>
            </div>
            <div className="grid gap-2.5">
              {environmentOptions.map((option) => {
                const selected = environments.includes(option);
                const disabled = !selected && environments.length >= 2;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      toggleLimitedSelection(
                        environments,
                        setEnvironments,
                        option,
                        2
                      )
                    }
                    className={`motivation-card ${
                      selected ? "motivation-card-active" : ""
                    } ${disabled ? "opacity-50" : ""}`}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* CỤM 2 */}
        <div className="space-y-5">
          <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
              02
            </span>
            <div>
              <h3 className="font-bold text-[#223059]">
                Năng lực cốt lõi &amp; Khả năng thực chiến
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                Đánh giá chân thực năng lực hiện tại (thang 1–5) và cách bạn đối
                mặt với bài toán mới.
              </p>
            </div>
          </div>

          <fieldset className="space-y-4">
            <legend className="field-label">
              <span className="field-number">3</span>
              Bản đồ năng lực chuyên môn (Chấm thang điểm 1–5)
            </legend>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {skillCriteria.map((criterion) => {
                const value = skillScores[criterion] ?? 3;
                return (
                  <div
                    key={criterion}
                    className="rounded-2xl border border-[#42589c]/12 bg-[#d8e7e9]/20 p-4"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <span className="text-xs font-semibold leading-5 text-[#223059] sm:text-sm">
                        {criterion}
                      </span>
                      <div className="confidence-badge shrink-0">
                        {value}
                        <span>/5</span>
                      </div>
                    </div>
                    <input
                      aria-label={criterion}
                      type="range"
                      min="1"
                      max="5"
                      value={value}
                      onChange={(e) =>
                        setSkillScores((prev) => ({
                          ...prev,
                          [criterion]: Number.parseInt(e.target.value, 10),
                        }))
                      }
                      className="confidence-range"
                    />
                    <div className="mt-1.5 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-[#6b7a9e]">
                      <span>1 · Rất yếu</span>
                      <span>5 · Rất mạnh</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="field-label">
              <span className="field-number">4</span>
              Khi phải học một kỹ năng hoàn toàn mới hoặc làm một bài tập/dự án
              không có khuôn mẫu sẵn, bạn thường phản ứng thế nào?
              <span className="text-rose-500">*</span>
            </legend>
            <div className="grid gap-2.5">
              {learningReactionOptions.map((option) => {
                const selected = learningReaction === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setLearningReaction(option)}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* CỤM 3 */}
        <div className="space-y-5">
          <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
              03
            </span>
            <div>
              <h3 className="font-bold text-[#223059]">
                Nội lực &amp; Sức chiến đấu
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                Đo độ bền bỉ, sức chịu áp lực và chỉ số vận hành cá nhân.
              </p>
            </div>
          </div>

          <fieldset className="space-y-3">
            <legend className="field-label">
              <span className="field-number">5</span>
              Trong thực tế, hầu hết các ngành nghề đều có 6 tháng đến 2 năm đầu
              làm những việc lặp đi lặp lại, ít hào quang và chưa thấy kết quả rõ
              rệt. Trong tình huống đó, bản thân bạn thường thuộc kiểu nào?
              <span className="text-rose-500">*</span>
            </legend>
            <div className="grid gap-2.5">
              {earlyGrindOptions.map((option) => {
                const selected = earlyGrindReaction === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setEarlyGrindReaction(option)}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="field-label">
              <span className="field-number">6</span>
              Khi bạn bị chê bai thẳng thắn, thất bại liên tiếp, hoặc rơi vào
              môi trường mà xung quanh toàn người giỏi hơn mình, tâm lý và hành
              động thật của bạn thường là gì?
              <span className="text-rose-500">*</span>
            </legend>
            <div className="grid gap-2.5">
              {criticismOptions.map((option) => {
                const selected = criticismReaction === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setCriticismReaction(option)}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="field-label">
              <span className="field-number">7</span>
              Đánh giá chỉ số vận hành cá nhân của bạn hiện tại (Thang 1–5)
            </legend>

            <div className="space-y-3.5">
              {[
                {
                  key: "discipline" as const,
                  label: "Tự kỷ luật khi không ai giám sát",
                  minText: "1 = hay trì hoãn sát nút",
                  maxText: "5 = tự đặt lịch và hoàn thành đều đặn",
                },
                {
                  key: "stamina" as const,
                  label: "Sức chịu đựng cường độ cao",
                  minText: "1 = dễ kiệt sức nếu làm việc kéo dài",
                  maxText: "5 = chịu được giai đoạn cao điểm áp lực lớn",
                },
                {
                  key: "emotionControl" as const,
                  label: "Kiểm soát cảm xúc khi gặp sự cố",
                  minText: "1 = dễ hoảng loạn hoặc nóng nảy",
                  maxText: "5 = giữ được đầu lạnh để xử lý việc trước",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="rounded-2xl border border-[#42589c]/12 bg-[#d8e7e9]/20 p-4 sm:p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#223059]">
                      {item.label}
                    </span>
                    <div className="confidence-badge shrink-0">
                      {operationScores[item.key]}
                      <span>/5</span>
                    </div>
                  </div>
                  <input
                    aria-label={item.label}
                    type="range"
                    min="1"
                    max="5"
                    value={operationScores[item.key]}
                    onChange={(e) =>
                      setOperationScores((prev) => ({
                        ...prev,
                        [item.key]: Number.parseInt(e.target.value, 10),
                      }))
                    }
                    className="confidence-range"
                  />
                  <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] font-medium text-[#5a6a8f]">
                    <span>{item.minText}</span>
                    <span className="text-right">{item.maxText}</span>
                  </div>
                </div>
              ))}
            </div>
          </fieldset>
        </div>

        {/* CỤM 4 */}
        <div className="space-y-5">
          <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
              04
            </span>
            <div>
              <h3 className="font-bold text-[#223059]">
                Động lực cốt lõi &amp; Ngưỡng đánh đổi
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                Điều giữ bạn ở lại lâu dài và cái giá bạn sẵn sàng trả trong 3–5
                năm đầu.
              </p>
            </div>
          </div>

          <fieldset className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <legend className="field-label">
                <span className="field-number">8</span>
                Nếu bỏ qua áp lực từ gia đình hay mạng xã hội, 2 điều gì thực sự
                quan trọng nhất khiến bạn muốn gắn bó lâu dài với một công việc?
                <span className="text-rose-500">*</span>
              </legend>
              <span className="text-xs font-semibold text-[#42589c]">
                Chọn tối đa 2 ({coreMotivations.length}/2)
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {coreMotivationOptions.map((option) => {
                const selected = coreMotivations.includes(option);
                const disabled = !selected && coreMotivations.length >= 2;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      toggleLimitedSelection(
                        coreMotivations,
                        setCoreMotivations,
                        option,
                        2
                      )
                    }
                    className={`motivation-card ${
                      selected ? "motivation-card-active" : ""
                    } ${disabled ? "opacity-50" : ""}`}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <legend className="field-label">
                <span className="field-number">9</span>
                Mỗi ngành nghề đều đi kèm một cái giá nhất định. Để theo đuổi
                nghề này trong 3–5 năm đầu, bạn sẵn sàng đánh đổi những điều nào
                sau đây?
                <span className="text-rose-500">*</span>
              </legend>
              <span className="text-xs text-[#6b7a9e]">Có thể chọn nhiều</span>
            </div>
            <div className="grid gap-2.5">
              {tradeOffOptions.map((option) => {
                const selected = tradeOffs.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggleTradeOff(option)}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* CỤM 5 */}
        <div className="space-y-5">
          <div className="flex items-start gap-3 border-b border-[#42589c]/10 pb-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#d8e7e9] text-xs font-bold text-[#223059]">
              05
            </span>
            <div>
              <h3 className="font-bold text-[#223059]">
                Đam mê &amp; Sở thích thực chất
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#6b7a9e]">
                Phân biệt giữa việc thích sản phẩm/hào quang với việc thích làm
                hậu trường của nghề.
              </p>
            </div>
          </div>

          <fieldset className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <legend className="field-label">
                <span className="field-number">10</span>
                Khi không bị điểm số hay ai thúc ép, những kiểu hoạt động nào
                sau đây dễ khiến bạn mải mê làm đến quên thời gian nhất?
                <span className="text-rose-500">*</span>
              </legend>
              <span className="text-xs font-semibold text-[#42589c]">
                Chọn tối đa 3 ({flowActivities.length}/3)
              </span>
            </div>
            <div className="grid gap-2.5">
              {flowActivityOptions.map((option) => {
                const selected = flowActivities.includes(option);
                const disabled = !selected && flowActivities.length >= 3;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      toggleLimitedSelection(
                        flowActivities,
                        setFlowActivities,
                        option,
                        3
                      )
                    }
                    className={`motivation-card ${
                      selected ? "motivation-card-active" : ""
                    } ${disabled ? "opacity-50" : ""}`}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="field-label">
              <span className="field-number">11</span>
              Khi bạn thấy thích hoặc hứng thú với ngành/nghề này, cảm giác đó
              thực chất gần với mô tả nào nhất?
              <span className="text-rose-500">*</span>
            </legend>
            <div className="grid gap-2.5">
              {interestDepthOptions.map((option) => {
                const selected = interestDepth === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setInterestDepth(option)}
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
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {errorMessage && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"/>
            <span>{errorMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isAnalyzing}
          className="primary-cta group disabled:opacity-60"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
            {isAnalyzing ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin text-[#f7f3b5]"/>
            ) : (
              <Sparkles className="h-4.5 w-4.5 text-[#f7f3b5]"/>
            )}
          </span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block font-bold">
              {isAnalyzing
                ? "Đang chấm điểm & phân tích độ phù hợp..."
                : "Phân tích mức độ phù hợp"}
            </span>
            <span className="mt-0.5 block text-xs font-medium text-[#d8e7e9]">
              AI chấm theo 5 nhóm tỷ trọng &amp; sinh Tảng băng chìm theo ngành{" "}
              {targetJob}
            </span>
          </span>
          {!isAnalyzing && (
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1"/>
          )}
        </button>
      </form>
    </section>
  );
}