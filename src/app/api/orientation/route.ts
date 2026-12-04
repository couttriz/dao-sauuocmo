import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { generateText, jsonSchema, Output } from "ai";

const MAX_REQUEST_BYTES = 128 * 1024;
const IP_RATE_LIMIT = 40;
const IP_RATE_WINDOW = "10 m";
const MAX_OUTPUT_TOKENS = 8_192;

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

function createRedisClient() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (!url || !token) return null;
  return new Redis({ url, token });
}

const redis = createRedisClient();

const ipRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(IP_RATE_LIMIT, IP_RATE_WINDOW),
      prefix: "dao-sau-uoc-mo:orientation:ip",
      analytics: false,
    })
  : null;

export type OrientationPayload = {
  targetJob?: string;
  targetPosition?: string;
  surveyContext?: {
    name?: string;
    age?: string;
    grade?: string;
    decisionStage?: string;
  };
  answers?: {
    mbti?: string;
    environments?: string[];
    skillScores?: Record<string, number>;
    learningReaction?: string;
    earlyGrindReaction?: string;
    criticismReaction?: string;
    operationScores?: {
      discipline?: number;
      stamina?: number;
      emotionControl?: number;
    };
    coreMotivations?: string[];
    tradeOffs?: string[];
    flowActivities?: string[];
    interestDepth?: string;
  };
};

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

const orientationSchema = jsonSchema<OrientationResult>({
  type: "object",
  properties: {
    score: {
      type: "integer",
      description: "Điểm mức độ phù hợp từ 1 đến 10",
    },
    strengths: {
      type: "array",
      items: { type: "string" },
      description: "Danh sách 3-4 ưu điểm cụ thể",
    },
    weaknesses: {
      type: "array",
      items: { type: "string" },
      description: "Danh sách 3-4 nhược điểm hoặc rủi ro cụ thể",
    },
    summary: {
      type: "string",
      description: "Đánh giá chung ngắn gọn 2-4 câu",
    },
    icebergItems: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          searchQuery: { type: "string" },
        },
        required: ["category", "title", "description", "searchQuery"],
      },
      description: "Từ 4 đến 5 khía cạnh thực tế (phần chìm) đặc thù theo ngành",
    },
  },
  required: ["score", "strengths", "weaknesses", "summary", "icebergItems"],
});

function getClientIp(req: Request) {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("cf-connecting-ip") ||
    "unknown"
  );
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: HeadersInit
) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function safeText(value: unknown, fallback = "Chưa cung cấp") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 600) : fallback;
}

function safeList(value: unknown, fallback = "Chưa chọn") {
  if (!Array.isArray(value)) return fallback;
  const items = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 10);
  return items.length > 0 ? items.join("; ") : fallback;
}

function clampScore(value: unknown, min: number, max: number, fallback: number) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function normalizeResult(
  raw: Record<string, unknown>,
  careerName: string
): OrientationResult {
  const score = clampScore(raw.score, 1, 10, 5);

  const strengths = Array.isArray(raw.strengths)
    ? raw.strengths
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const weaknesses = Array.isArray(raw.weaknesses)
    ? raw.weaknesses
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const summary =
    typeof raw.summary === "string" && raw.summary.trim()
      ? raw.summary.trim()
      : "Kết quả được tổng hợp dựa trên mức độ tương thích giữa năng lực, nội lực, động lực và yêu cầu thực tế của ngành.";

  const rawIceberg = Array.isArray(raw.icebergItems) ? raw.icebergItems : [];
  const icebergItems: IcebergItem[] = rawIceberg
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object"
    )
    .map((item) => {
      const title = safeText(item.title, "").slice(0, 120);
      const description = safeText(item.description, "").slice(0, 260);
      const category = safeText(item.category, "Góc khuất thực tế").slice(0, 60);
      const searchQuery = safeText(
        item.searchQuery,
        `${careerName} ${title}`
      ).slice(0, 140);

      return { category, title, description, searchQuery };
    })
    .filter((item) => item.title && item.description)
    .slice(0, 5);

  if (icebergItems.length === 0) {
    icebergItems.push(
      {
        category: "Tài chính & Thu nhập",
        title: `Thu nhập thực tế giai đoạn mới vào nghề ${careerName}`,
        description:
          "Đối chiếu mức lương khởi điểm và chi phí cơ hội trong 1–2 năm đầu thay vì chỉ nhìn mức thu nhập của nhóm dẫn đầu.",
        searchQuery: `thực trạng lương fresher ${careerName} hiện nay`,
      },
      {
        category: "Đào thải & Cạnh tranh",
        title: `Độ bão hòa và tỷ lệ cạnh tranh ngành ${careerName}`,
        description:
          "Tìm hiểu số lượng ứng viên đầu vào so với nhu cầu tuyển dụng thực tế của doanh nghiệp.",
        searchQuery: `tỷ lệ cạnh tranh bão hòa sa thải ngành ${careerName}`,
      },
      {
        category: "Môi trường & Áp lực",
        title: `Mặt trái và lý do nhiều người rời bỏ nghề ${careerName}`,
        description:
          "Đọc trải nghiệm thật từ những người đã làm việc nhiều năm hoặc từng chuyển ngành để nhận diện áp lực đặc thù.",
        searchQuery: `tại sao tôi bỏ nghề ${careerName} mặt trái`,
      }
    );
  }

  return {
    score,
    strengths:
      strengths.length > 0
        ? strengths
        : [
            "Bạn đã chủ động đánh giá lại năng lực và động lực trước khi ra quyết định.",
          ],
    weaknesses:
      weaknesses.length > 0
        ? weaknesses
        : [
            "Cần kiểm chứng thêm bằng trải nghiệm thực tế để đánh giá chính xác mức độ chịu áp lực của ngành.",
          ],
    summary,
    icebergItems,
  };
}

export async function POST(req: Request) {
  try {
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
      return jsonResponse(
        { error: "REQUEST_TOO_LARGE", message: "Yêu cầu quá lớn." },
        413
      );
    }

    if (ipRatelimit) {
      try {
        const limitResult = await ipRatelimit.limit(getClientIp(req));
        if (!limitResult.success) {
          return jsonResponse(
            {
              error: "RATE_LIMITED",
              message:
                "Bạn đang phân tích quá nhanh. Vui lòng chờ một chút rồi thử lại.",
            },
            429
          );
        }
      } catch (err) {
        console.warn("⚠️ Bỏ qua rate limit orientation do lỗi Redis:", err);
      }
    }

    let body: OrientationPayload;
    try {
      body = (await req.json()) as OrientationPayload;
    } catch {
      return jsonResponse(
        { error: "INVALID_JSON", message: "Dữ liệu gửi lên không hợp lệ." },
        400
      );
    }

    const targetJob = safeText(body.targetJob, "");
    const targetPosition = safeText(body.targetPosition, "");

    if (!targetJob) {
      return jsonResponse(
        {
          error: "MISSING_CAREER",
          message: "Thiếu thông tin ngành/nghề từ Bước 1.",
        },
        400
      );
    }

    const careerDisplay = targetPosition
      ? `${targetPosition} (${targetJob})`
      : targetJob;

    const answers = body.answers || {};
    const skillEntries = Object.entries(answers.skillScores || {})
      .map(([k, v]) => `- ${k}: ${clampScore(v, 1, 5, 3)}/5`)
      .join("\n");

    const op = answers.operationScores || {};

    const systemPrompt = `
Bạn là Chuyên gia Đánh giá Độ tương thích Nghề nghiệp của hệ thống "Đào Sâu Ước Mơ".
Nhiệm vụ của bạn là chấm điểm mức độ phù hợp (số nguyên từ 1 đến 10) giữa hồ sơ của người dùng với ngành nghề mục tiêu, đồng thời sinh 4 đến 5 khía cạnh thực tế (phần chìm của tảng băng) đặc thù cho đúng ngành nghề đó.

TRỌNG SỐ CHẤM ĐIỂM BẮT BUỘC:
1. Năng lực & Khả năng thực chiến (35%): Bản đồ năng lực 8 tiêu chí (Câu 3) + Phản ứng tự học / xử lý dự án không khuôn mẫu (Câu 4).
2. Đam mê & Sở thích thực chất (20%): Trạng thái nhập tâm quên thời gian (Câu 10) + Test Người tiêu thụ vs. Người làm nghề (Câu 11).
3. Nội lực & Sức chiến đấu (20%): Độ bền giai đoạn 6 tháng – 2 năm đầu (Câu 5) + Phản ứng trước chê bai/thất bại/cạnh tranh (Câu 6) + 3 chỉ số vận hành cá nhân (Câu 7).
4. Tính cách & Môi trường (15%): MBTI (Câu 1) + Kiểu môi trường làm việc phát huy tốt nhất (Câu 2).
5. Động lực & Ngưỡng đánh đổi (10%): Động lực cốt lõi (Câu 8) + Sự sẵn sàng đánh đổi trong 3–5 năm đầu (Câu 9).

QUY TẮC CHỐNG NỊNH (ANTI-FLATTERY RULE — BẮT BUỘC TUÂN THỦ):
- Chấm công tâm, thực tế, KHÔNG cộng điểm cảm tính chỉ vì người dùng "có đam mê" hay "muốn thử".
- Nếu người dùng thiếu kỹ năng cốt lõi bắt buộc của ngành (điểm 1-2/5 ở kỹ năng trụ cột), HOẶC chỉ ở mức "người tiêu thụ" (thích ánh hào quang/sản phẩm nhưng chưa thích hậu trường), HOẶC từ chối những đánh đổi đặc thù của ngành: BẮT BUỘC chấm score <= 6 và giải thích thẳng thắn ở mục weaknesses.
- Viết súc tích, mỗi ý 1–2 câu rõ ràng, không bịa số liệu thống kê cụ thể.
- Mảng icebergItems phải có đúng 4 hoặc 5 phần tử, bám sát đặc thù của ngành "${careerDisplay}" (ví dụ: Tài chính & Thu nhập, Bão hòa & Đào thải, Nguy cơ AI thay thế, Áp lực & Môi trường, Ảo tưởng thường gặp).
`;

    const userPrompt = `
THÔNG TIN HỒ SƠ NGƯỜI DÙNG:
- Tên: ${safeText(body.surveyContext?.name, "Người dùng")}
- Tuổi: ${safeText(body.surveyContext?.age)}
- Lớp/Giai đoạn: ${safeText(body.surveyContext?.grade)}
- Ngành/nghề kiểm tra độ phù hợp: ${careerDisplay}
- Mức độ chắc chắn ở Bước 1: ${safeText(body.surveyContext?.decisionStage)}

KẾT QUẢ KHẢO SÁT MỤC 4 (11 CÂU):
[Cụm 1: Tính cách & Môi trường]
- Câu 1 (MBTI): ${safeText(answers.mbti, "Chưa từng làm / Không nhớ")}
- Câu 2 (Môi trường phát huy tốt nhất): ${safeList(answers.environments)}

[Cụm 2: Năng lực cốt lõi & Thực chiến]
- Câu 3 (Bản đồ năng lực 1-5):
${skillEntries || "- Chưa chấm"}
- Câu 4 (Phản ứng khi học kỹ năng mới / dự án không khuôn mẫu): ${safeText(answers.learningReaction)}

[Cụm 3: Nội lực & Sức chiến đấu]
- Câu 5 (Giai đoạn 6 tháng – 2 năm đầu lặp lại, ít hào quang): ${safeText(answers.earlyGrindReaction)}
- Câu 6 (Phản ứng khi bị chê bai, thất bại, gặp người giỏi hơn): ${safeText(answers.criticismReaction)}
- Câu 7 (Chỉ số vận hành cá nhân 1-5):
  + Tự kỷ luật khi không ai giám sát: ${clampScore(op.discipline, 1, 5, 3)}/5
  + Sức chịu đựng cường độ cao: ${clampScore(op.stamina, 1, 5, 3)}/5
  + Kiểm soát cảm xúc khi gặp sự cố: ${clampScore(op.emotionControl, 1, 5, 3)}/5

[Cụm 4: Động lực cốt lõi & Ngưỡng đánh đổi]
- Câu 8 (2 điều quan trọng nhất để gắn bó lâu dài): ${safeList(answers.coreMotivations)}
- Câu 9 (Đánh đổi sẵn sàng chấp nhận trong 3–5 năm đầu): ${safeList(answers.tradeOffs)}

[Cụm 5: Đam mê & Sở thích thực chất]
- Câu 10 (Hoạt động mải mê quên thời gian): ${safeList(answers.flowActivities)}
- Câu 11 (Bản chất cảm giác hứng thú với nghề): ${safeText(answers.interestDepth)}
`;

    const { output } = await generateText({
      model: google("gemini-3.5-flash"),
      output: Output.object({
        schema: orientationSchema,
      }),
      system: systemPrompt,
      prompt: userPrompt,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    });

    const normalized = normalizeResult(
      output as unknown as Record<string, unknown>,
      targetJob
    );

    return jsonResponse(normalized as unknown as Record<string, unknown>, 200);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("❌ LỖI API ORIENTATION:", message);

    return jsonResponse(
      {
        error: "AI_ERROR",
        message: "Không thể phân tích lúc này. Vui lòng thử lại sau ít giây.",
      },
      500
    );
  }
}