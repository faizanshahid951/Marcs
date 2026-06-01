from langchain_groq import ChatGroq
from core.config import settings
from langchain_core.prompts import PromptTemplate

class CriticAgent:
    def __init__(self):
        self.llm = ChatGroq(api_key=settings.GROQ_API_KEY, model_name="llama-3.3-70b-versatile")
        self.review_prompt = PromptTemplate(
            input_variables=["user_input", "draft_response"],
            template=(
                "You are the Critic Agent. Review the draft answer for the user's question.\n"
                "Show your checking process briefly:\n"
                "- Does it answer the question directly?\n"
                "- Is it accurate and free of hallucinations?\n"
                "- What needs to be improved?\n\n"
                "Keep it concise (3-5 bullet points). Do NOT write the final answer yet.\n\n"
                "Question: {user_input}\n\n"
                "Draft material:\n{draft_response}\n\n"
                "Critique:"
            ),
        )
        self.final_prompt = PromptTemplate(
            input_variables=["user_input", "draft_response"],
            template=(
                "Write a short, direct answer to the user's question using the draft material.\n"
                "Rules:\n"
                "- 1 to 4 sentences max (use a short bullet list only if the question asks for steps or a list)\n"
                "- Be factual and accurate; do not invent information\n"
                "- No critiques, assessments, suggestions, headings, or meta-commentary\n"
                "- Do not mention drafts, research, or that you are an AI\n"
                "- Output ONLY the answer text\n\n"
                "Question: {user_input}\n\n"
                "Draft material:\n{draft_response}\n\n"
                "Answer:"
            ),
        )
        self.review_chain = self.review_prompt | self.llm
        self.final_chain = self.final_prompt | self.llm

    async def review(self, user_input: str, draft_response: str) -> str:
        if not settings.GROQ_API_KEY or settings.GROQ_API_KEY == "your_groq_api_key_here":
            return "Checking draft for accuracy and completeness..."
        response = await self.review_chain.ainvoke({"user_input": user_input, "draft_response": draft_response})
        return response.content

    async def finalize(self, user_input: str, draft_response: str) -> str:
        if not settings.GROQ_API_KEY or settings.GROQ_API_KEY == "your_groq_api_key_here":
            return draft_response
        response = await self.final_chain.ainvoke({"user_input": user_input, "draft_response": draft_response})
        return response.content
