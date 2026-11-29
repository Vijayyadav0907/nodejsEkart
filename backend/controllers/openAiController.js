import Groq from "groq-sdk";
import { tools, availableFunctions } from "../utils/aitools.js";

const MODEL = "openai/gpt-oss-20b";
const MAX_TOOL_ROUNDS = 3;
const MAX_HISTORY_MESSAGES = 12;

const executeToolCall = async (toolCall) => {
    const functionName = toolCall.function?.name;
    if (!Object.prototype.hasOwnProperty.call(availableFunctions, functionName)) {
        throw new Error(`Unsupported AI tool: ${functionName}`);
    }

    const functionToExecute = availableFunctions[functionName];

    let functionArgs;
    try {
        functionArgs = JSON.parse(toolCall.function.arguments || "{}");
    } catch {
        throw new Error(`Invalid arguments for AI tool: ${functionName}`);
    }

    if (!functionArgs || typeof functionArgs !== "object" || Array.isArray(functionArgs)) {
        throw new Error(`AI tool arguments must be an object: ${functionName}`);
    }

    const functionResult = await functionToExecute(functionArgs);
    return {
        functionName,
        functionResult,
        toolMessage: {
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(functionResult)
        }
    };
};

export const chatWithAI = async (req, res) => {
    const userMessage = req.body?.message;
    const history = req.body?.history ?? [];

    if (typeof userMessage !== "string" || !userMessage.trim()) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid message"
        });
    }

    if (userMessage.length > 2000) {
        return res.status(400).json({
            success: false,
            message: "Message must be 2000 characters or fewer"
        });
    }

    if (!Array.isArray(history) || history.length > 40) {
        return res.status(400).json({
            success: false,
            message: "Conversation history must be an array of up to 40 messages"
        });
    }

    const recentHistory = history.slice(-MAX_HISTORY_MESSAGES);
    if (recentHistory.some((entry) => (
        !entry ||
        !["user", "assistant"].includes(entry.role) ||
        typeof entry.content !== "string" ||
        !entry.content.trim() ||
        entry.content.length > 2000
    ))) {
        return res.status(400).json({
            success: false,
            message: "Conversation history contains an invalid message"
        });
    }

    if (!process.env.GROQ_API_KEY) {
        return res.status(503).json({
            success: false,
            message: "AI service is not configured"
        });
    }

    try {
        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
        const messages = [
            {
                role: "system",
                content: [
                    "You are the eKart shopping assistant.",
                    "Help customers discover and compare products in the eKart catalog.",
                    "Use search_products whenever a customer asks about products, prices, brands, or availability.",
                    "Only state product facts present in the search results. Never invent products, prices, or details.",
                    "If no products match, clearly say that no matching products were found.",
                    "Show product recommendations by using search_products; do not claim that a product has been added to the cart.",
                    "When the customer explicitly asks to proceed to checkout, call begin_checkout. This only displays a checkout button; the customer must continue and confirm the order and payment themselves."
                ].join(" ")
            },
            ...recentHistory.map(({ role, content }) => ({
                role,
                content: content.trim()
            })),
            { role: "user", content: userMessage.trim() }
        ];
        const productsById = new Map();
        let action;

        for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
            const completion = await groq.chat.completions.create({
                model: MODEL,
                messages,
                tools,
                tool_choice: "auto"
            });

            const responseMessage = completion.choices?.[0]?.message;
            if (!responseMessage) {
                throw new Error("AI provider returned an empty completion");
            }

            const toolCalls = responseMessage.tool_calls || [];
            if (toolCalls.length === 0) {
                const message = typeof responseMessage.content === "string"
                    ? responseMessage.content.trim()
                    : "";
                if (!message) {
                    throw new Error("AI provider returned an empty response");
                }
                return res.status(200).json({
                    success: true,
                    message,
                    products: [...productsById.values()],
                    ...(action ? { action } : {})
                });
            }

            messages.push(responseMessage);
            const toolResults = await Promise.all(toolCalls.map(executeToolCall));
            for (const result of toolResults) {
                if (result.functionName === "search_products" && Array.isArray(result.functionResult)) {
                    for (const product of result.functionResult) {
                        if (product?._id) productsById.set(String(product._id), product);
                    }
                }
                if (result.functionName === "begin_checkout" && result.functionResult?.action === "checkout") {
                    action = "checkout";
                }
                messages.push(result.toolMessage);
            }
        }

        throw new Error("AI provider exceeded the tool-call limit");
    } catch (error) {
        console.error("AI Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Something went wrong with AI"
        });
    }
};
