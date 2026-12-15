import { NextResponse } from "next/server";

const QUESTION_MAP: Record<string, string> = {
  "0": "心に残る出会いの言葉がほしい",
  "1": "自分らしさを映す言葉がほしい",
  "2": "新しい一歩を後押しする言葉がほしい",
};

const DEFAULT_RAP_LYRICS = `静寂を裂いて 響かせるビート
誰も見てない夜 磨いたスピリット
お前の花言葉 咲かせるためのバース
偶然の交差点 重なるパース

憧れとなぞる 細い境界線
迷いも葛藤も 糧にする前線
直感が導く 答えはこの手の中
胸の奥の情熱 解き放つ彼方

ここで出会えた 互いの輪郭
言葉を越えて 揺さぶる感覚
踏み出す一歩が 新しい風
確かな確信で 明日を照らせ`;

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  const input = await req.json().catch(() => ({}));

  if (!key) {
    return NextResponse.json({ lyrics: DEFAULT_RAP_LYRICS });
  }

  // 1. 来場者情報の整理
  const visitor = input.visitor || {};
  const visitorLines = [
    visitor.name ? `- 名前: ${visitor.name}` : null,
    visitor.flower ? `- 花の種類: ${visitor.flower}` : null,
    visitor.meaning ? `- 花言葉: ${visitor.meaning}` : null,
    visitor.description ? `- プロフィール/印象: ${visitor.description}` : null,
    visitor.traits && Array.isArray(visitor.traits)
      ? `- 個性・特性（原動力: ${visitor.traits[0] ?? ""}, 興味: ${visitor.traits[1] ?? ""}, 行動: ${visitor.traits[2] ?? ""}, 持ち味: ${visitor.traits[3] ?? ""}）`
      : null,
  ].filter(Boolean);
  const formattedVisitor = visitorLines.length > 0 ? visitorLines.join("\n") : JSON.stringify(visitor);

  // 2. 学生情報の整理
  const student = input.student || {};
  const studentLines = [
    student.name ? `- 学生クリエイター名: ${student.name}` : null,
    student.flower_name ? `- 学生の花: ${student.flower_name}（意味: ${student.flower_meaning ?? ""}）` : null,
    student.question ? `- 学生からの問いかけ: 「${student.question}」` : null,
    student.struggle_episode || student.episode
      ? `- 制作の葛藤・エピソード: ${student.struggle_episode || student.episode}`
      : null,
  ].filter(Boolean);
  const formattedStudent = studentLines.length > 0 ? studentLines.join("\n") : JSON.stringify(student);

  // 3. 答えた質問内容の整理
  const rawQuestion = String(input.question ?? "").trim();
  const formattedQuestion = QUESTION_MAP[rawQuestion] || rawQuestion || "心に残る出会いの言葉がほしい";

  // GEMINIプロンプト：来場者ID情報 ＋ 学生情報 ＋ 答えた質問内容 を整理してRap歌詞を生成
  const prompt = `あなたは卒業制作展「DEAU」専属のラッパー／リリッククリエイターです。
以下の【来場者情報】、【学生情報】、【答えた質問内容】の3つの要素を深く読み解いて整理し、それらが共鳴・融合した情熱的な日本語の【Rap（ラップ）歌詞】を生成してください。

---
【来場者情報】
${formattedVisitor}

【学生情報】
${formattedStudent}

【答えた質問内容（来場者が求めている言葉）】
${formattedQuestion}
---

【Rap歌詞（リリック）制作のルール・条件】
1. トーン＆マナー（※重要）:
   - 公式ビジュアルは「多種多様な花が咲き誇る、色彩豊かでポップ、かつ温かみのある生命力あふれる世界観」です。
   - ハードで攻撃的なラップではなく、明るく、弾けるような、カラフルなバイブス（雰囲気）を言葉に込めてください。
   - 瑞々しい感性、花びらが舞うような軽やかさ、ポジティブなエネルギーを感じさせる言葉選びをしてください。
2. ラップスタイル・フロウ・ライミング:
   - 日本語ラップとしての心地よいリズム感、疾走感のあるフロウ、そして韻（ライミング：文末の脚韻や母音の踏み込み）を必ず意識して作詞してください。
   - 口ずさみたくなるようなビート感と、彩り豊かなグルーヴを持たせてください。
3. 3つの要素の融合（整理とストーリー）:
   - 来場者の持つ花言葉や原動力・持ち味の個性と、学生が作品制作で向き合ってきた葛藤や問いかけが交差（DEAU / 出会う）するドラマを描いてください。
   - 「答えた質問内容」に対する力強いアンサー（答え）を、心に刺さるポジティブなパンチラインとして盛り込んでください。
4. 構成と分量（※厳守）:
   - 全体で「約30秒」で歌いきれる分量（日本語で150文字〜200文字程度、8〜10行以内）に収めてください。
   - 2〜3つのブロックに分け、ブロック間には空行を入れてください。
4. 出力形式の厳守（※最重要）:
   - タイトル、「Verse 1」「Hook」「Intro」などの見出しラベル、注釈、前置き、挨拶は一切出力しないでください。
   - 英数字のIDコード（例: O31VH1RCQPBGなど）やブース番号記号（例: B-07）をそのまま歌詞に含めないでください。
   - 画面にそのまま表示するため、【ラップ歌詞本文のみ】を返してください。`;

  try {
    const models = ["gemini-3.5-flash-lite", "gemini-1.5-flash"];
    let rawText = "";

    for (const model of models) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.85,
            },
          }),
        }
      );

      if (response.ok) {
        const json = await response.json();
        rawText = String(json.candidates?.[0]?.content?.parts?.[0]?.text ?? "").trim();
        if (rawText) break;
      }
    }

    if (!rawText) {
      return NextResponse.json({ lyrics: DEFAULT_RAP_LYRICS });
    }

    // クリーニング：見出し記号や識別情報等を除去
    const lyrics = rawText
      .split("\n")
      .filter((line) => !/^(Verse|Hook|Chorus|Intro|Outro|段落|[0-9]+\.|\*|#)/i.test(line.trim()))
      .filter((line) => !/[A-Z]-\d{2}/.test(line) && !line.includes("来場者ID"))
      .join("\n")
      .trim();

    return NextResponse.json({ lyrics: lyrics || DEFAULT_RAP_LYRICS });
  } catch {
    return NextResponse.json({ lyrics: DEFAULT_RAP_LYRICS });
  }
}
