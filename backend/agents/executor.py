from agents.planner import PlannerAgent
from agents.research import ResearchAgent
from agents.memory import MemoryAgent
from agents.critic import CriticAgent
from fastapi.websockets import WebSocket

class ExecutorAgent:
    def __init__(self):
        self.planner = PlannerAgent()
        self.researcher = ResearchAgent()
        self.memory = MemoryAgent()
        self.critic = CriticAgent()

    async def _send_status(self, websocket: WebSocket, agent: str, status: str):
        await websocket.send_text(f"AGENT_STATUS:{agent}:{status}")

    async def _send_output(self, websocket: WebSocket, agent: str, content: str):
        await websocket.send_text(f"AGENT_OUTPUT:{agent}\n{content}")

    async def execute(self, user_input: str, websocket: WebSocket):
        try:
            await self._send_status(websocket, "planner", "working")
            plan = await self.planner.plan(user_input)
            await self._send_output(websocket, "planner", plan)
            await self._send_status(websocket, "planner", "done")

            await self._send_status(websocket, "research", "working")
            research_findings = await self.researcher.research(plan, user_input)
            await self._send_output(websocket, "research", research_findings)
            await self._send_status(websocket, "research", "done")

            memories = await self.memory.retrieve(user_input)
            draft_response = f"Research:\n{research_findings}\n\nPast Query Context:\n{memories}"

            await self._send_status(websocket, "critic", "working")
            critique = await self.critic.review(user_input, draft_response)
            await self._send_output(websocket, "critic", critique)
            final_response = await self.critic.finalize(user_input, draft_response)
            await self._send_status(websocket, "critic", "done")

            await self._send_status(websocket, "memory", "working")
            await self._send_output(
                websocket,
                "memory",
                "Saving this question and the finalized answer to the memory database.",
            )
            await self.memory.store(f"Q: {user_input} A: {final_response}")
            await self._send_status(websocket, "memory", "done")

            await self._send_status(websocket, "executor", "working")
            await self._send_output(
                websocket,
                "executor",
                "All agents completed. Delivering the critic-finalized answer to you.",
            )
            await self._send_status(websocket, "executor", "done")
            await websocket.send_text(f"EXECUTOR_RESPONSE:\n{final_response}")
        except Exception as e:
            import traceback
            traceback.print_exc()
            await websocket.send_text(f"❌ Error occurred: {str(e)}")
