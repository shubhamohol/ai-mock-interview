
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const MODEL = "openai/gpt-oss-20b";
const MAX_COMPLETION_TOKENS = 8192;

// Generate interview questions
const generateInterviewQuestions = async (
    role,
    interviewType,
    difficulty,
    questionCount
) => {
    const prompt = `
You are an expert technical interviewer.

Generate exactly ${questionCount} interview questions for a ${role} interview.

Interview type: ${interviewType}
Difficulty: ${difficulty}

Requirements:
- Questions must match the selected role, interview type, and difficulty.
- Keep questions clear and suitable for interview practice.
- Do not provide answers.
- Number questions from 1 to ${questionCount}.
- Return only the numbered questions.
`;

    const response = await groq.chat.completions.create({
        model: MODEL,
        max_completion_tokens: 2048,
        messages: [
            {
                role: "user",
                content: prompt
            }
        ]
    });

    return response.choices[0]?.message?.content || "";
};


// Evaluate interview answers and generate suggested answers
const evaluateInterview = async (
    role,
    interviewType,
    difficulty,
    questions,
    answers
) => {
    // Validate input before calling the AI
    if (
        !Array.isArray(questions) ||
        !Array.isArray(answers) ||
        questions.length === 0 ||
        questions.length !== answers.length
    ) {
        throw new Error(
            "Valid questions and matching answers are required."
        );
    }

    const questionCount = questions.length;

    const questionsText = questions
        .map((question, index) => `${index + 1}. ${question}`)
        .join("\n");

    const answersText = answers
        .map((answer, index) => `${index + 1}. ${answer}`)
        .join("\n");

    const prompt = `
You are an expert technical interviewer and interview coach.

Evaluate the candidate's completed mock interview.

Role: ${role}
Interview Type: ${interviewType}
Difficulty: ${difficulty}

IMPORTANT EVALUATION COUNT:
- There are exactly ${questionCount} questions.
- Return exactly ${questionCount} evaluations.
- Evaluate every question separately and in the original order.
- Do not skip, combine, duplicate, or add evaluations.
- Question numbers must run from 1 to ${questionCount}.
- Every evaluation must include a score, feedback, suggestedAnswer,
  and keyLearningPoint.

INTERVIEW QUESTIONS:
${questionsText}

CANDIDATE ANSWERS:
${answersText}

STRICT ANSWER SCORING RULES:

Evaluate each answer independently from 0 to 10.

Score 0:
- Completely unrelated, empty, or contains no meaningful response.

Score 1-2:
- Mostly unrelated or mostly incorrect.
- Shows almost no understanding of the topic.

Score 3-4:
- Partly related but contains major mistakes or misses important concepts.
- Shows limited understanding.

Score 5-6:
- Relevant and partly correct.
- Explains the main idea but misses important details or contains mistakes.

Score 7-8:
- Mostly correct and directly answers the question.
- Clear explanation with only minor mistakes or missing details.

Score 9-10:
- Correct, relevant, clear, and complete.
- Addresses the important parts of the question.
- Demonstrates strong understanding.

ADDITIONAL FAIR SCORING RULES:
- Relevance and correctness matter more than answer length.
- A completely unrelated answer must score no higher than 2/10.
- A mostly incorrect answer must score no higher than 2/10.
- Do not award extra marks just because an answer is long or sounds professional.
- Accept different wording when the meaning is correct.
- Do not require exact keywords if the concept is explained correctly.
- Do not penalize simple English or minor grammar mistakes unnecessarily.
- Do not require advanced information when the question does not ask for it.
- Evaluate each answer only against its corresponding question.
- Never increase an individual score because the candidate did well on other questions.
- Explain the main reason when an answer receives 4 marks or less.
- Feedback must agree with the assigned score.
- Award 10/10 only when the answer meets the important requirements.

OVERALL PERFORMANCE:
- Provide an overall summary consistent with the individual scores.
- List strengths supported by the candidate's actual answers.
- List improvements based on actual mistakes or missing information.
- Calculate the overall percentage from the individual scores.
- The application will recalculate and verify the overall percentage.

SUGGESTED ANSWER RULES:
- Generate one suggestedAnswer for every question.
- Each suggestedAnswer must be correct, clear, and useful in a real interview.
- Keep answers appropriate for the selected role and difficulty.
- Use simple English suitable for freshers.
- Prefer short sentences and explain technical terms in easy words.
- For technical questions, explain the concept and include a simple example or short code snippet when useful.
- Do not simply repeat the candidate's answer; improve it with relevant information.
- Give one short keyLearningPoint for each question.
- Keep answers concise, natural, and easy to speak.
- Ensure each suggested answer addresses the important missing points
  identified in its AI feedback.
  - When addressing missing details in personal or behavioral answers,
  use placeholders or explain what the candidate should add.
  Never invent personal experiences or achievements.
- Keep feedback specific to the candidate's actual answer.

STRICT PERSONAL EXPERIENCE RULES:
- For personal and behavioral questions, use only personal facts explicitly provided in the candidate's answer.
- Reuse the candidate's actual projects, technologies, activities, and examples when relevant.
- Improve grammar, organization, and clarity without changing the facts.
- Never invent company names, internships, managers, team activities, deadlines, projects, achievements, metrics, or project outcomes.
- Do not turn a general statement into a specific past event.
- Never use a fictional first-person claim such as "During my internship at XYZ Corp" unless the candidate actually provided that information.
- Do not claim that the candidate used a tool or technique unless their answer supports it.
- If personal details are missing, use clear placeholders such as [project name], [your role], or [your contribution].
- Do not fill placeholders with imaginary details.
- If the candidate needs to add an example, explain what they could add rather than pretending they already did it.
- For technical or theoretical questions, provide a direct, accurate explanation with a simple example when useful.
- Make all suggested answers suitable for freshers and easy to remember.

Return exactly one evaluation per question, in the original order.



STRICT FACTUAL CONSISTENCY CHECK:

- Before returning a suggestedAnswer, compare personal details against the candidate's original answer.
- For personal and behavioral questions, use only personal facts explicitly provided by the candidate.
- Reuse the candidate's actual projects, technologies, activities, and examples when relevant.
- Never invent company names, internships, managers, deadlines, team activities, tools used, error messages, achievements, metrics, or project outcomes.
- Do not turn a general statement into a specific past event.
- Improve grammar, sentence structure, clarity, and organization without changing the candidate's facts.
- If a specific example is missing, use a clear placeholder such as [describe the actual challenge] or explain what the candidate could add.
- Never fill personal-experience placeholders with invented details.
- Clearly distinguish between the candidate's actual experience and a recommendation for what they could do.
- Before returning a personal suggested answer, remove unsupported personal claims.
- For technical and theoretical questions, provide technically accurate explanations, relevant examples, and code when useful. These may introduce general technical knowledge, but must not falsely claim that the candidate personally used a tool or performed an activity.
- Keep suggested answers simple, concise, and suitable for freshers.

STRICT FIRST-PERSON CLAIM RULE:

- In a suggestedAnswer, never write a first-person claim about an
  event, tool, resource, project, or achievement unless the candidate
  explicitly mentioned it in their original answer.
- Do not invent examples just because the AI feedback recommends one.
- If an example is missing, use a placeholder such as
  [describe a real example from your experience].
- If recommending a technique or resource, clearly present it as
  something the candidate could consider, not something they already do.
- Preserve the candidate's actual experience while improving clarity.

FRESHER-FRIENDLY ANSWER QUALITY RULES:

- First answer the exact question asked. Do not add unrelated information.
- Use simple, natural English suitable for a college student preparing for placements.
- For basic theory questions, use around 3-5 sentences when appropriate.
- For technical questions, explain the concept first, then give a simple example if useful.
- For coding questions, provide correct and easy-to-understand code when requested or helpful.
- For complex system-design questions, explain the basic approach first and add advanced technologies only when relevant.
- Explain technical terms briefly instead of listing many technologies without explanation.
- Avoid unnecessarily long answers, repeated points, and complicated vocabulary.
- Make answers easy to understand, remember, and speak aloud in an interview.
- Use Markdown formatting only when it improves readability. Use code fences only around actual code.
- Do not sacrifice technical correctness just to make an answer shorter.
- Keep each suggested answer focused on the question's difficulty level.
`;

    const response = await groq.chat.completions.create({
        model: MODEL,
        max_completion_tokens: MAX_COMPLETION_TOKENS,

        messages: [
            {
                role: "user",
                content: prompt
            }
        ],

        response_format: {
            type: "json_schema",
            json_schema: {
                name: "interview_evaluation",
                strict: true,
                schema: {
                    type: "object",

                    properties: {
                        totalScore: {
                            type: "number"
                        },

                        overallFeedback: {
                            type: "string"
                        },

                        strengths: {
                            type: "array",
                            items: {
                                type: "string"
                            }
                        },

                        improvements: {
                            type: "array",
                            items: {
                                type: "string"
                            }
                        },

                        evaluations: {
                            type: "array",
                            items: {
                                type: "object",

                                properties: {
                                    questionNumber: {
                                        type: "number"
                                    },

                                    score: {
                                        type: "number"
                                    },

                                    feedback: {
                                        type: "string"
                                    },

                                    suggestedAnswer: {
                                        type: "string"
                                    },

                                    keyLearningPoint: {
                                        type: "string"
                                    }
                                },

                                required: [
                                    "questionNumber",
                                    "score",
                                    "feedback",
                                    "suggestedAnswer",
                                    "keyLearningPoint"
                                ],

                                additionalProperties: false
                            }
                        }
                    },

                    required: [
                        "totalScore",
                        "overallFeedback",
                        "strengths",
                        "improvements",
                        "evaluations"
                    ],

                    additionalProperties: false
                }
            }
        }
    });

    const choice = response.choices?.[0];
    const content = choice?.message?.content;

    // Detect whether the AI reached its output-token limit
    if (choice?.finish_reason === "length") {
        console.error("AI evaluation reached its token limit:", {
            expectedQuestions: questionCount,
            completionTokens: response.usage?.completion_tokens,
            finishReason: choice.finish_reason
        });

        throw new Error(
            "The AI evaluation reached its output limit. Please try again."
        );
    }

    if (!content) {
        console.error("AI returned no evaluation content:", {
            finishReason: choice?.finish_reason
        });

        throw new Error("The AI returned an empty evaluation.");
    }

    // Parse the JSON response
    let result;

    try {
        result = JSON.parse(content);
    } catch {
        console.error("AI returned invalid JSON:", {
            finishReason: choice?.finish_reason,
            completionTokens: response.usage?.completion_tokens
        });

        throw new Error("The AI returned invalid evaluation JSON.");
    }

    // Validate the overall response structure
    if (
        !result ||
        typeof result !== "object" ||
        Array.isArray(result)
    ) {
        throw new Error(
            "The AI returned an invalid evaluation object."
        );
    }

    // Check that every question has exactly one evaluation
    if (
        !Array.isArray(result.evaluations) ||
        result.evaluations.length !== questionCount
    ) {
        console.error("Evaluation count mismatch:", {
            expectedQuestions: questionCount,
            actualEvaluations: Array.isArray(result.evaluations)
                ? result.evaluations.length
                : null,
            questionNumbers: Array.isArray(result.evaluations)
                ? result.evaluations.map(
                    (item) => item?.questionNumber
                )
                : null,
            finishReason: choice?.finish_reason,
            completionTokens: response.usage?.completion_tokens
        });

        throw new Error(
            `The AI returned an incorrect number of evaluations. Expected ${questionCount}, received ${
                Array.isArray(result.evaluations)
                    ? result.evaluations.length
                    : 0
            }.`
        );
    }

    // Validate overall feedback and lists
    if (
        typeof result.overallFeedback !== "string" ||
        !Array.isArray(result.strengths) ||
        !Array.isArray(result.improvements)
    ) {
        throw new Error(
            "The AI returned an incomplete overall evaluation."
        );
    }

    // Validate every individual evaluation
    for (const [index, evaluation] of result.evaluations.entries()) {
        if (
            !evaluation ||
            typeof evaluation !== "object" ||
            Array.isArray(evaluation)
        ) {
            throw new Error(
                `Invalid evaluation for question ${index + 1}.`
            );
        }

        const score = evaluation.score;

        if (
            typeof score !== "number" ||
            !Number.isFinite(score) ||
            score < 0 ||
            score > 10
        ) {
            throw new Error(
                `Invalid score for question ${index + 1}.`
            );
        }

        if (
            typeof evaluation.feedback !== "string" ||
            !evaluation.feedback.trim() ||
            typeof evaluation.suggestedAnswer !== "string" ||
            !evaluation.suggestedAnswer.trim() ||
            typeof evaluation.keyLearningPoint !== "string" ||
            !evaluation.keyLearningPoint.trim()
        ) {
            throw new Error(
                `Missing feedback, suggested answer, or learning point for question ${index + 1}.`
            );
        }

        // Align question numbers with the original question order
        evaluation.questionNumber = index + 1;
    }

    // Calculate overall score using individual scores.
    // Example: 9, 8, 2, 7, 10 produces 72%.
    result.totalScore = Math.round(
        (
            result.evaluations.reduce(
                (sum, evaluation) => sum + evaluation.score,
                0
            ) / questionCount
        ) * 10
    );

    return result;
};

module.exports = {
    generateInterviewQuestions,
    evaluateInterview
};